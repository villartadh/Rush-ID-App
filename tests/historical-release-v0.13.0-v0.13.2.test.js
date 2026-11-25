const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
for(const p of ['src/photo/photo-quality-inspector.js','tests/photo-quality-inspector-v0.13.0.test.js','tests/photo-quality-inspector-ui-v0.13.0.test.js','tests/display-scaling-ai-quality-fixture-v0.13.0.test.js','docs/releases/v0.13.0/REJECTION-RECORD-v0.13.0.md','tools/ldc/automation/plan-v0.13.0.json','tools/ldc/automation/registry-v0.13.0.json']) assert(fs.existsSync(path.join(R,p)),`missing archived v0.13.0 evidence ${p}`);
const d=fs.readFileSync(path.join(R,'docs/releases/v0.13.0/REJECTION-RECORD-v0.13.0.md'),'utf8');
for(const s of ['REJECTED / NOT ACCEPTED','LDC-20261005044320-B612B8','LDC-20261005044546-D739BD','85 / 91','six','0.12.121']) assert(d.includes(s),`v0.13.0 rejection record missing ${s}`);
const plan=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/plan-v0.13.0.json'),'utf8'));const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.13.0.json'),'utf8'));
assert.strictEqual(plan.release,'0.13.0');assert.strictEqual(reg.release,'0.13.0');assert.strictEqual(reg.acceptedBaseline,'0.12.121');
console.log('PASS HIST-130-132: v0.13.0 remains rejected immutable evidence without pinning the live package version.');
