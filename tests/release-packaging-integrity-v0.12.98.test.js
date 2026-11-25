const assert=require('assert');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..');
const m=JSON.parse(fs.readFileSync(path.join(R,'SOURCE-MANIFEST-v0.12.98.json'),'utf8'));
assert.strictEqual(m.release,'0.12.98');assert(m.fileCount>=784);assert.strictEqual(m.files.length,m.fileCount);
for(const p of [
 'docs/releases/v0.12.98/RELEASE-DOSSIER-v0.12.98.md',
 'docs/releases/v0.12.98/RELEASE-DOSSIER-v0.12.98.pdf',
 'docs/releases/v0.12.98/REJECTION-RECORD-v0.12.98.md',
 'tools/ldc/automation/plan-v0.12.98.json',
 'tools/ldc/automation/registry-v0.12.98.json',
 'tools/pilot-preflight-v0.12.98.js'
]) assert(fs.existsSync(path.join(R,p)),`missing archived v0.12.98 artifact ${p}`);
console.log(`PASS historical v0.12.98 packaging record preserved (${m.fileCount} tracked-file manifest + rejection evidence).`);
