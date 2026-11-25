const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const required = [
  'docs/releases/v0.12.81/legacy-records/APP-BRIEF-v0.12.81.md',
  'docs/releases/v0.12.81/legacy-records/RELEASE-NOTES-v0.12.81.md',
  'docs/releases/v0.12.81/legacy-records/UI-ACCEPTANCE-CHECKLIST-v0.12.81.md',
  'docs/releases/v0.12.81/legacy-records/LDC-v0.12.81.md',
  'docs/releases/v0.12.81/legacy-records/TEST-REPORT-v0.12.81.md',
  'docs/releases/v0.12.81/legacy-records/USER-MANUAL-v0.12.81.md',
  'docs/releases/v0.12.81/legacy-records/USER-MANUAL-v0.12.81.pdf',
  'docs/releases/v0.12.81/legacy-records/IMRAD-TECHNICAL-REPORT-v0.12.81.md',
  'docs/releases/v0.12.81/legacy-records/IMRAD-TECHNICAL-REPORT-v0.12.81.pdf',
  'tools/ldc/automation/plan-v0.12.81.json',
  'docs/history/source-manifests/SOURCE-MANIFEST-v0.12.81.json',
  'docs/history/source-manifests/SOURCE-SHA256-v0.12.81.txt'
];
required.forEach(rel => assert(fs.existsSync(path.join(ROOT, rel)), `missing historical v0.12.81 artifact: ${rel}`));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT,'docs/history/source-manifests/SOURCE-MANIFEST-v0.12.81.json'),'utf8'));
assert.strictEqual(manifest.release,'0.12.81');
assert.strictEqual(manifest.files.length,manifest.fileCount);
assert(manifest.fileCount >= 500,'historical v0.12.81 manifest unexpectedly small');
for (const item of manifest.files) {
  assert.strictEqual(typeof item.path,'string');
  assert.match(item.sha256,/^[a-f0-9]{64}$/i);
  assert(Number.isInteger(item.bytes) && item.bytes >= 0);
}
const plan=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/ldc/automation/plan-v0.12.81.json'),'utf8'));
assert.strictEqual(plan.release,'0.12.81');
assert(plan.steps.some(x=>x.id==='AUTO-014A'));
assert(plan.steps.some(x=>x.id==='AUTO-PDF-001'));
console.log(`PASS v0.12.81 historical packaging evidence remains archived with ${manifest.fileCount} recorded source files; live byte/hash verification belongs to the current release manifest.`);
