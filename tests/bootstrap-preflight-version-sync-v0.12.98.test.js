const assert=require('assert');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..');
const pre=fs.readFileSync(path.join(R,'tools/pilot-preflight-v0.12.98.js'),'utf8');
assert(pre.includes("appVersion: '0.12.98'"));
assert(pre.includes('v0.12.98/RELEASE-DOSSIER-v0.12.98.md'));
assert(pre.includes('plan-v0.12.98.json'));
assert(pre.includes('protected-v0.12.97-src-scope'));
console.log('PASS historical v0.12.98 bootstrap/preflight wiring preserved as archived candidate evidence.');
