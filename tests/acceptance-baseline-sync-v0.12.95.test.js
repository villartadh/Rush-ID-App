const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const acceptance=read('docs/acceptance/ACCEPTANCE-RECORD-v0.12.94.md');const dossier=read('docs/releases/v0.12.95/RELEASE-DOSSIER-v0.12.95.md');const plan=JSON.parse(read('tools/ldc/automation/plan-v0.12.95.json'));
assert.strictEqual(plan.release,'0.12.95');assert(plan.steps.some(x=>x.id==='AUTO-002'&&x.value==='v0.12.95 — Accepted Baseline Promotion + Release Metadata Synchronization'));
for(const x of ['**Decision:** ACCEPTED','LDC-20260930011448-7FA005','0f63ee91bb6e9401d7c3024a8299b80b4f2d02033d06d27d79f561689ff4c6ef','17 photos','2 sheets','0.05 in']) assert(acceptance.includes(x),`acceptance record missing ${x}`);
for(const x of ['**Accepted baseline:** v0.12.94','**Rollback baseline:** v0.12.93','63/63 unchanged','0 authorized changes']) assert(dossier.includes(x),`dossier missing ${x}`);
console.log('PASS historical v0.12.95 baseline-sync record preserves accepted v0.12.94 / rollback v0.12.93 without constraining the live package version.');
