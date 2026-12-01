'use strict';
// Real seven-photo development gate on an isolated hosted Windows runner.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname,'..');
assert.equal(process.platform,'win32','Hosted Windows AI gate requires Windows');
const sha256 = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const model = path.join(root,'.face-engine/models/face_detection_yunet_2023mar.onnx');
assert.equal(sha256(model),'8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4','YuNet model integrity');
const planPath = path.join(root,'tools/ldc/automation/plan-ai-uat-v0.13.6.json');
const plan = JSON.parse(fs.readFileSync(planPath,'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root,'tools/ldc/fixtures/ai-photo-uat/manifest.json'),'utf8'));
const expected = manifest.cases.flatMap(c => Array.from({length:c.repeats},(_,i)=>({id:c.id,run:i+1,expected:c.expectedStatus,sha:c.sha256})));
const session = fs.mkdtempSync(path.join(os.tmpdir(),'rush-hosted-ai-'));
try {
  const r = spawnSync(process.execPath,[path.join(root,'tools/ldc/automation/playwright-electron-runner.js'),'--session-dir',session,'--plan',planPath],{cwd:root,encoding:'utf8',timeout:10*60*1000,maxBuffer:8*1024*1024});
  const report = JSON.parse(fs.readFileSync(path.join(session,'automation-report.json'),'utf8'));
  const uat = JSON.parse(fs.readFileSync(path.join(session,'automation/ai-photo-uat/ai-photo-uat-report.json'),'utf8'));
  // Emit case IDs, status booleans, and bounded lighting-check values from the pinned synthetic fixtures only.
  // These are non-identifying quality measurements, not face geometry, photos or raw logs.
  function lightingDiagnostic(row) {
    const m = /Warm\/cool side delta (\d+\.\d{2}) · brightness side delta (\d+) · opposing rim coverage (\d+\.\d{2})/.exec(row.observed?.checks || '');
    return m ? {temperatureSideDelta:Number(m[1]),brightnessSideDelta:Number(m[2]),opposingRimCoverage:Number(m[3])} : null;
  }
  const summary = {release:uat.release,status:uat.status,uniqueCases:uat.uniqueCaseCount,runs:uat.runCount,yuNet:uat.yuNetRunCount,referenceStable:uat.originalStable,cleanup:report.cleanup?.status,rows:uat.results.map(x=>({id:x.id,run:x.run,status:x.status,expected:x.expectedStatus,observed:x.observed?.status||null,checks:x.checks,lighting:lightingDiagnostic(x),failureReason:x.failureReason||null}))};
  console.log(JSON.stringify(summary,null,2));
  assert.equal(r.error,undefined);
  assert.equal(r.status,0);
  assert.equal(report.status,'PASS');
  assert.equal(report.environment.platform,'win32');
  assert.equal(report.planId,plan.planId);
  assert.deepEqual(report.steps.map(s=>s.id),plan.steps.map(s=>s.id));
  assert(report.steps.every(s=>s.status==='PASS'));
  assert.equal(report.cleanup.status,'PASS');
  assert.equal(report.cleanup.sandboxUserDataRemoved,true);
  assert.equal(uat.status,'PASS');
  assert.equal(uat.uniqueCaseCount,7);
  assert.equal(uat.runCount,8);
  assert.equal(uat.yuNetRunCount,8);
  assert.equal(uat.originalStable,true);
  assert.deepEqual(uat.results.map(x=>({id:x.id,run:x.run,expected:x.expectedStatus,sha:x.fixtureSha256})),expected);
  assert(uat.results.every(x=>x.status==='PASS' && x.checks.statusOk && x.checks.faceOk && x.checks.issueOk && x.checks.providerOk && x.observed?.detectorVersion==='yunet-local-0.9.17'));
  assert.equal(report.artifacts.aiPhotoUat.report.sha256,sha256(path.join(session,'automation/ai-photo-uat/ai-photo-uat-report.json')));
  console.log('PASS hosted Windows seven-photo AI: 7 unique, 8 runs, 8 fresh YuNet observations, stable reference and matching issue expectations.');
} finally {
  fs.rmSync(session,{recursive:true,force:true});
}
