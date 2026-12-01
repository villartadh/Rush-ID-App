'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {openBusinessStore}=require('./store.cjs');
const at='2026-12-01T00:00:00.000Z',later='2026-12-02T00:00:00.000Z',end='2026-12-03T00:00:00.000Z';
const pay={paymentId:'p1',orderId:'o1',amountCentavos:5000,method:'cash',at};
const refund={refundId:'r1',paymentId:'p1',amountCentavos:2000,reason:'cancelled_job',at:later};
function setup(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rush-refund-')),file=path.join(dir,'business.sqlite');
  let s=openBusinessStore(file);t.after(()=>{if(s)s.close();fs.rmSync(dir,{recursive:true,force:true});});
  s.saveService({serviceId:'id',name:'Photo package',active:true,unitPriceCentavos:10000},0);
  s.createOrder({orderId:'o1',selections:[{serviceId:'id',quantity:1}],at,expectedCatalogRevision:1});
  s.recordPayment(pay);
  return {file,get s(){return s;},close(){s.close();s=null;},reopen(){if(s)s.close();s=openBusinessStore(file);}};
}
test('partial and full refund preserves original payment and acknowledgment; cancellation only after total reversal',t=>{
  const x=setup(t),original=x.s.getPaymentReceipt('p1');
  const r=x.s.recordRefund(refund);assert.equal(r.paidCentavos,3000);assert.equal(r.grossPaidCentavos,5000);assert.equal(r.refundedCentavos,2000);
  assert.throws(()=>x.s.transitionOrder('o1',{status:'cancelled',at:later,expectedRevision:0}),/refund/);
  x.s.recordRefund({...refund,refundId:'r2',amountCentavos:3000});
  assert.throws(()=>x.s.transitionOrder('o1',{status:'cancelled',at,expectedRevision:0}),/precedes refund/);
  x.s.transitionOrder('o1',{status:'cancelled',at:later,expectedRevision:0});x.reopen();
  assert.equal(x.s.getOrder('o1').balanceCentavos,0);assert.equal(x.s.getOrder('o1').paidCentavos,0);
  assert.deepEqual(x.s.getPaymentReceipt('p1'),original);assert.equal(x.s.listPayments('o1').length,1);assert.equal(x.s.listRefunds('o1').length,2);
  assert.equal(x.s.recordRefund(refund).duplicate,true);
});
test('refund exact idempotency, conflict, per-payment cap and concurrent writer',t=>{
  const x=setup(t);x.s.recordRefund(refund);const other=openBusinessStore(x.file);
  try{assert.equal(other.recordRefund(refund).duplicate,true);
    assert.throws(()=>other.recordRefund({...refund,amountCentavos:1}),/conflict/);
    assert.throws(()=>other.recordRefund({...refund,refundId:'r2',amountCentavos:3001}),/exceeds/);
    assert.equal(other.listRefunds('o1').length,1);
  }finally{other.close();}
});
test('refund invalid times, amounts, reasons and missing payment fail closed',t=>{
  const {s}=setup(t);
  for(const v of [0,-1,0.5,NaN,Infinity,'2000'])assert.throws(()=>s.recordRefund({...refund,amountCentavos:v}));
  assert.throws(()=>s.recordRefund({...refund,reason:'unknown'}));
  assert.throws(()=>s.recordRefund({...refund,at:'2026-11-30T00:00:00.000Z'}),/time/);
  assert.throws(()=>s.recordRefund({...refund,paymentId:'missing'}),/not found/);
  assert.equal(s.listRefunds('o1').length,0);
});
test('refunded orders cannot receive further payments or move to ready',t=>{
  const {s}=setup(t);s.recordRefund(refund);
  assert.throws(()=>s.recordPayment({...pay,paymentId:'p2',at:later}),/Refunded/);
  s.transitionOrder('o1',{status:'in_progress',at:later,expectedRevision:0});
  assert.throws(()=>s.transitionOrder('o1',{status:'ready',at:later,expectedRevision:1}),/must be cancelled/);
});
test('ready and completed orders cannot be refunded in cancellation workflow',t=>{
  const {s}=setup(t);s.recordPayment({...pay,paymentId:'p2'});
  s.transitionOrder('o1',{status:'in_progress',at,expectedRevision:0});s.transitionOrder('o1',{status:'ready',at,expectedRevision:1});
  assert.throws(()=>s.recordRefund(refund),/cancellable/);
  s.transitionOrder('o1',{status:'completed',at,expectedRevision:2});assert.throws(()=>s.recordRefund(refund),/cancellable/);
});
test('refund reporting is dated independently, negative net collections supported',t=>{
  const {s}=setup(t);s.recordRefund(refund);
  let r=s.getSalesReport({from:at,to:later});assert.equal(r.collectionsCentavos,5000);assert.equal(r.refundsCentavos,0);assert.equal(r.netCollectionsCentavos,5000);
  r=s.getSalesReport({from:later,to:end});assert.equal(r.collectionsCentavos,0);assert.equal(r.refundsCentavos,2000);assert.equal(r.netCollectionsCentavos,-2000);assert.equal(r.refundsByMethod.cash,2000);assert.equal(r.refundCount,1);
});
test('version 1 migration preserves existing payment and order bytes',t=>{
  const x=setup(t),before=x.s.getPaymentReceipt('p1');
  // Re-create the exact v1 schema by removing only the new empty table.
  x.close();const db=new DatabaseSync(x.file);db.exec('DROP TABLE refunds; PRAGMA user_version=1;');db.close();
  const migrated=openBusinessStore(x.file);try{assert.deepEqual(migrated.getPaymentReceipt('p1'),before);assert.equal(migrated.recordRefund(refund).refundedCentavos,2000);}finally{migrated.close();}
});
