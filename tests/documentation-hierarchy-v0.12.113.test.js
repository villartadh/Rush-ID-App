const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
for(const p of ['docs/releases/v0.12.113/RELEASE-DOSSIER-v0.12.113.md','docs/releases/v0.12.113/RELEASE-DOSSIER-v0.12.113.pdf','docs/releases/v0.12.112/REJECTION-RECORD-v0.12.112.md','docs/acceptance/ACCEPTANCE-RECORD-v0.12.101.md'])assert(fs.existsSync(path.join(R,p)),`missing ${p}`);
const d=fs.readFileSync(path.join(R,'docs/releases/v0.12.113/RELEASE-DOSSIER-v0.12.113.md'),'utf8').toLowerCase();
for(const s of ['windows acceptance harness packaging + step 4 fixture navigation hotfix','accepted immutable production baseline:** v0.12.101','pkg-113-001','scale-113-001','module_not_found','#quantity','enterworkflowstep(3','boot-112-001','physical epson print is not required'])assert(d.includes(s),`dossier missing ${s}`);
console.log('PASS v0.12.113 documentation/rejection hierarchy.');
