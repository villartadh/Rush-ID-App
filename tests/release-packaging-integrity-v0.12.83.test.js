const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const required = [
  'docs/releases/v0.12.83/RELEASE-DOSSIER-v0.12.83.md',
  'docs/releases/v0.12.83/RELEASE-DOSSIER-v0.12.83.pdf',
  'tools/ldc/automation/plan-v0.12.83.json',
  'SOURCE-MANIFEST-v0.12.83.json'
];
required.forEach(rel => assert(fs.existsSync(path.join(ROOT, rel)), `missing historical v0.12.83 release-control file: ${rel}`));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT,'SOURCE-MANIFEST-v0.12.83.json'),'utf8'));
assert.strictEqual(manifest.release,'0.12.83');
assert.strictEqual(manifest.files.length,manifest.fileCount);
assert(manifest.fileCount >= 600,'historical v0.12.83 source manifest unexpectedly small');
const byPath = new Map(manifest.files.map(item => [item.path, item]));
for (const rel of ['docs/releases/v0.12.83/RELEASE-DOSSIER-v0.12.83.md','docs/releases/v0.12.83/RELEASE-DOSSIER-v0.12.83.pdf','tools/ldc/automation/plan-v0.12.83.json']) {
  const item = byPath.get(rel);
  assert(item, `historical v0.12.83 manifest missing release-control file: ${rel}`);
  const data = fs.readFileSync(path.join(ROOT, rel));
  assert.strictEqual(data.length,item.bytes,`historical size mismatch: ${rel}`);
  const hash=crypto.createHash('sha256').update(data).digest('hex');
  assert.strictEqual(hash,item.sha256,`historical SHA-256 mismatch: ${rel}`);
}
const plan=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/ldc/automation/plan-v0.12.83.json'),'utf8'));
assert.strictEqual(plan.release,'0.12.83');
assert(plan.steps.some(x=>x.id==='AUTO-PDF-001'));
console.log(`PASS v0.12.83 historical packaging evidence remains intact with ${manifest.fileCount} recorded source files; live byte/hash verification belongs to the current release manifest.`);
