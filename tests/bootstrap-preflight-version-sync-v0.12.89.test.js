const assert=require('assert'); const fs=require('fs'); const path=require('path');
const ROOT=path.resolve(__dirname,'..'); const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const preflight=read('tools/pilot-preflight-v0.12.89.js'); const plan=JSON.parse(read('tools/ldc/automation/plan-v0.12.89.json'));
assert(preflight.includes("appVersion: '0.12.89'"));
assert(preflight.includes('docs/releases/v0.12.89/RELEASE-DOSSIER-v0.12.89.md'));
assert(preflight.includes('tools/ldc/automation/plan-v0.12.89.json'));
assert.strictEqual(plan.release,'0.12.89');
assert.strictEqual(plan.steps.find(x=>x.id==='AUTO-002').value,'v0.12.89 — Foreground Verifier PID Collision Hotfix');
console.log('PASS historical v0.12.89 bootstrap/preflight contract: archived v0.12.89 preflight, dossier path and automation plan remain internally consistent.');
