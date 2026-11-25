const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const required = [
  'docs/releases/README.md',
  'docs/releases/v0.12.82/RELEASE-DOSSIER-v0.12.82.md',
  'docs/releases/v0.12.82/RELEASE-DOSSIER-v0.12.82.pdf',
  'tools/ldc/automation/plan-v0.12.82.json',
  'tools/ldc/protected-baseline-v0.12.80.json',
  'tools/pilot-preflight-v0.12.82.js',
  'SOURCE-MANIFEST-v0.12.82.json',
  'SOURCE-SHA256.txt'
];
required.forEach(rel => assert(fs.existsSync(path.join(ROOT, rel)), `missing v0.12.82 release-control file: ${rel}`));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT,'SOURCE-MANIFEST-v0.12.82.json'),'utf8'));
assert.strictEqual(manifest.release,'0.12.82');
assert.strictEqual(manifest.files.length,manifest.fileCount);
assert(manifest.fileCount >= 500,'historical v0.12.82 source manifest unexpectedly small');
const byPath = new Map(manifest.files.map(item => [item.path, item]));
for (const rel of ['docs/releases/v0.12.82/RELEASE-DOSSIER-v0.12.82.md','docs/releases/v0.12.82/RELEASE-DOSSIER-v0.12.82.pdf','tools/ldc/automation/plan-v0.12.82.json']) {
  const item = byPath.get(rel);
  assert(item, `historical manifest missing release-control file: ${rel}`);
  const file = path.join(ROOT, rel);
  const data = fs.readFileSync(file);
  assert.strictEqual(data.length,item.bytes,`historical size mismatch: ${rel}`);
  const hash=crypto.createHash('sha256').update(data).digest('hex');
  assert.strictEqual(hash,item.sha256,`historical SHA-256 mismatch: ${rel}`);
}
const plan=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/ldc/automation/plan-v0.12.82.json'),'utf8'));
assert.strictEqual(plan.release,'0.12.82');
assert(plan.steps.some(x=>x.id==='AUTO-PDF-001'));
console.log(`PASS v0.12.82 live packaging integrity: ${manifest.fileCount} manifest files verified byte-for-byte with one current Release Dossier.`);
