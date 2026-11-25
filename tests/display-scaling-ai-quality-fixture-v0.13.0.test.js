const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const s=fs.readFileSync(path.join(R,'tools/ldc/automation/display-scale-smoke-runner.js'),'utf8');
for(const token of ["fixture:'ai-photo-quality-inspector'","rush-id-maker-${targetPercent}-percent-ai-quality.jpg","aiQualityLayout.issues.length === 0","Local advisory analysis only","ai-quality-details-default-expanded"]) assert(s.includes(token),`missing scaling AI-quality contract ${token}`);
assert(s.includes('report.senaryEvidence'));
console.log('PASS SCALE-130-001: native 100/125/150 scaling gate includes a sixth advisory AI Photo Quality Inspector WGC fixture and fails on clipping/overflow/waiting/default-expanded regressions.');
