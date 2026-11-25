const fs = require('fs');
const path = require('path');
const { sha256File, walkFiles, relativePosix } = require('./utils');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const HISTORICAL_MANIFEST_PATH = path.join(ROOT, 'tools', 'ldc', 'protected-baseline-v0.12.69.json');
const MANIFEST_PATH = path.join(ROOT, 'tools', 'ldc', 'protected-baseline-v0.12.121.json');

function loadProtectedManifest(manifestPath = MANIFEST_PATH) {
  return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
}

function verifyProtectedSource({ manifestPath = MANIFEST_PATH } = {}) {
  const manifest = loadProtectedManifest(manifestPath);
  const expected = new Map(manifest.files.map((item) => [item.path, item]));
  const allowed = new Map((manifest.allowedChanges || []).map((item) => [item.path, item]));
  const actualFiles = walkFiles(path.join(ROOT, 'src')).map((abs) => relativePosix(ROOT, abs));
  const actualSet = new Set(actualFiles);
  const results = [];

  for (const item of manifest.files) {
    const abs = path.join(ROOT, item.path);
    if (!fs.existsSync(abs)) {
      results.push({ path: item.path, status: 'FAIL', reason: 'missing-baseline-file' });
      continue;
    }
    const hash = sha256File(abs);
    if (hash === item.sha256) {
      results.push({ path: item.path, status: 'PASS', expectedSha256: item.sha256, actualSha256: hash, reason: 'unchanged' });
      continue;
    }
    if (allowed.has(item.path)) {
      results.push({ path: item.path, status: 'PASS', expectedSha256: item.sha256, actualSha256: hash, reason: 'authorized-change' });
      continue;
    }
    results.push({ path: item.path, status: 'FAIL', expectedSha256: item.sha256, actualSha256: hash, reason: 'unauthorized-hash-mismatch' });
  }

  for (const rel of actualFiles) {
    if (expected.has(rel)) continue;
    if (allowed.has(rel)) {
      results.push({ path: rel, status: 'PASS', actualSha256: sha256File(path.join(ROOT, rel)), reason: 'authorized-new-production-file' });
    } else {
      results.push({ path: rel, status: 'FAIL', reason: 'unexpected-new-production-file' });
    }
  }

  for (const [rel, rule] of allowed.entries()) {
    if (rule.required === true && !actualSet.has(rel)) results.push({ path: rel, status: 'FAIL', reason: 'required-authorized-file-missing' });
  }

  const failures = results.filter((item) => item.status === 'FAIL');
  const authorizedChanges = results.filter((item) => item.reason === 'authorized-change' || item.reason === 'authorized-new-production-file');
  const unchanged = results.filter((item) => item.reason === 'unchanged');
  return {
    schemaVersion: 2,
    baseline: manifest.acceptedBaseline,
    productionBehaviorBaseline: manifest.acceptedProductionBehaviorBaseline || manifest.acceptedBaseline,
    scope: manifest.scope,
    expectedFileCount: manifest.fileCount,
    actualFileCount: actualFiles.length,
    unchangedFileCount: unchanged.length,
    authorizedChangeCount: authorizedChanges.length,
    authorizedChanges: authorizedChanges.map((item) => item.path),
    status: failures.length ? 'FAIL' : 'PASS',
    failureCount: failures.length,
    results
  };
}

module.exports = { ROOT, MANIFEST_PATH, HISTORICAL_MANIFEST_PATH, loadProtectedManifest, verifyProtectedSource };
