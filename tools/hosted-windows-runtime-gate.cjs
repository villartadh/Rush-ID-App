'use strict';
// Hosted Windows engineering only; never claims reference-machine or physical acceptance.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname,'..');
assert.equal(process.platform,'win32','Windows runtime gate requires Windows');
const planPath = path.join(root,'tools/ldc/automation/plan-v0.13.6.json');
const plan = JSON.parse(fs.readFileSync(planPath,'utf8'));
const session = fs.mkdtempSync(path.join(os.tmpdir(),'rush-hosted-windows-'));
try {
  const r = spawnSync(process.execPath,[path.join(root,'tools/ldc/automation/playwright-electron-runner.js'),'--session-dir',session,'--plan',planPath],{cwd:root,encoding:'utf8',timeout:8*60*1000,maxBuffer:8*1024*1024});
  const reportPath = path.join(session,'automation-report.json');
  if (!fs.existsSync(reportPath)) throw new Error('Native automation report missing: '+(r.error?.code || r.status));
  const report = JSON.parse(fs.readFileSync(reportPath,'utf8'));
  const summary = {release:report.release,planId:report.planId,status:report.status,platform:report.environment?.platform,steps:report.steps.map(s=>({id:s.id,status:s.status})),cleanup:report.cleanup?.status,pdf:report.artifacts?.printPdf?.status};
  console.log(JSON.stringify(summary,null,2));
  // Only publish structured result and failing step IDs; no screenshot, trace, private paths or user data.
  assert.equal(r.error,undefined,'Native automation process timeout/error');
  assert.equal(r.status,0,'Native automation process failed; see status matrix above');
  assert.equal(report.status,'PASS');
  assert.equal(report.environment.platform,'win32');
  assert.equal(report.release,plan.release);
  assert.equal(report.planId,plan.planId);
  assert.deepEqual(report.steps.map(s=>s.id),plan.steps.map(s=>s.id));
  assert(report.steps.every(s=>s.status==='PASS'));
  assert.equal(report.cleanup.status,'PASS');
  assert.equal(report.cleanup.sandboxUserDataRemoved,true);
  assert.equal(report.artifacts.printPdf.status,'PASS');
  assert.equal(report.artifacts.printPdf.pageCount,1);
  console.log('PASS hosted Windows Electron: '+plan.steps.length+' steps, PDF proof and isolated cleanup. Physical printer, native DPI/WGC, real AI UAT and exact release acceptance remain pending.');
} finally {
  fs.rmSync(session,{recursive:true,force:true});
}
