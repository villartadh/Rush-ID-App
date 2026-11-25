const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
[
  'docs/releases/v0.12.79/legacy-records/APP-BRIEF-v0.12.79.md','docs/releases/v0.12.79/legacy-records/RELEASE-NOTES-v0.12.79.md','docs/releases/v0.12.79/legacy-records/UI-ACCEPTANCE-CHECKLIST-v0.12.79.md','docs/releases/v0.12.79/legacy-records/LDC-v0.12.79.md',
  'tools/ldc/automation/plan-v0.12.79.json','tools/ldc/protected-baseline-v0.12.77.json','SOURCE-MANIFEST-v0.12.79.json',
  'docs/history/source-manifests/SOURCE-MANIFEST-v0.12.79.json','docs/history/source-manifests/SOURCE-SHA256-v0.12.79.txt',
  'docs/acceptance/ACCEPTANCE-RECORD-v0.12.79.md','docs/releases/v0.12.79/legacy-records/TEST-REPORT-v0.12.79.md','docs/releases/v0.12.79/legacy-records/USER-MANUAL-v0.12.79.pdf','docs/releases/v0.12.79/legacy-records/IMRAD-TECHNICAL-REPORT-v0.12.79.pdf'
].forEach(rel => assert(fs.existsSync(path.join(ROOT, rel)), `missing historical v0.12.79 release-control file: ${rel}`));
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/ldc/automation/plan-v0.12.79.json'), 'utf8'));
const sourceManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'SOURCE-MANIFEST-v0.12.79.json'), 'utf8'));
const archivedManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/history/source-manifests/SOURCE-MANIFEST-v0.12.79.json'), 'utf8'));
assert.strictEqual(plan.release, '0.12.79');
assert.strictEqual(sourceManifest.release, '0.12.79');
assert.deepStrictEqual(archivedManifest, sourceManifest);
assert.strictEqual(sourceManifest.files.length, sourceManifest.fileCount);
assert(sourceManifest.fileCount >= 500);
for (const item of sourceManifest.files) { assert.match(item.sha256, /^[a-f0-9]{64}$/i); assert(Number.isInteger(item.bytes) && item.bytes >= 0); }
const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8'));
assert.strictEqual(lock.packages['node_modules/playwright-core'].version, '1.63.0');
console.log(`PASS v0.12.79 historical packaging evidence remains immutable with ${sourceManifest.fileCount} recorded source files; live byte/hash verification belongs to the current release manifest.`);
