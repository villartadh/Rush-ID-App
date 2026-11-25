const assert=require('assert'); const fs=require('fs'); const path=require('path'); const ROOT=path.resolve(__dirname,'..');
const dossier=path.join(ROOT,'docs/releases/v0.12.88/RELEASE-DOSSIER-v0.12.88.md'); const pdf=path.join(ROOT,'docs/releases/v0.12.88/RELEASE-DOSSIER-v0.12.88.pdf');
for(const p of [dossier,pdf,path.join(ROOT,'docs/acceptance/ACCEPTANCE-RECORD-v0.12.84.md')]) assert(fs.existsSync(p),`missing historical release doc: ${p}`);
const text=fs.readFileSync(dossier,'utf8'); for(const h of ['Release identity and status','Executive summary','Scope and protected contracts','Problem statement and root cause','Methods / implementation','Acceptance and remaining operator checks','IMRAD technical report']) assert(text.includes(h),`historical v0.12.88 dossier missing ${h}`);
for(const x of ['v0.12.87','pilot-preflight-v0.12.86.js','expected 0.12.86','v0.12.84','v0.12.80']) assert(text.includes(x),`historical v0.12.88 dossier missing ${x}`);
console.log('PASS historical v0.12.88 documentation hierarchy: archived dossier/PDF and startup-wiring evidence remain intact without requiring v0.12.88 to remain current.');
