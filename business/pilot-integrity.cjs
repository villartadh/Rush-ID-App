'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'BUSINESS-PILOT-MANIFEST.json'),'utf8'));
assert.equal(manifest.version,'0.14.0');
assert.equal(manifest.status,'engineering-pilot-not-accepted');
assert.match(manifest.sourceCommit,/^[a-f0-9]{40}$/);
assert.equal(manifest.acceptedBaseline,'aa83823d538a0181d9f05f205c6d2f6f6c5f8968');
const pkg=require(path.join(root,'package.json')),lock=require(path.join(root,'package-lock.json'));
assert.equal(pkg.version,manifest.version);assert.equal(pkg.main,'business/integrated-main.cjs');
assert.equal(lock.version,pkg.version);assert.equal(lock.packages[''].version,pkg.version);
const entries=Object.entries(manifest.files);assert(entries.length>1000);
for(const [name,entry] of entries){
  assert(!path.isAbsolute(name)&&!name.split('/').includes('..')&&!name.includes('\\')&&!name.includes(':'));
  const file=path.join(root,name);assert(fs.lstatSync(file).isFile());
  const bytes=fs.readFileSync(file);assert.equal(bytes.length,entry.bytes,name);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),entry.sha256,name);
}
for(const name of ['package.json','package-lock.json','business/integrated-main.cjs','tools/ldc/automation/registry-v0.14.0.json','tools/ldc/automation/plan-v0.14.0.json','tools/ldc/automation/plan-ai-uat-v0.14.0.json','tests/ldc-ui-contract-v0.14.0.test.js'])assert(Object.hasOwn(manifest.files,name),name);
const operatorGuide='START-HERE-BUSINESS-PILOT.md';
for (const name of [operatorGuide,'PILOT-ACCEPTANCE-CHECKLIST.md','PILOT-RECOVERY-RUNBOOK.md']) assert(Object.hasOwn(manifest.files,name),name);
const guidance=fs.readFileSync(path.join(root,operatorGuide),'utf8');
assert(guidance.startsWith('# Rush ID Maker v'+manifest.version+' Business engineering pilot\n'));
assert(guidance.includes('Candidate source commit: '+String.fromCharCode(96)+manifest.sourceCommit+String.fromCharCode(96)));
assert(guidance.includes('Accepted release and rollback: **v0.13.6** ('+String.fromCharCode(96)+manifest.acceptedBaseline));
assert(guidance.includes('ENGINEERING PILOT ONLY — NOT ACCEPTED FOR PRODUCTION.'));
for(const name of ['PILOT-ACCEPTANCE-CHECKLIST.md','PILOT-RECOVERY-RUNBOOK.md']) {
  const header=fs.readFileSync(path.join(root,name),'utf8').split('\n---\n',1)[0];
  assert(header.startsWith('# Archived instructions — not for v'+manifest.version+' Business pilot\n'),name);
  assert(header.includes(']('+operatorGuide+')'),name);
}
const {verifyProtectedSource}=require('../tools/ldc/lib/protected-contracts');
assert.equal(verifyProtectedSource().status,'PASS');
console.log('PASS BUSINESS-PKG-140-001: '+entries.length+' source entries verified; protected application PASS.');
