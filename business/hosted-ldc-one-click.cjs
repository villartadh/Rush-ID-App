'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {createRequire} = require('node:module');
const root = path.resolve(process.argv[2]);
const mode = process.argv[3];
const requireCandidate = createRequire(path.join(root,'package.json'));
const {_electron} = requireCandidate('playwright-core');
const executablePath = requireCandidate('electron');
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(),'rush-ldc-hosted-'));
const sessionRoot = path.join(root,'.ldc','sessions');
const release = requireCandidate('./package.json').version;
assert.equal(release,'0.14.0');
assert.equal(process.platform,'win32');assert.equal(process.env.GITHUB_ACTIONS,'true');
function latestReport(filename, before) {
  const matches = fs.readdirSync(sessionRoot).filter(n=>!before.includes(n)).map(n=>path.join(sessionRoot,n,filename)).filter(p=>fs.existsSync(p));
  assert.equal(matches.length,1,'exactly one fresh report required');
  return JSON.parse(fs.readFileSync(matches[0],'utf8'));
}
(async()=>{
  const app = await _electron.launch({executablePath,args:[path.join(root,'tools/ldc/main.cjs'),'--user-data-dir='+sandbox],cwd:root,timeout:60000});
  try {
    const win = await app.firstWindow({timeout:60000});
    await win.waitForFunction(()=>window.ldc && document.querySelector('#runAutomatic'));
    const before=fs.existsSync(sessionRoot)?fs.readdirSync(sessionRoot):[];
    if(mode==='one-click'){
      await win.locator('#runAutomatic').click();
      await win.waitForFunction(()=>['PENDING HUMAN','READY FOR ACCEPTANCE','FAIL','BLOCKED','CANCELED'].includes(document.querySelector('#sessionResult')?.textContent.trim()),null,{timeout:8*60*1000});
      const r=latestReport('gate-report.json',before);
      const summary={release:r.release,overall:r.overallStatus,phases:r.phases.map(p=>({name:p.name,status:p.status})),commandCount:r.commandResults.length,commandsPassed:r.commandResults.filter(c=>c.status==='PASS').length,failedCommands:r.commandResults.filter(c=>c.status!=='PASS').map(c=>({label:c.label,status:c.status})),automation:r.automation?.status,steps:r.automation?.steps.length,pdf:r.automation?.artifacts?.printPdf?.status,acceptance:r.acceptanceChecks.map(c=>({id:c.id,status:c.status,required:c.requiredForAcceptance}))};
      console.log(JSON.stringify(summary,null,2));
      assert.equal(r.release,release);
      assert.deepEqual(r.phases.map(p=>p.name),['SETUP','REGRESSION','UI_AUTOMATION','PDF_PRINT','CLEANUP','REPORT']);
      assert(r.phases.every(p=>p.status==='PASS'));
      assert(r.commandResults.length===103 && r.commandResults.every(c=>c.status==='PASS'));
      assert.equal(r.automation.status,'PASS');assert.equal(r.automation.steps.length,42);assert(r.automation.steps.every(s=>s.status==='PASS'));
      assert.equal(r.automation.artifacts.printPdf.status,'PASS');
      assert.equal(r.overallStatus,'PENDING HUMAN','visual review must not be manufactured');
    } else throw Error('Unknown mode');
  }finally{await app.close();fs.rmSync(sandbox,{recursive:true,force:true});}
})().catch(e=>{console.error(e.message);process.exitCode=1});
