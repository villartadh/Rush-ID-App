'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {_electron}=require('playwright-core'),electron=require('electron');
async function main(){
  assert.equal(process.platform,'win32');assert.equal(process.env.GITHUB_ACTIONS,'true');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rush-integrated-gate-'));let app,stage='launch';
  try{
    app=await _electron.launch({executablePath:electron,args:[process.env.RUSH_ID_PACKAGED_PILOT==='1'?path.resolve(__dirname,'..'):path.join(__dirname,'integrated-main.cjs')],env:{...process.env,RUSH_ID_AUTOMATION_USER_DATA:dir,RUSH_ID_AUTOMATION_EVIDENCE_ROOT:dir},timeout:30000});
    if(process.env.RUSH_ID_PACKAGED_PILOT==='1')assert.equal(await app.evaluate(({app})=>app.getVersion()),'0.14.0');
    const photo=await app.firstWindow({timeout:30000});
    stage='photo isolation';await photo.locator('#photoState').waitFor({state:'visible'});
    const before=await photo.locator('#photoState').textContent();
    assert(await photo.evaluate(()=>typeof window.RushBusiness==='undefined'));
    stage='native business menu';
    const open=async()=>{const p=app.waitForEvent('window');await app.evaluate(({Menu})=>{const m=Menu.getApplicationMenu().getMenuItemById('rush-business-workspace');if(!m)throw Error('Missing Business menu');m.click();});return p;};
    const biz=await open();await biz.locator('#unlock').waitFor({state:'visible'});
    await biz.waitForFunction(()=>!document.getElementById('unlock').disabled);
    stage='separate authentication';assert(await biz.evaluate(()=>typeof require==='undefined'&&typeof process==='undefined'));
    assert.equal(await biz.evaluate(async()=> (await window.RushBusiness.action('catalog',null,{})).code),'ADMIN_REQUIRED');
    await biz.locator('#pin').fill('123456');await biz.locator('#confirm').fill('123456');await biz.locator('#unlock').click();await biz.waitForFunction(()=>document.getElementById('status').textContent.includes('PIN configured.'));
    await biz.locator('#pin').fill('123456');await biz.locator('#unlock').click();await biz.waitForFunction(()=>document.getElementById('status').textContent.includes('workspace unlocked'));
    assert.equal(await biz.evaluate(async()=> (await window.RushBusiness.sheetCount(null)).code),'ADMIN_REQUIRED');
    await biz.locator('#quantity').fill('7');
    await biz.locator('#useSheets').click();
    await biz.waitForFunction(()=>document.getElementById('status').textContent.includes('Review a ready sheet'));
    assert.equal(await biz.locator('#quantity').inputValue(),'7');
    stage='business data';await biz.locator('#serviceId').fill('synthetic-id');await biz.locator('#serviceName').fill('Synthetic ID');await biz.locator('#price').fill('100');await biz.locator('#saveService').click();await biz.waitForFunction(()=>document.getElementById('status').textContent==='Service saved.');
    stage='close and reopen';await biz.close();assert.equal(await photo.locator('#photoState').textContent(),before);assert(await photo.locator('#step1Continue').isDisabled());
    const reopened=await open();await reopened.waitForFunction(()=>!document.getElementById('unlock').disabled);assert(await reopened.locator('#workspace').isHidden());await reopened.locator('#pin').fill('123456');await reopened.locator('#unlock').click();await reopened.waitForFunction(()=>document.getElementById('catalog').textContent.includes('Synthetic ID'));
    stage='profile boundaries';assert(fs.existsSync(path.join(dir,'business-workspace','business.sqlite')));assert(fs.existsSync(path.join(dir,'business-workspace','data','admin-security.dat')));assert.equal(await photo.locator('#photoState').textContent(),before);
    await app.close();app=null; console.log('PASS: integrated native menu, separate administrator authentication and storage, close/reopen persistence, unchanged photo Step 1.');
  }catch{throw Error('Integrated desktop gate failed at stage: '+stage);}
  finally{if(app)await app.close();fs.rmSync(dir,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
