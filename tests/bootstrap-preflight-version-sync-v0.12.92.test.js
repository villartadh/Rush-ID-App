const assert=require('assert'); const fs=require('fs'); const path=require('path'); const ROOT=path.resolve(__dirname,'..'); const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const pre=read('tools/pilot-preflight-v0.12.92.js'); const dossier=read('docs/releases/v0.12.92/RELEASE-DOSSIER-v0.12.92.md'); const plan=JSON.parse(read('tools/ldc/automation/plan-v0.12.92.json'));
assert(pre.includes("appVersion: '0.12.92'")); assert(pre.includes('v0.12.92/RELEASE-DOSSIER-v0.12.92.md')); assert(pre.includes('plan-v0.12.92.json')); assert(dossier.includes('**Release:** v0.12.92')); assert.strictEqual(plan.release,'0.12.92');
const titleStep=plan.steps.find(x=>x.id==='AUTO-002'); assert(titleStep); assert.strictEqual(titleStep.value,'v0.12.91 — Accepted Baseline Promotion + Release Metadata Synchronization');
console.log('PASS archived v0.12.92 bootstrap/preflight contract, including preserved stale AUTO-002 title defect evidence.');
