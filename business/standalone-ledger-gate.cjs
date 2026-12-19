'use strict';
// Hosted-runner synthetic data only. Exercise the pilot's real default profile.
// Keep the accepted source rehearsal behind its own temporary userData boundary.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { _electron } = require('playwright-core');

const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const counts = 'Orders: 2 · Payments: 3 · Refunds: 1';

async function exercise(biz, workspace, checkpoint) {
  const field = id => biz.locator('#' + id);
  const status = expected => biz.waitForFunction(value =>
    document.getElementById('status').textContent === value, expected);
  async function create(orderId, quantity) {
    await field('orderId').fill(orderId);
    await field('service').selectOption('test-print');
    await field('quantity').fill(quantity);
    await field('createOrder').click();
    await status('Order created.');
    assert.equal(await field('ledgerOrder').textContent(), 'Order ' + orderId);
  }
  async function pay(paymentId, amount, balance) {
    await field('paymentId').fill(paymentId);
    await field('amount').fill(amount);
    await field('method').selectOption('cash');
    await field('payment').click();
    await biz.waitForFunction(id => document.getElementById('ledger').textContent.includes(id), paymentId);
    await status('Payment recorded locally.');
    assert((await field('orderSummary').textContent()).endsWith('₱' + balance));
  }
  checkpoint('partial payment and exact replay');
  await field('serviceId').fill('test-print');
  await field('serviceName').fill('Synthetic print');
  await field('price').fill('100.00');
  await field('saveService').click();
  await status('Service saved.');
  await create('order-a', '2');
  await pay('payment-one', '80.00', '120.00');
  // Replay exactly the same authenticated IPC payload, including its timestamp.
  const replay = await biz.evaluate(async () => {
    const ledger = await call('ledger', {orderId:'order-a'});
    const result = await call('payment', ledger.payments[0]);
    return [result.duplicate, result.balanceCentavos, (await call('ledger', {orderId:'order-a'})).payments.length];
  });
  assert.deepEqual(replay, [true,12000,1]);
  await pay('payment-two', '120.00', '0.00');
  checkpoint('completion and internal acknowledgment');
  for (const [id, state] of [['start','in_progress'],['ready','ready'],['complete','completed']]) {
    await field(id).click();
    await biz.waitForFunction(value => document.getElementById('orderSummary').textContent.startsWith(value) &&
      document.getElementById('status').textContent === 'Order updated.' && !busy, state);
  }
  await field('receipt').click();
  await status('Acknowledgment displayed.');
  assert((await field('receiptView').textContent()).includes('NOT A TAX INVOICE'));
  checkpoint('partial collection, refund and cancellation');
  await create('order-b','1');
  await pay('payment-three','40.00','60.00');
  await field('refundId').fill('refund-one');
  await field('refundAmount').fill('40.00');
  await field('refundConfirm').check();
  await field('refund').click();
  await status('Refund recorded locally.');
  await field('cancelConfirm').check();
  await field('cancel').click();
  await status('Order cancelled.');
  assert.equal(await field('ledger').locator('li').count(),2);
  checkpoint('daily report and recovery');
  await field('report').click();
  await status('Daily report displayed.');
  const report = await field('reportView').textContent();
  assert.match(report, /Completed sales: [^\d]*200\.00 \(1 orders?\)/);
  assert.match(report, /Gross collections: [^\d]*240\.00/);
  assert.match(report, /Refunds: [^\d]*40\.00/);
  assert.match(report, /Net collections: [^\d]*200\.00/);
  await field('backupCreate').click();
  await status('Backup created.');
  const backup = await field('backupSelect').inputValue();
  assert.match(backup,/^[a-f0-9-]{36}$/);
  await field('backupVerify').click();
  await status('Backup verified.');
  assert((await field('backupView').textContent()).includes(counts));
  await field('recoveryConfirm').check();
  await field('backupRecover').click();
  await status('Recovery copy created.');
  assert((await field('backupView').textContent()).includes(counts + ' · Live database unchanged.'));
  const recoveries = path.join(workspace,'business-recoveries');
  const copies = fs.readdirSync(recoveries);
  assert.equal(copies.length,1);
  assert.equal(hash(path.join(recoveries,copies[0])),hash(path.join(workspace,'business-backups',backup,'snapshot.sqlite')));
  await field('lock').click();
  await status('Workspace locked.');
  assert.equal(await field('ledger').textContent(),'');
  assert.equal(await field('reportView').textContent(),'');
  return {backup,report};
}

async function main() {
  assert.equal(process.platform,'win32');
  assert.equal(process.env.GITHUB_ACTIONS,'true');
  assert.equal(process.env.RUSH_HOSTED_RUNNER,'github-hosted');
  const current = path.resolve(process.argv[2]);
  const previous = path.resolve(process.argv[4]);
  assert.notEqual(current, previous);
  let root = previous;
  const baseline = path.resolve(process.argv[3]);
  assert.equal(require(path.join(baseline,'package.json')).version,'0.13.6');
  const profile = path.join(process.env.APPDATA,'Rush-ID-Integration-Pilot');
  assert(!fs.existsSync(profile),'Default profile already exists. Refusing to touch it.');
  const workspace = path.join(profile,'business-workspace');
  const ledger = path.join(workspace,'business.sqlite');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),'rush-baseline-rehearsal-'));
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
    !/^(path|python.*|node.*|electron.*|rush_id_.*)$/i.test(key)));
  env.PATH = [path.join(process.env.SystemRoot,'System32'),process.env.SystemRoot].join(path.delimiter);
  let app, stage = 'default profile launch';
  async function open(first) {
    app = await _electron.launch({executablePath:path.join(root,'Rush ID Maker.exe'),args:[],cwd:root,env,timeout:30000});
    const identity = await app.evaluate(({app}) => [app.isPackaged, app.getVersion(), app.getPath('userData')]);
    assert.equal(await app.evaluate(({app})=>app.getPath('exe')),path.join(root,'Rush ID Maker.exe'));
    assert.deepEqual(identity,[true,'0.14.0',profile]);
    const photo = await app.firstWindow();
    await photo.locator('#photoState').waitFor({state:'visible'});
    const pending = app.waitForEvent('window');
    await app.evaluate(({Menu}) => Menu.getApplicationMenu().getMenuItemById('rush-business-workspace').click());
    const biz = await pending;
    await biz.waitForFunction(() => !document.getElementById('unlock').disabled);
    assert(await biz.locator('#workspace').isHidden());
    if (first) {
      await biz.locator('#pin').fill('123456');
      await biz.locator('#confirm').fill('123456');
      await biz.locator('#unlock').click();
      await biz.waitForFunction(() => document.getElementById('status').textContent.includes('PIN configured.'));
    }
    await biz.locator('#pin').fill('123456');
    await biz.locator('#unlock').click();
    await biz.waitForFunction(() => document.getElementById('status').textContent.includes('workspace unlocked'));
    return biz;
  }
  try {
    const biz = await open(true);
    const saved = await exercise(biz,workspace,value => { stage=value; });
    await app.close(); app=null;
    const before = hash(ledger);
    console.log('PASS: fresh default pilot profile, two orders, payment replay, refund, report, backup and separate recovery copy.');
    stage = 'install over populated pilot profile without replacing prior build';
    const {spawnSync} = require('node:child_process');
    assert(!fs.existsSync(current));
    for (const expected of [0,3]) {
      const setup = spawnSync(process.env.RUSH_SETUP,['/install-only'],{timeout:180000});
      assert.ifError(setup.error);
      assert.equal(setup.status,expected);
      assert.equal(hash(ledger),before);
    }
    const verify = spawnSync('python',['business/verify-standalone-extraction.py',
      'standalone-output/rush-id-v0.14.0-standalone-windows-x64.zip',current,process.env.GITHUB_SHA],
      {stdio:'inherit',timeout:120000});
    assert.ifError(verify.error);
    assert.equal(verify.status,0);
    stage = 'accepted source rollback rehearsal';
    const isolated = path.join(temp,'accepted');
    app = await _electron.launch({executablePath:require('electron'),args:[baseline],cwd:baseline,
      env:{...env,RUSH_ID_AUTOMATION_USER_DATA:isolated,RUSH_ID_AUTOMATION_EVIDENCE_ROOT:temp}, timeout:30000});
    assert.deepEqual(await app.evaluate(({app}) => [app.getVersion(),app.getPath('userData')]),['0.13.6',isolated]);
    await (await app.firstWindow()).locator('#photoState').waitFor({state:'visible'});
    await app.close(); app=null;
    assert.equal(hash(ledger),before);
    for (const folder of [current, previous, current]) {
      root = folder;
      stage = 'retention in installed build ' + path.basename(root);
      const reopened = await open(false);
      assert.equal(await reopened.locator('#backupSelect').inputValue(),saved.backup);
      for (const [id,status,count] of [['order-a','completed',2],['order-b','cancelled',2]]) {
        await reopened.getByRole('button',{name:'Open order '+id,exact:true}).click();
        await reopened.waitForFunction(expected => document.getElementById('orderSummary').textContent.startsWith(expected) && !busy,status);
        assert.equal(await reopened.locator('#ledger li').count(),count);
      }
      await reopened.locator('#report').click();
      await reopened.waitForFunction(() => document.getElementById('status').textContent==='Daily report displayed.');
      assert.equal(await reopened.locator('#reportView').textContent(),saved.report);
      await app.close(); app=null;
    }
    console.log('PASS: previous to current to previous to current, retained synthetic orders, ledger, report and backup.');
    console.log('PASS: isolated accepted source launch left pilot DB hash unchanged. Pilot restart retained orders, ledger, report and backup.');
  } catch {
    throw Error('Standalone ledger gate failed at ' + stage);
  } finally {
    if (app) await app.close();
    fs.rmSync(temp,{recursive:true,force:true});
    // The ephemeral hosted VM disposes of its own synthetic default profile.
  }
}
main().catch(e => { console.error(e.message); process.exitCode=1; });
