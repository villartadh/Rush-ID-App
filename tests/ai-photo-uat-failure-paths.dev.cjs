const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const root = path.resolve(process.argv[2] || '.');
const source = fs.readFileSync(path.join(root,'tools/ldc/automation/playwright-electron-runner.js'),'utf8');
const start = source.indexOf('    async function runAiPhotoUatRegression(step)');
const end = source.indexOf('    async function runStep(step)',start);
assert(start>=0 && end>start);
const manifest = JSON.parse(fs.readFileSync(path.join(root,'tools/ldc/fixtures/ai-photo-uat/manifest.json'),'utf8'));
const hash = p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
async function scenario(name, opts={}) {
 const sessionDir=fs.mkdtempSync(path.join(os.tmpdir(),'rush-uat-mock-'));
 try {
  let call=0, loaded=''; const attempted=[];
  const automationDir=path.join(sessionDir,'automation');
  const report={sessionId:'MOCK-ONLY',artifacts:{screenshots:[]}};
  const customManifest=structuredClone(manifest);
  if(opts.missingRepeat) customManifest.cases[0].repeats=1;
  const fsProxy={...fs,readFileSync(p,...args){if(path.resolve(String(p))===path.join(root,'tools','ldc','fixtures','ai-photo-uat','manifest.json'))return JSON.stringify(customManifest);return fs.readFileSync(p,...args)}};
  const page={async reload(){call++; if(opts.timeout===call)throw Error('Simulated timeout: private/path');},locator(){return {async setInputFiles(p){loaded=path.basename(p);attempted.push(loaded)},async click(){},async evaluate(){}}},async waitForFunction(){},async waitForTimeout(){},async evaluate(fn, priorIds){if(priorIds===undefined)return [];const c=manifest.cases.find(x=>x.file===loaded);const status=opts.wrong===call?'READY':c.expectedStatus;return {status,badge:status+(opts.unstable===call?' 99':' 100'),issues:c.expectedIssueContains||'',faceDetected:opts.noFace!==call,detectorVersion:opts.fallback===call?'haar-multipass-0.9.17-fallback':opts.noEvent===call?null:'yunet-local-0.9.17'}},async screenshot({path:p}){if(opts.screenshotFail===call)throw Error('Simulated screenshot failure');fs.writeFileSync(p,'MOCK SCREENSHOT ONLY')}};
  const sandbox={fs:fsProxy,path,ROOT:root,automationDir,sessionDir,report,page,ensureDir:p=>{fs.mkdirSync(p,{recursive:true});return p},sha256:hash,relative:(p,r)=>path.relative(r,p).replace(/\\/g,'/'),record(){},emit(){},now:()=>new Date().toISOString(),CURRENT_RELEASE:'0.13.5',writeJson:(p,x)=>fs.writeFileSync(p,JSON.stringify(x))};
  const run=vm.runInNewContext(source.slice(start,end)+'\nrunAiPhotoUatRegression',sandbox);
  let failed=false;try{await run({id:'MOCK'});}catch(e){failed=true;assert.match(e.message,/completed all cases but failed/)}
  const result=JSON.parse(fs.readFileSync(path.join(automationDir,'ai-photo-uat/ai-photo-uat-report.json'),'utf8'));
  assert.equal(failed,!!opts.fail);assert.equal(result.status,opts.fail?'FAIL':'PASS');assert.equal(result.runCount,opts.missingRepeat?7:8);assert.equal(result.uniqueCaseCount,7);assert.equal(result.yuNetRunCount,result.runCount-(opts.timeout?1:0)-(opts.screenshotFail?1:0)-(opts.noFace?1:0)-(opts.fallback?1:0)-(opts.noEvent?1:0));assert.equal(call,opts.missingRepeat?7:8);assert.equal(result.results.at(-1).id,'AI-UAT-006');assert.equal(result.originalStable,!(opts.unstable||opts.missingRepeat||opts.timeout===1||opts.timeout===2));assert.equal(report.artifacts.aiPhotoUat.report.sha256,hash(path.join(automationDir,'ai-photo-uat/ai-photo-uat-report.json')));assert(!JSON.stringify(result).includes('private/path'));if(opts.timeout||opts.screenshotFail){const row=result.results[(opts.timeout||opts.screenshotFail)-1];assert.equal(row.failureReason,'CASE_EXECUTION_ERROR');assert.equal(row.screenshot,null);}
  console.log('PASS '+name+' (mocked execution; '+result.runCount+' rows; report saved)');
 }finally{fs.rmSync(sessionDir,{recursive:true,force:true})}
}
(async()=>{await scenario('all cases pass');await scenario('first reference timeout',{timeout:1,fail:true});await scenario('mid-suite timeout',{timeout:4,fail:true});await scenario('screenshot error',{screenshotFail:5,fail:true});await scenario('reference score unstable',{unstable:2,fail:true});await scenario('missing repeat',{missingRepeat:true,fail:true});await scenario('false READY mixed lighting',{wrong:8,fail:true});await scenario('face detector failure',{noFace:7,fail:true});await scenario('Haar fallback rejected',{fallback:5,fail:true});await scenario('missing fresh detector event rejected',{noEvent:6,fail:true});const {buildAcceptanceChecks}=require(path.join(root,'tools/ldc/lib/gate-report.js'));if(typeof buildAcceptanceChecks==='function'){for(const [name,runCount,originalStable,expected] of [['exact eight stable',8,true,'COMPLETED'],['seven only',7,true,'PENDING'],['unstable',8,false,'PENDING']]){const checks=buildAcceptanceChecks({mode:'AI_PHOTO_UAT',release:'0.13.5',phases:[{name:'AI_PHOTO_UAT',status:'PASS'}],automation:{artifacts:{aiPhotoUat:{status:'PASS',uniqueCaseCount:7,runCount,originalStable,yuNetRunCount:8}}}},os.tmpdir());assert.equal(checks[0].status,expected);console.log('PASS gate report '+name)}}})().catch(e=>{console.error(e);process.exitCode=1});
