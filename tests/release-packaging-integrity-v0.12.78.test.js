const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
[
  'docs/releases/v0.12.78/legacy-records/APP-BRIEF-v0.12.78.md','docs/releases/v0.12.78/legacy-records/RELEASE-NOTES-v0.12.78.md','docs/releases/v0.12.78/legacy-records/UI-ACCEPTANCE-CHECKLIST-v0.12.78.md','docs/releases/v0.12.78/legacy-records/LDC-v0.12.78.md',
  'tools/ldc/automation/plan-v0.12.78.json','SOURCE-MANIFEST-v0.12.78.json'
].forEach(rel => assert(fs.existsSync(path.join(ROOT, rel)), `missing historical v0.12.78 release artifact: ${rel}`));
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/ldc/automation/plan-v0.12.78.json'), 'utf8'));
const sourceManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'SOURCE-MANIFEST-v0.12.78.json'), 'utf8'));
assert.strictEqual(plan.release, '0.12.78');
assert.strictEqual(sourceManifest.release, '0.12.78');
assert.strictEqual(sourceManifest.files.length, sourceManifest.fileCount);
assert(sourceManifest.fileCount >= 500, 'historical v0.12.78 manifest should retain its shipped source inventory');
const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8'));
assert.strictEqual(lock.packages['node_modules/playwright-core'].version, '1.63.0');
console.log(`PASS v0.12.78 historical packaging evidence remains present with ${sourceManifest.fileCount} recorded source files and pinned Playwright-core 1.63.0; live hash verification belongs to the current release manifest.`);
