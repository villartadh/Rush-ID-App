const assert=require('assert'); const fs=require('fs'); const path=require('path'); const ROOT=path.resolve(__dirname,'..');
const dossier=path.join(ROOT,'docs/releases/v0.12.89/RELEASE-DOSSIER-v0.12.89.md'); const pdf=path.join(ROOT,'docs/releases/v0.12.89/RELEASE-DOSSIER-v0.12.89.pdf');
for(const p of [dossier,pdf,path.join(ROOT,'docs/acceptance/ACCEPTANCE-RECORD-v0.12.84.md')]) assert(fs.existsSync(p),`missing historical release doc: ${p}`);
const text=fs.readFileSync(dossier,'utf8'); for(const h of ['Release identity and status','Executive summary','Scope and protected contracts','Problem statement and root cause','Methods / implementation','Acceptance and remaining operator checks','IMRAD technical report']) assert(text.includes(h),`historical v0.12.89 dossier missing ${h}`);
for(const x of ['v0.12.88','Cannot overwrite variable PID','v0.12.84','v0.12.80','LDC-20260929090428-ADC317']) assert(text.includes(x),`historical v0.12.89 dossier missing ${x}`);
console.log('PASS historical v0.12.89 documentation hierarchy: archived PID-collision dossier/PDF remain intact without requiring v0.12.89 to remain current.');
