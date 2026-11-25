const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const plan=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/plan-v0.12.121.json'),'utf8'));
const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.12.121.json'),'utf8'));
const acc=fs.readFileSync(path.join(R,'docs/acceptance/ACCEPTANCE-RECORD-v0.12.121.md'),'utf8');
assert.strictEqual(plan.release,'0.12.121');assert.strictEqual(reg.release,'0.12.121');assert.strictEqual(reg.acceptedBaseline,'0.12.119');
for(const x of ['ACCEPTED / IMMUTABLE','LDC-20261005015901-BB7299','LDC-20261005021305-95C1AF','85 / 85','41 / 41','100% / 125% / 150% PASS']) assert(acc.includes(x),`v0.12.121 acceptance record missing ${x}`);
assert(fs.existsSync(path.join(R,'SOURCE-MANIFEST-v0.12.121.json')));
console.log('PASS HIST-121-130: archived v0.12.121 plan/registry/source-manifest and Windows acceptance evidence remain immutable while live package advances to v0.13.0.');
