const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const pkg=JSON.parse(fs.readFileSync(path.join(R,'package.json'),'utf8'));const historical=String(pkg.scripts['test:v0.12.111']||'');
assert(historical.includes('display-scaling-step4-diagnostic-coherence-v0.12.111.test.js'));
for(const forbidden of ['automation-plan-version-title-sync-v0.12.111.test.js','bootstrap-preflight-version-sync-v0.12.111.test.js','release-packaging-integrity-v0.12.111.test.js','documentation-hierarchy-v0.12.111.test.js'])assert(!historical.includes(forbidden),`historical v0.12.111 script must not pin current release metadata: ${forbidden}`);
const rejection=fs.readFileSync(path.join(R,'docs/releases/v0.12.111/REJECTION-RECORD-v0.12.111.md'),'utf8');
assert(/ERROR: npm notice/.test(rejection));assert(/Windows PowerShell 5\.1/.test(rejection));assert(/process exit code/i.test(rejection));
console.log('PASS HIST-111-001: v0.12.111 rejected Windows bootstrap evidence is preserved while Step 4 coherence remains a behavioral historical regression.');
