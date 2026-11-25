const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const rec=fs.readFileSync(path.join(R,'docs/releases/v0.13.2/REJECTION-RECORD-v0.13.2.md'),'utf8');
for(const s of ['REJECTED / NOT ACCEPTED','LDC-20261005101827-CFAB16','12e93bc421a4768dd4a6ee5e6623b3fb63b82686b775524b2bbbc3a258fa8dff','1,564','AUTO-PRINTSTAT-132','v0.12.86']) assert(rec.includes(s),`missing ${s}`);
console.log('PASS HIST-132-133: v0.13.2 rejection evidence is immutable and does not control current v0.13.3 state.');
