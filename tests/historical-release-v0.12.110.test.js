const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const pkg=JSON.parse(fs.readFileSync(path.join(R,'package.json'),'utf8'));
const historical=String(pkg.scripts['test:v0.12.110']||'');
assert(historical.includes('display-scaling-step4-secondary-fixture-v0.12.110.test.js'));
for(const forbidden of ['automation-plan-version-title-sync-v0.12.110.test.js','bootstrap-preflight-version-sync-v0.12.110.test.js','release-packaging-integrity-v0.12.110.test.js','documentation-hierarchy-v0.12.110.test.js'])assert(!historical.includes(forbidden),`historical v0.12.110 script must not pin current release metadata: ${forbidden}`);
const rejection=fs.readFileSync(path.join(R,'docs/releases/v0.12.110/REJECTION-RECORD-v0.12.110.md'),'utf8');
assert(/LDC-20261002134504-04F760/.test(rejection));assert(/Action needed/i.test(rejection));assert(/production PrintEngine\/LayoutEngine failure/i.test(rejection));
console.log('PASS HIST-110-001: v0.12.110 remains a behavioral historical regression and its rejected evidence is preserved without pinning v0.12.111 metadata.');
