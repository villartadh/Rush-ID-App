'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {_electron}=require('playwright-core');
const electron=require('electron');
async function main(){
  assert.equal(process.platform,'win32');assert.equal(process.env.GITHUB_ACTIONS,'true');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rush-desktop-gate-'));
  let app,stage='launch';
  try{
    app=await _electron.launch({executablePath:electron,args:[path.join(__dirname,'desktop-main.cjs'),'--business-pilot-sandbox='+dir],timeout:30000});
    const page=await app.firstWindow({timeout:30000});
    const $=id=>page.locator('#'+id);
    await page.waitForFunction(()=>!document.getElementById('unlock').disabled);
    stage='renderer security';assert(await page.evaluate(()=>typeof require==='undefined'&&typeof process==='undefined'));
    assert(await app.evaluate(({BrowserWindow})=>{const p=BrowserWindow.getAllWindows()[0].webContents.getLastWebPreferences();return p.sandbox&&p.contextIsolation&&!p.nodeIntegration;}));
    assert.equal(await app.evaluate(({app})=>app.getPath('userData')),dir);
    assert.equal(await page.evaluate(async()=> (await window.RushBusiness.action('catalog',null,{})).code),'ADMIN_REQUIRED');
    stage='PIN setup and unlock';await $('pin').fill('123456');await $('confirm').fill('123456');await $('unlock').click();await page.waitForFunction(()=>document.getElementById('status').textContent.includes('PIN configured.'));
    await $('pin').fill('123456');await $('unlock').click();await page.waitForFunction(()=>document.getElementById('status').textContent.includes('workspace unlocked'));
    stage='service catalog';await $('serviceId').fill('synthetic-id');await $('serviceName').fill('Synthetic ID');await $('price').fill('100.00');await $('saveService').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Service saved.');
    stage='order and payment';await $('orderId').fill('synthetic-order');await $('service').selectOption('synthetic-id');await $('createOrder').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Order created.');
    await $('paymentId').fill('synthetic-payment');await $('amount').fill('100.00');await $('payment').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Payment recorded locally.');
    stage='order progression';for(const [id,state] of [['start','in_progress'],['ready','ready'],['complete','completed']]){await $(id).click();await page.waitForFunction(s=>document.getElementById('orderSummary').textContent.startsWith(s),state);}
    stage='acknowledgment';await $('receipt').click();await page.waitForFunction(()=>document.getElementById('receiptView').textContent.includes('NOT A TAX INVOICE'));
    stage='refund and cancellation';await $('orderId').fill('synthetic-cancel');await $('createOrder').click();await page.waitForFunction(()=>document.getElementById('ledgerOrder').textContent==='Order synthetic-cancel');
    await $('paymentId').fill('synthetic-refund-payment');await $('amount').fill('100.00');await $('payment').click();await page.waitForFunction(()=>document.getElementById('ledger').textContent.includes('synthetic-refund-payment'));
    await $('refundId').fill('synthetic-refund');await $('refundAmount').fill('100.00');await $('refundConfirm').check();await $('refund').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Refund recorded locally.');
    await $('cancelConfirm').check();await $('cancel').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Order cancelled.');
    stage='order worklist filters and open';
    await $('worklistStatus').selectOption('completed');await $('worklistSearch').click();
    await page.waitForFunction(()=>document.getElementById('worklistRows').textContent.includes('synthetic-order'));
    assert.equal(await $('worklistRows').locator('li').count(),1);
    assert(!(await $('worklistRows').textContent()).includes('synthetic-cancel'));
    await page.getByRole('button',{name:'Open order synthetic-order',exact:true}).click();
    await page.waitForFunction(()=>document.getElementById('ledgerOrder').textContent==='Order synthetic-order');
    assert.equal(await $('orderId').inputValue(),'synthetic-order');
    await $('worklistPrefix').fill('no-match');await $('worklistPrefix').press('Enter');
    await page.waitForFunction(()=>document.getElementById('worklistInfo').textContent==='No matching orders.');
    stage='daily report';await $('report').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Daily report displayed.');
    assert((await $('reportView').textContent()).includes('Net collections:'));
    stage='daily CSV save dialog';
    const csvPath=path.join(dir,'synthetic-report.csv');
    await app.evaluate(({dialog},filePath)=>{dialog.showSaveDialog=async()=>({canceled:false,filePath});},csvPath);
    await $('reportExport').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Private daily CSV saved.');
    const csv=fs.readFileSync(csvPath,'utf8');
    assert(csv.includes(',completed_sales,,,1,100.00\r\n'));
    assert(csv.includes(',gross_collections,,,2,200.00\r\n'));
    assert(csv.includes(',refunds,,,1,100.00\r\n'));
    assert(csv.includes(',net_collections,,,,100.00\r\n'));
    assert(!csv.includes('synthetic-payment')&&!csv.includes('synthetic-order'));
    await $('reportExport').click();await page.waitForFunction(()=>document.getElementById('status').textContent.includes('File already exists'));
    assert.equal(fs.readFileSync(csvPath,'utf8'),csv);
    await app.evaluate(({dialog})=>{dialog.showSaveDialog=async()=>({canceled:true});});
    await $('reportExport').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='No report saved.');
    stage='managed backup';await $('backupCreate').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Backup created.');
    const backupId=await $('backupSelect').inputValue();assert(backupId);
    await $('backupVerify').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Backup verified.');
    await $('recoveryConfirm').check();await $('backupRecover').click();await page.waitForFunction(()=>document.getElementById('status').textContent==='Recovery copy created.');
    assert((await $('backupView').textContent()).includes('Live database unchanged.'));
    assert(fs.existsSync(path.join(dir,'business-backups',backupId,'manifest.json')));
    assert.equal(fs.readdirSync(path.join(dir,'business-recoveries')).length,1);
    stage='lock';await $('lock').click();await page.waitForFunction(()=>document.getElementById('workspace').hidden);assert.equal(await page.evaluate(async()=> (await window.RushBusiness.action('catalog','forged',{})).code),'ADMIN_REQUIRED');assert.equal(await page.evaluate(async()=>(await window.RushBusiness.saveDailyReport('forged','2026-12-03')).code),'ADMIN_REQUIRED');assert.equal(await $('worklistRows').textContent(),'');assert.equal(await $('worklistPrefix').inputValue(),'');assert.equal(await $('reportView').textContent(),'');assert.equal(await $('ledger').textContent(),'');assert.equal(await $('backupView').textContent(),'');assert.equal(await $('backupSelect').count(),1);assert.equal(await $('backupSelect').locator('option').count(),0);
    stage='cleanup';await app.close();app=null;assert(fs.existsSync(path.join(dir,'business.sqlite')));assert(fs.readFileSync(path.join(dir,'data','admin-security.dat'),'utf8').startsWith('SAFE1:'));
    console.log('PASS: sandbox, real Windows PIN, protected catalog, order, local payment, completion, acknowledgment, cancellation refund, daily report, verified backup and isolated recovery, lock, encrypted credential.');
  }catch{throw Error('Business desktop gate failed at stage: '+stage);}
  finally{if(app)await app.close();fs.rmSync(dir,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
