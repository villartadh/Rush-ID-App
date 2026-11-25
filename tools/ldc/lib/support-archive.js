const fs = require('fs');
const path = require('path');
const { createStoredZip } = require('./zip-store');
const { sha256Buffer, sha256File, walkFiles, writeJsonAtomic } = require('./utils');
const { readVisualReview, visualFiles, VISUAL_RE, TRACE_RE } = require('./visual-review');
const { reconcileStoredReport } = require('./gate-report');

const SECRET_PATTERNS = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i,
  /Bearer\s+[A-Za-z0-9._~+\/-]{16,}/i,
  /(?:api[_-]?key|password|passwd|secret|token)\s*[:=]\s*(?!<REDACTED>)[^\s"']{6,}/i
];

function scanText(name, buffer) {
  if (!/\.(?:json|md|txt|log|ndjson|csv)$/i.test(name)) return [];
  const text = buffer.toString('utf8');
  return SECRET_PATTERNS.filter((pattern) => pattern.test(text)).map((pattern) => pattern.source);
}

function isVisual(rel) {
  return VISUAL_RE.test(rel) || TRACE_RE.test(rel);
}

function createSupportArchive(sessionDir, outputDir) {
  reconcileStoredReport(sessionDir);
  const manifestPath = path.join(sessionDir, 'manifest.json');
  const gatePath = path.join(sessionDir, 'gate-report.json');
  if (!fs.existsSync(manifestPath) || !fs.existsSync(gatePath)) throw new Error('Session is incomplete: manifest.json and gate-report.json are required.');
  const session = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const gate = JSON.parse(fs.readFileSync(gatePath, 'utf8'));
  if (session.status === 'ACTIVE') throw new Error('Session is still active. Create the support archive only after the gate settles.');
  if (session.status !== gate.overallStatus) throw new Error(`Session/gate status mismatch after reconciliation: manifest=${session.status}, gate=${gate.overallStatus}`);

  const capturedVisuals = visualFiles(sessionDir);
  const visualReview = readVisualReview(sessionDir);
  const visualsApproved = capturedVisuals.length === 0 || visualReview?.status === 'APPROVED_FOR_SUPPORT_ARCHIVE';
  if (!visualsApproved) {
    const error = new Error('Visual evidence was captured and must be reviewed in the evidence folder before creating an upload-ready support archive.');
    error.findings = capturedVisuals.map(file => ({ file: path.relative(sessionDir, file).replace(/\\/g, '/'), finding: 'visual-review-required' }));
    throw error;
  }

  const allowed = walkFiles(sessionDir);
  const entries = [];
  const inventory = [];
  const privacyFindings = [];
  for (const file of allowed) {
    const rel = path.relative(sessionDir, file).replace(/\\/g, '/');
    if (rel === 'support-archive-manifest.json' || rel.endsWith('.zip')) continue;
    const visual = isVisual(rel);
    if (visual && !visualsApproved) continue;
    const data = fs.readFileSync(file);
    const findings = visual ? [] : scanText(rel, data);
    if (findings.length) privacyFindings.push({ file: rel, findings });
    entries.push({ name: rel, data, mtime: fs.statSync(file).mtime });
    inventory.push({
      path: rel,
      bytes: data.length,
      sha256: sha256Buffer(data),
      redactionStatus: findings.length ? 'BLOCKED' : (visual ? 'operator-visual-review-approved' : 'reviewed-text-scan'),
      evidenceKind: visual ? 'visual' : 'text-or-binary'
    });
  }
  if (privacyFindings.length) {
    const error = new Error('Support archive blocked by privacy/secret scan.');
    error.findings = privacyFindings;
    throw error;
  }

  const supportManifest = {
    schemaVersion: 2,
    project: 'Rush ID Maker',
    release: session.release,
    baseline: session.baseline,
    sessionId: session.sessionId,
    createdAt: new Date().toISOString(),
    privacyStatus: 'PASS',
    visualEvidenceStatus: capturedVisuals.length ? 'OPERATOR_REVIEW_APPROVED' : 'NO_VISUALS_CAPTURED',
    visualFileCount: capturedVisuals.length,
    gateOverallStatus: gate.overallStatus,
    acceptanceSummary: gate.acceptanceSummary || null,
    sourceInventory: inventory
  };
  const supportManifestBuffer = Buffer.from(`${JSON.stringify(supportManifest, null, 2)}\n`, 'utf8');
  entries.push({ name: 'support-archive-manifest.json', data: supportManifestBuffer });
  writeJsonAtomic(path.join(sessionDir, 'support-archive-manifest.json'), supportManifest);

  fs.mkdirSync(outputDir, { recursive: true });
  const zipName = `rush-id-maker-v${session.release}-support-${session.sessionId}.zip`;
  const outputPath = path.join(outputDir, zipName);
  createStoredZip(outputPath, entries);

  // Re-open/verify every included payload against the manifest by reading the source bytes again before reporting READY.
  for (const item of inventory) {
    const source = path.join(sessionDir, item.path);
    if (!fs.existsSync(source) || sha256File(source) !== item.sha256) throw new Error(`Support archive source changed during snapshot: ${item.path}`);
  }

  const sha256 = sha256File(outputPath);
  fs.writeFileSync(`${outputPath}.sha256.txt`, `${sha256}  ${zipName}\n`, 'utf8');
  return { outputPath, sha256, fileCount: entries.length, privacyStatus: 'PASS', visualEvidenceStatus: supportManifest.visualEvidenceStatus };
}

module.exports = { createSupportArchive, scanText };
