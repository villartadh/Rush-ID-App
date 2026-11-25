const assert=require('assert');
const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..');
const verifierPath=path.join(R,'tools/ldc/lib/foreground-verifier.js');
const runnerPath=path.join(R,'tools/ldc/lib/display-scaling-runner.js');
const verifierSource=fs.readFileSync(verifierPath,'utf8');
const runnerSource=fs.readFileSync(runnerPath,'utf8');
assert(verifierSource.includes('Math.max(15000, verificationTimeoutMs + 12000)'), 'historical foreground startup minimum must remain');
assert(verifierSource.includes('Math.max(45000, legacyMinimumMs)'), 'foreground helper outer process budget must harden to at least 45 seconds');
assert(runnerSource.includes('timeoutMs: 180000'), 'per-scale app smoke outer timeout must allow hardened foreground proof to complete');
const {verifyForegroundHandle}=require(verifierPath);
(async()=>{
  let captured=null;
  const result=await verifyForegroundHandle('0x1234',{
    allowNonWindows:true,
    timeoutMs:2200,
    runProcess:async(_cmd,_args,opts)=>{
      captured=opts.timeoutMs;
      return {code:0,stdout:JSON.stringify({ok:true,action:'Verify',status:'FOREGROUND_VERIFIED',foreground:{handleHex:'0x1234'}})+'\n',stderr:''};
    }
  });
  assert.strictEqual(result.ok,true);
  assert(captured>=45000,`expected >=45000 ms process budget, got ${captured}`);
  console.log(`PASS SCALE-105-001: foreground verifier preserves exact-HWND proof with ${captured} ms cold-start process budget and 180000 ms per-scale app-smoke budget.`);
})().catch(e=>{console.error(e);process.exit(1);});
