const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname,'..');
const required = [
  'docs/releases/v0.12.84/RELEASE-DOSSIER-v0.12.84.md',
  'docs/releases/v0.12.84/RELEASE-DOSSIER-v0.12.84.pdf',
  'tools/ldc/automation/plan-v0.12.84.json',
  'tools/ldc/protected-baseline-v0.12.80.json',
  'SOURCE-MANIFEST-v0.12.84.json'
];
required.forEach(rel => assert(fs.existsSync(path.join(ROOT,rel)), `missing historical v0.12.84 release-control file: ${rel}`));
const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'SOURCE-MANIFEST-v0.12.84.json'),'utf8'));
assert.strictEqual(manifest.release,'0.12.84'); assert.strictEqual(manifest.files.length,manifest.fileCount); assert(manifest.fileCount>=620);
const byPath=new Map(manifest.files.map(x=>[x.path,x]));
for(const rel of ['docs/releases/v0.12.84/RELEASE-DOSSIER-v0.12.84.md','docs/releases/v0.12.84/RELEASE-DOSSIER-v0.12.84.pdf','tools/ldc/automation/plan-v0.12.84.json']) { const item=byPath.get(rel); assert(item,`historical manifest missing ${rel}`); const d=fs.readFileSync(path.join(ROOT,rel)); assert.strictEqual(d.length,item.bytes,`historical size mismatch: ${rel}`); assert.strictEqual(crypto.createHash('sha256').update(d).digest('hex'),item.sha256,`historical hash mismatch: ${rel}`); }
const dossier=fs.readFileSync(path.join(ROOT,'docs/releases/v0.12.84/RELEASE-DOSSIER-v0.12.84.md'),'utf8'); assert(dossier.includes('Windows Settings UIA Discovery + Restore Truthfulness Hotfix')); assert(/accepted baseline.*v0\.12\.80/i.test(dossier));
console.log(`PASS v0.12.84 historical packaging evidence remains immutable with ${manifest.fileCount} recorded source files; live byte/hash protection belongs to the current release manifest.`);
