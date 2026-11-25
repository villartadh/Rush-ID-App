const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const plan=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/plan-v0.12.119.json'),'utf8'));
const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.12.119.json'),'utf8'));
const man=JSON.parse(fs.readFileSync(path.join(R,'SOURCE-MANIFEST-v0.12.119.json'),'utf8'));
const acc=fs.readFileSync(path.join(R,'docs/acceptance/ACCEPTANCE-RECORD-v0.12.119.md'),'utf8');
assert.strictEqual(plan.release,'0.12.119');assert.strictEqual(reg.release,'0.12.119');assert.strictEqual(reg.acceptedBaseline,'0.12.116');assert.strictEqual(man.release,'0.12.119');
for(const token of ['ACCEPTED / IMMUTABLE','LDC-20261004234551-F3C8A0','LDC-20261004234736-3C0CAA','81 / 81','37 / 37','100% / 125% / 150% PASS']) assert(acc.includes(token),`v0.12.119 acceptance record missing ${token}`);
console.log('PASS HIST-119-120: archived v0.12.119 release identity and Windows acceptance evidence are preserved without pinning live v0.12.120 state.');
