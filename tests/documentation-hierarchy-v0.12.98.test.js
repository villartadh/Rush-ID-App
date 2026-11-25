const assert=require('assert');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..');
for(const p of ['docs/releases/v0.12.98/RELEASE-DOSSIER-v0.12.98.md','docs/releases/v0.12.98/RELEASE-DOSSIER-v0.12.98.pdf','docs/acceptance/ACCEPTANCE-RECORD-v0.12.97.md']) assert(fs.existsSync(path.join(R,p)),`missing ${p}`);
const d=fs.readFileSync(path.join(R,'docs/releases/v0.12.98/RELEASE-DOSSIER-v0.12.98.md'),'utf8');
for(const s of ['History/Reprint Reliability & Separation','Accepted baseline:** v0.12.97','src/renderer.js','sourceJobId','activeJobId','REPRINT_SOURCE_MUTATION_BLOCKED','35 required IDs','physical Epson']) assert(d.includes(s),`dossier missing ${s}`);
console.log('PASS v0.12.98 documentation hierarchy and IMRAD release dossier.');
