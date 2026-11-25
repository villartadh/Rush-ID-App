const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { reconcileReport, reconcileStoredReport } = require('../tools/ldc/lib/gate-report');
const ROOT = path.resolve(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-v081-reconcile-'));
const baseReport = {
  schemaVersion: 4,
  project: 'Rush ID Maker',
  release: '0.12.81',
  baseline: '0.12.80',
  sessionId: 'LDC-TEST-V081',
  phases: [
    {name:'SETUP',status:'PASS',detail:'ok'},
    {name:'REGRESSION',status:'PASS',detail:'ok'},
    {name:'UI_AUTOMATION',status:'PASS',detail:'ok'},
    {name:'PDF_PRINT',status:'PASS',detail:'ok'},
    {name:'CLEANUP',status:'PASS',detail:'ok'},
    {name:'REPORT',status:'PASS',detail:'ok'}
  ],
  protectedSource:{baseline:'0.12.80',status:'PASS',unchangedFileCount:59,authorizedChangeCount:4,actualFileCount:63,failureCount:0},
  automation:{status:'PASS',artifacts:{screenshots:[{path:'automation/screenshots/001.png'}],trace:{path:'automation/playwright-trace.zip'}}}
};
let report = reconcileReport(JSON.parse(JSON.stringify(baseReport)), temp);
assert.strictEqual(report.overallStatus, 'PENDING HUMAN');
assert.strictEqual(report.acceptanceChecks.find(x=>x.id==='WINDOWS_AUTOMATION').status, 'COMPLETED');
assert.strictEqual(report.acceptanceChecks.find(x=>x.id==='VISUAL_REVIEW').status, 'PENDING');
assert.strictEqual(report.acceptanceChecks.find(x=>x.id==='OS_SCALING').status, 'PENDING');
assert.strictEqual(report.acceptanceChecks.find(x=>x.id==='NATIVE_DIALOGS').status, 'NOT_APPLICABLE');
assert.strictEqual(report.acceptanceChecks.find(x=>x.id==='PHYSICAL_PRINT').status, 'DEFERRED');
assert(!report.pendingHuman.some(x=>/Run the v0\.12\.81 One-Click Automatic Test Gate/.test(x)), 'completed Windows run must not remain as stale pending instruction');
fs.writeFileSync(path.join(temp,'gate-report.json'), JSON.stringify(report,null,2));
fs.writeFileSync(path.join(temp,'manifest.json'), JSON.stringify({schemaVersion:2,sessionId:baseReport.sessionId,release:baseReport.release,baseline:baseReport.baseline,status:'PENDING HUMAN',finishedAt:new Date().toISOString(),sources:{gateReport:{status:'captured',file:'gate-report.json'}}},null,2));
fs.writeFileSync(path.join(temp,'visual-review.json'), JSON.stringify({status:'APPROVED_FOR_SUPPORT_ARCHIVE',visualFileCount:2,reviewedAt:new Date().toISOString()},null,2));
report = reconcileStoredReport(temp);
assert.strictEqual(report.acceptanceChecks.find(x=>x.id==='VISUAL_REVIEW').status, 'COMPLETED');
assert(!report.pendingHuman.some(x=>/review screenshots/i.test(x)), 'completed visual review must be removed from remaining operator checks');
assert(report.pendingHuman.some(x=>/100%, 125%, and 150%/.test(x)), 'changed visible status panel must keep real OS scaling pending');
const manifest = JSON.parse(fs.readFileSync(path.join(temp,'manifest.json'),'utf8'));
assert.strictEqual(manifest.status, report.overallStatus, 'settled session manifest must reconcile to gate overall status');
assert.deepStrictEqual(manifest.acceptanceSummary, report.acceptanceSummary, 'session manifest must carry reconciled acceptance summary');
assert.strictEqual(manifest.sources.gateReport.overallStatus, report.overallStatus, 'manifest gate source status must match gate report');
const markdown = fs.readFileSync(path.join(temp,'gate-report.md'),'utf8');
assert(markdown.includes('Windows one-click UI + PDF gate | COMPLETED'));
assert(markdown.includes('Captured visual privacy review | COMPLETED'));
assert(markdown.includes('Physical Epson + USB-camera hardware gate | DEFERRED'));
fs.rmSync(temp,{recursive:true,force:true});
console.log('PASS v0.12.81 evidence reconciliation: completed Windows/visual cells disappear from pending instructions while scaling remains explicit and hardware is deferred.');
