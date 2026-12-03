'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {openBusinessStore}=require('./store.cjs');
const at='2026-12-01T00:00:00.000Z',later='2026-12-01T01:00:00.000Z';
const service={serviceId:'id',name:'ID package',unitPriceCentavos:10000,active:true};
const selections=[{serviceId:'id',quantity:2}];
const pay={paymentId:'p1',orderId:'o1',amountCentavos:5000,method:'cash',at:later};
function setup(t){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rush-business-')),file=path.join(dir,'business.sqlite');let s=openBusinessStore(file);t.after(()=>{s.close();fs.rmSync(dir,{recursive:true,force:true});});s.saveService(service,0);s.createOrder({orderId:'o1',selections,at,expectedCatalogRevision:1});return {get s(){return s;},file,reopen(){s.close();s=openBusinessStore(file);}};}
test('catalog, order, and payments persist across reopen',t=>{const x=setup(t);x.s.recordPayment(pay);x.s.saveService({...service,unitPriceCentavos:1},1);x.reopen();assert.equal(x.s.getCatalog().revision,2);assert.equal(x.s.getOrder('o1').balanceCentavos,15000);assert.equal(x.s.getOrder('o1').order.quote.totalCentavos,20000);assert.equal(x.s.listPayments('o1').length,1);});
test('duplicate payments idempotent, conflicting duplicates rejected',t=>{const {s}=setup(t);assert.equal(s.recordPayment(pay).duplicate,false);assert.equal(s.recordPayment(pay).duplicate,true);assert.throws(()=>s.recordPayment({...pay,amountCentavos:6000}),/conflict/);assert.equal(s.getOrder('o1').paidCentavos,5000);});
test('reject overpayment and preserve ledger on rollback',t=>{const {s}=setup(t);assert.throws(()=>s.recordPayment({...pay,amountCentavos:20001}),/exceeds/);assert.equal(s.listPayments('o1').length,0);assert.equal(s.getOrder('o1').balanceCentavos,20000);});
test('require current catalog revision and unique order identity',t=>{const {s}=setup(t);assert.throws(()=>s.createOrder({orderId:'o2',selections,at,expectedCatalogRevision:0}),/Stale/);assert.throws(()=>s.createOrder({orderId:'o1',selections,at,expectedCatalogRevision:1}));assert.equal(s.getOrder('o1').order.revision,0);});
test('paid order cannot cancel without refund workflow',t=>{const {s}=setup(t);s.recordPayment(pay);assert.throws(()=>s.transitionOrder('o1',{status:'cancelled',at:later,expectedRevision:0}),/refund/);assert.equal(s.getOrder('o1').order.status,'pending');});
test('unpaid completion blocked; settled order completes and closes ledger',t=>{const {s}=setup(t);s.transitionOrder('o1',{status:'in_progress',at:later,expectedRevision:0});s.transitionOrder('o1',{status:'ready',at:later,expectedRevision:1});assert.throws(()=>s.transitionOrder('o1',{status:'completed',at:later,expectedRevision:2}),/Outstanding/);s.recordPayment({...pay,amountCentavos:20000});assert.equal(s.transitionOrder('o1',{status:'completed',at:later,expectedRevision:2}).status,'completed');assert.throws(()=>s.recordPayment({...pay,paymentId:'p2'}));assert.equal(s.recordPayment({...pay,amountCentavos:20000}).duplicate,true);});
test('cancelled order rejects payment and remains cancelled',t=>{const {s}=setup(t);s.transitionOrder('o1',{status:'cancelled',at:later,expectedRevision:0});assert.throws(()=>s.recordPayment(pay),/Closed/);assert.equal(s.getOrder('o1').paidCentavos,0);});
test('concurrent connections observe latest balance and reject stale updates',t=>{const {s,file}=setup(t);const other=openBusinessStore(file);try{s.recordPayment({...pay,amountCentavos:15000});assert.throws(()=>other.recordPayment({...pay,paymentId:'p2',amountCentavos:6000}),/exceeds/);s.saveService({...service,unitPriceCentavos:12000},1);assert.throws(()=>other.saveService(service,1),/Stale/);assert.equal(other.getOrder('o1').balanceCentavos,5000);}finally{other.close();}});
test('invalid numeric and time values never enter ledger',t=>{const {s}=setup(t);for(const amountCentavos of [0,-1,1.2,NaN,Infinity,'5000'])assert.throws(()=>s.recordPayment({...pay,amountCentavos}));assert.throws(()=>s.recordPayment({...pay,at:'invalid'}));assert.throws(()=>s.recordPayment({...pay,method:'card-number'}));assert.equal(s.listPayments('o1').length,0);});

test('refuse unrelated database without modifying it',t=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rush-business-'));const file=path.join(dir,'other.sqlite');t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));const {DatabaseSync}=require('node:sqlite');let db=new DatabaseSync(file);db.exec('CREATE TABLE other(value TEXT); INSERT INTO other VALUES(\'original\');');db.close();assert.throws(()=>openBusinessStore(file),/Not an empty/);db=new DatabaseSync(file);try{assert.equal(db.prepare('SELECT value FROM other').get().value,'original');assert.equal(db.prepare('PRAGMA user_version').get().user_version,0);}finally{db.close();}});


test('authored worklist uses stable bounded pages, prefix and status filters, and current balances',t=>{
  const s=openBusinessStore(':memory:');t.after(()=>s.close());s.saveService(service,0);
  for(let i=0;i<27;i++)s.createOrder({orderId:'job_'+String(i).padStart(2,'0'),selections,at,expectedCatalogRevision:1});
  s.createOrder({orderId:'older',selections,at:'2026-11-30T22:00:00.000Z',expectedCatalogRevision:1});
  s.recordPayment({...pay,orderId:'job_26'});s.recordPayment({...pay,paymentId:'p2',orderId:'job_25'});
  s.recordRefund({refundId:'r2',paymentId:'p2',amountCentavos:5000,reason:'cancelled_job',at:later});
  s.transitionOrder('job_25',{status:'cancelled',at:later,expectedRevision:0});
  const one=s.listOrders(), two=s.listOrders({before:one.next});
  assert.equal(one.orders.length,25);assert.equal(two.orders.length,3);assert.equal(two.next,null);
  assert.deepEqual(one.orders[0],{orderId:'job_26',status:'pending',createdAt:at,totalCentavos:20000,balanceCentavos:15000});
  assert.equal(new Set([...one.orders,...two.orders].map(o=>o.orderId)).size,28);
  assert.deepEqual(two.orders.map(o=>o.orderId),['job_01','job_00','older']);
  assert.deepEqual(s.listOrders({status:'cancelled',prefix:'JOB_2'}).orders.map(o=>[o.orderId,o.balanceCentavos]),[['job_25',0]]);
  assert.equal(s.listOrders({prefix:'nomatch'}).orders.length,0);
  assert.throws(()=>s.listOrders({prefix:'%'}),/Invalid ID/);
  assert.throws(()=>s.listOrders({status:'other'}),/Invalid status/);
  assert.throws(()=>s.listOrders({before:{createdAt:'bad',orderId:'job_26'}}),/Invalid UTC/);
});
