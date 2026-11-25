const assert=require('assert'); const fs=require('fs'); const path=require('path'); const ROOT=path.resolve(__dirname,'..'); const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const pre=read('tools/pilot-preflight-v0.12.94.js'); const dossier=read('docs/releases/v0.12.94/RELEASE-DOSSIER-v0.12.94.md'); const plan=JSON.parse(read('tools/ldc/automation/plan-v0.12.94.json'));
assert(pre.includes("appVersion: '0.12.94'")); assert(pre.includes('v0.12.94/RELEASE-DOSSIER-v0.12.94.md')); assert(pre.includes('plan-v0.12.94.json')); assert(dossier.includes('**Release:** v0.12.94')); assert.strictEqual(plan.release,'0.12.94');
console.log('PASS historical v0.12.94 bootstrap/preflight contract remains archived and internally synchronized.');
