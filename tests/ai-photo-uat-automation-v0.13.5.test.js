const assert = require('assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const R = path.resolve(__dirname, '..');
const pkg = require(path.join(R, 'package.json'));
const fixtureDir = path.join(R, 'tools', 'ldc', 'fixtures', 'ai-photo-uat');
const manifest = JSON.parse(fs.readFileSync(path.join(fixtureDir, 'manifest.json'), 'utf8'));

function sha256(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
function pngSize(file) {
  const b = fs.readFileSync(file);
  assert.strictEqual(b.subarray(1, 4).toString('ascii'), 'PNG', `${path.basename(file)} is not PNG`);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

assert.strictEqual(pkg.version, '0.13.5');
assert.strictEqual(pkg.releaseTitle, 'Advanced AI Phase 1: Automated Seven-Photo UAT Gate');
assert.strictEqual(manifest.releaseIntroduced, '0.13.5');
assert.strictEqual(manifest.cases.length, 7);
assert.deepStrictEqual(manifest.cases.map(x => x.id), ['AI-UAT-000','AI-UAT-001','AI-UAT-002','AI-UAT-003','AI-UAT-004','AI-UAT-005','AI-UAT-006']);
assert.deepStrictEqual(manifest.cases.map(x => x.expectedStatus), ['READY','REVIEW','REVIEW','REVIEW','REVIEW','READY','REVIEW']);

for (const c of manifest.cases) {
  const f = path.join(fixtureDir, c.file);
  assert(fs.existsSync(f), `missing fixture ${c.file}`);
  assert.strictEqual(fs.statSync(f).size, c.bytes, `size mismatch ${c.file}`);
  assert.strictEqual(sha256(f), c.sha256, `SHA-256 mismatch ${c.file}`);
  const size = pngSize(f);
  if (c.id === 'AI-UAT-004') assert(size.width < 600 || size.height < 600, 'low-resolution case must remain below 600x600 target');
  else assert(size.width >= 600 && size.height >= 600, `${c.id} must be resolution-normalized above 600x600 so its intended defect is isolated`);
}
assert.strictEqual(manifest.cases.find(x => x.id === 'AI-UAT-000').repeats, 2, 'reference case must repeat for stability');
assert.strictEqual(manifest.acceptance.faceDetectionRequiredForEveryCase, true);

const focusedPlan = JSON.parse(fs.readFileSync(path.join(R, 'tools', 'ldc', 'automation', 'plan-ai-uat-v0.13.5.json'), 'utf8'));
assert.strictEqual(focusedPlan.release, '0.13.5');
assert(focusedPlan.steps.some(x => x.id === 'AI-AUTO-003' && x.action === 'aiPhotoUatRegression'));

const runner = fs.readFileSync(path.join(R, 'tools', 'ldc', 'automation', 'playwright-electron-runner.js'), 'utf8');
for (const token of ['runAiPhotoUatRegression', "case 'aiPhotoUatRegression'", '#detectFace', '#aiQualityInspector', 'originalStable', 'ai-photo-uat-report.json']) assert(runner.includes(token), `runner missing ${token}`);

const html = fs.readFileSync(path.join(R, 'tools', 'ldc', 'index.html'), 'utf8');
const renderer = fs.readFileSync(path.join(R, 'tools', 'ldc', 'renderer.js'), 'utf8');
const preload = fs.readFileSync(path.join(R, 'tools', 'ldc', 'preload.cjs'), 'utf8');
const main = fs.readFileSync(path.join(R, 'tools', 'ldc', 'main.cjs'), 'utf8');
const focusedGate = fs.readFileSync(path.join(R, 'tools', 'ldc', 'lib', 'ai-photo-uat-gate.js'), 'utf8');
const report = fs.readFileSync(path.join(R, 'tools', 'ldc', 'lib', 'gate-report.js'), 'utf8');
assert(/id="runAiUat"/.test(html));
assert(/Run 7-Photo AI UAT/.test(html));
assert(renderer.includes("$('runAiUat').addEventListener('click', () => runAiPhotoUat())"));
assert(preload.includes("runAiPhotoUat: () => ipcRenderer.invoke('ldc:run-ai-uat')"));
assert(main.includes("ipcMain.handle('ldc:run-ai-uat'"));
assert(focusedGate.includes("mode: 'AI_PHOTO_UAT'"));
assert(focusedGate.includes('plan-ai-uat-v${release}.json'));
assert(report.includes("report?.mode === 'AI_PHOTO_UAT'"));

console.log('PASS AIUAT-135-001: seven representative photo fixtures are bundled with integrity metadata and a dedicated automatic Step 2/YuNet UAT button, focused gate, per-case evidence, repeatability check, and support-archive-compatible reporting.');
