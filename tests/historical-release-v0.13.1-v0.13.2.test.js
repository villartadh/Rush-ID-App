const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const plan=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/plan-v0.13.1.json'),'utf8'));
const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.13.1.json'),'utf8'));
const record=fs.readFileSync(path.join(R,'docs/releases/v0.13.1/REJECTION-RECORD-v0.13.1.md'),'utf8');
assert.strictEqual(plan.release,'0.13.1');assert.strictEqual(reg.release,'0.13.1');assert.strictEqual(reg.acceptedBaseline,'0.12.121');
for(const s of ['NOT PROMOTED','91/91','41/41','normal/sharp portrait','Preparing print task','Print task ready','v0.13.2']) assert(record.includes(s),`historical v0.13.1 record missing ${s}`);
assert(fs.existsSync(path.join(R,'docs/releases/v0.13.1/RELEASE-DOSSIER-v0.13.1.pdf')));
console.log('PASS HIST-131-132: v0.13.1 technical acceptance and real-photo UAT hold/rejection evidence are preserved without controlling current v0.13.2 state.');
