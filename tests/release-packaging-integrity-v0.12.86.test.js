const assert=require('assert');
const fs=require('fs');
const path=require('path');
const ROOT=path.resolve(__dirname,'..');
const required=[
  'docs/releases/README.md',
  'docs/releases/v0.12.86/RELEASE-DOSSIER-v0.12.86.md',
  'docs/releases/v0.12.86/RELEASE-DOSSIER-v0.12.86.pdf',
  'docs/acceptance/ACCEPTANCE-RECORD-v0.12.84.md',
  'tools/ldc/automation/plan-v0.12.86.json',
  'tools/ldc/protected-baseline-v0.12.84.json',
  'tools/pilot-preflight-v0.12.86.js',
  'SOURCE-MANIFEST-v0.12.86.json'
];
required.forEach(r=>assert(fs.existsSync(path.join(ROOT,r)),`missing historical v0.12.86 release-control file: ${r}`));
const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'SOURCE-MANIFEST-v0.12.86.json'),'utf8'));
assert.strictEqual(manifest.release,'0.12.86');
assert.strictEqual(manifest.files.length,manifest.fileCount);
assert(manifest.fileCount>=640,'v0.12.86 historical source manifest unexpectedly small');
const plan=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/ldc/automation/plan-v0.12.86.json'),'utf8'));
assert.strictEqual(plan.release,'0.12.86');
assert(plan.steps.some(x=>x.id==='AUTO-PDF-001'));
console.log(`PASS v0.12.86 historical packaging evidence remains archived with ${manifest.fileCount} recorded source files; live byte/hash and protected-source verification belong to the current release.`);
