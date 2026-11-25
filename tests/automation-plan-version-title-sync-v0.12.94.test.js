const assert=require('assert'); const fs=require('fs'); const path=require('path'); const ROOT=path.resolve(__dirname,'..');
const plan=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/ldc/automation/plan-v0.12.94.json'),'utf8'));
assert.strictEqual(plan.release,'0.12.94'); assert(plan.planId.includes('v0.12.94')); const step=plan.steps.find(x=>x.id==='AUTO-002'); assert(step); assert.strictEqual(step.selector,'#appVersionLabel'); assert.strictEqual(step.value,'v0.12.94 — Layout Engine Numeric Placement Hardening');
console.log('PASS historical v0.12.94 One-Click plan keeps exact archived version/title without constraining the live package.');
