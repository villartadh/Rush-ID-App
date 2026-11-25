const assert=require('assert');
const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const plan=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/plan-v0.12.109.json'),'utf8'));
const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.12.109.json'),'utf8'));
const dossier=fs.readFileSync(path.join(R,'docs/releases/v0.12.109/RELEASE-DOSSIER-v0.12.109.md'),'utf8');
const rejection=fs.readFileSync(path.join(R,'docs/releases/v0.12.109/REJECTION-RECORD-v0.12.109.md'),'utf8');
assert.strictEqual(plan.release,'0.12.109');assert.strictEqual(reg.release,'0.12.109');assert(reg.requiredTestIds.includes('SCALE-109-001'));
assert(/LDC-20261002125614-429047/.test(rejection));assert(/print-readiness-ready-state/.test(rejection));assert(/not-visible:printReadinessPanel/.test(rejection));assert(/workflow-state/i.test(rejection));assert(/step 3 scaling fixture workflow-state hotfix/i.test(dossier));
console.log('PASS v0.12.109 historical rejection evidence remains archived without constraining the live release.');
