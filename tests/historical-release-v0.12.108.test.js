const assert=require('assert');
const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const plan=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/plan-v0.12.108.json'),'utf8'));
const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.12.108.json'),'utf8'));
const dossier=fs.readFileSync(path.join(R,'docs/releases/v0.12.108/RELEASE-DOSSIER-v0.12.108.md'),'utf8');
const rejection=fs.readFileSync(path.join(R,'docs/releases/v0.12.108/REJECTION-RECORD-v0.12.108.md'),'utf8');
assert.strictEqual(plan.release,'0.12.108');assert.strictEqual(reg.release,'0.12.108');assert(reg.requiredTestIds.includes('SCALE-108-002'));
assert(/LDC-20261002090119-222301/.test(rejection));assert(/frame-package-preset-management/.test(rejection));assert(/not-visible:quantity/.test(rejection));assert(/workflow-state/i.test(rejection));assert(/wgc frame artifact path resolution hotfix/i.test(dossier));
console.log('PASS v0.12.108 historical rejection evidence remains archived without constraining the live release.');
