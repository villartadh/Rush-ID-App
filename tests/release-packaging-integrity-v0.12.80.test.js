const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
[
  'docs/releases/v0.12.80/legacy-records/APP-BRIEF-v0.12.80.md','docs/releases/v0.12.80/legacy-records/RELEASE-NOTES-v0.12.80.md','docs/releases/v0.12.80/legacy-records/UI-ACCEPTANCE-CHECKLIST-v0.12.80.md','docs/releases/v0.12.80/legacy-records/LDC-v0.12.80.md',
  'docs/acceptance/ACCEPTANCE-RECORD-v0.12.80.md','tools/ldc/automation/plan-v0.12.80.json','tools/ldc/automation/print-pdf-proof.js',
  'tools/ldc/automation/playwright-electron-runner.js','tools/ldc/protected-baseline-v0.12.79.json','SOURCE-MANIFEST-v0.12.80.json',
  'docs/history/source-manifests/SOURCE-MANIFEST-v0.12.80.json','docs/history/source-manifests/SOURCE-SHA256-v0.12.80.txt',
  'docs/releases/v0.12.80/legacy-records/TEST-REPORT-v0.12.80.md','docs/releases/v0.12.80/legacy-records/USER-MANUAL-v0.12.80.pdf','docs/releases/v0.12.80/legacy-records/IMRAD-TECHNICAL-REPORT-v0.12.80.pdf'
].forEach(rel => assert(fs.existsSync(path.join(ROOT, rel)), `missing historical v0.12.80 release-control file: ${rel}`));
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/ldc/automation/plan-v0.12.80.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'SOURCE-MANIFEST-v0.12.80.json'), 'utf8'));
const archived = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/history/source-manifests/SOURCE-MANIFEST-v0.12.80.json'), 'utf8'));
assert.strictEqual(plan.release, '0.12.80');
assert.strictEqual(manifest.release, '0.12.80');
assert.deepStrictEqual(archived, manifest);
assert.strictEqual(manifest.files.length, manifest.fileCount);
assert(manifest.fileCount >= 500);
for (const item of manifest.files) { assert.match(item.sha256,/^[a-f0-9]{64}$/i); assert(Number.isInteger(item.bytes)&&item.bytes>=0); }
console.log(`PASS v0.12.80 historical packaging evidence remains immutable with ${manifest.fileCount} recorded source files; live byte/hash verification belongs to the current release manifest.`);
