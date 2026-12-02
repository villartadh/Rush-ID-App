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
const release = requireCandidate('./package.json').version;
assert.equal(release,'0.14.0');
assert.equal(process.platform,'win32');
assert.equal(process.env.GITHUB_ACTIONS,'true');
(async()=>{
  const app = await _electron.launch({executablePath,args:[path.join(root,'tools/ldc/main.cjs'),'--user-data-dir='+sandbox],cwd:root,timeout:60000});
  try {
    const win = await app.firstWindow({timeout:60000});
    await win.waitForFunction(()=>window.ldc && document.querySelector('#runAutomatic'));
    if(mode==='scaling'){
      const cap=await win.evaluate(()=>window.ldc.getDisplayScaling());
      const {probeWinApp}=requireCandidate('./tools/ldc/lib/winapp-ui-automation');
      const {probeScale}=requireCandidate('./tools/ldc/lib/display-scale-controller');
      const winapp=await probeWinApp();
      const probes=[];
      if(winapp.ok && cap.capability.ready){
        for(const percent of [100,125,150]){
          const p=await probeScale(percent);
          probes.push({percent,ok:!!p.ok,status:p.status});
        }
      }
      console.log(JSON.stringify({displayReady:!!cap.capability.ready,originalPercent:cap.current?.percent,winappAvailable:!!winapp.ok,winappStatus:winapp.status,probes},null,2));
      if(!winapp.ok || !cap.capability.ready || probes.length!==3 || !probes.every(p=>p.ok)){
        console.log('BLOCKED: hosted runner lacks verified WinApp/UIA scaling prerequisites; no display setting changed.');
        process.exitCode=2;return;
      }
      const result=await win.evaluate(()=>window.ldc.runDisplayScaling({targets:[100,125,150]}));
      assert(result.ok,'native gate IPC failed');
      const r=result.report;
      console.log(JSON.stringify({release:r.release,overall:r.overallStatus,targets:r.targetResults.map(t=>({percent:t.targetPercent,status:t.status,ldc:t.ldc?.status,app:t.app?.report?.status})),restore:r.restore?.status},null,2));
      assert.equal(r.release,release);assert.equal(r.overallStatus,'PASS');assert.equal(r.restore.status,'PASS');assert.deepEqual(r.targetResults.map(t=>t.targetPercent),[100,125,150]);assert(r.targetResults.every(t=>t.status==='PASS'));
    } else throw Error('Unknown mode');
  }finally{await app.close();fs.rmSync(sandbox,{recursive:true,force:true});}
})().catch(e=>{console.error(e.message);process.exitCode=1});
