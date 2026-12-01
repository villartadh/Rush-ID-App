'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {openBusinessStore}=require('./store.cjs');
const {salesReport}=require('./report.cjs');
const start='2026-11-30T16:00:00.000Z',mid='2026-12-01T00:00:00.000Z',end='2026-12-01T16:00:00.000Z';
const svc={serviceId:'id',name:'ID package',unitPriceCentavos:10000,active:true};
function setup(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rush-report-')),file=path.join(dir,'business.sqlite');
  let s=openBusinessStore(file);t.after(()=>{s.close();fs.rmSync(dir,{recursive:true,force:true});});
  s.saveService(svc,0);
  const order=(orderId,at=start)=>s.createOrder({orderId,selections:[{serviceId:'id',quantity:2}],at,expectedCatalogRevision:s.getCatalog().revision});
  const pay=(paymentId,orderId,amountCentavos,at=mid,method='cash')=>s.recordPayment({paymentId,orderId,amountCentavos,at,method});
  const ready=(id,at=mid)=>{s.transitionOrder(id,{status:'in_progress',at,expectedRevision:0});s.transitionOrder(id,{status:'ready',at,expectedRevision:1});};
  const complete=(id,at=mid)=>s.transitionOrder(id,{status:'completed',at,expectedRevision:2});
  return {get s(){return s;},order,pay,ready,complete,reopen(){s.close();s=openBusinessStore(file);}};
}
test('internal acknowledgment stays identical after later payment, catalog change and restart',t=>{
  const x=setup(t);x.order('o1');x.pay('p1','o1',5000);
  const receipt=x.s.getPaymentReceipt('p1');
  assert.equal(receipt.kind,'internal_payment_acknowledgment');assert.equal(receipt.receiptId,'p1');
  assert.equal(receipt.receivedCentavos,5000);assert.equal(receipt.orderTotalCentavos,20000);
  x.pay('p2','o1',15000,end,'ewallet');x.s.saveService({...svc,name:'renamed',unitPriceCentavos:1},1);x.ready('o1');x.complete('o1',end);x.reopen();
  assert.deepEqual(x.s.getPaymentReceipt('p1'),receipt);
  assert.throws(()=>x.s.getPaymentReceipt('missing'),/not found/);
  assert.throws(()=>x.s.getPaymentReceipt('../bad'),/Invalid ID/);
});
test('Philippines day boundaries are explicit UTC half-open ranges, collections separate from completed sales',t=>{
  const x=setup(t);x.order('o1');x.pay('p1','o1',5000,start);x.pay('p2','o1',15000,end,'ewallet');x.ready('o1');x.complete('o1',end);
  x.order('o2');x.pay('p3','o2',20000,mid,'bank_transfer');x.ready('o2');x.complete('o2');
  x.order('o3');x.s.transitionOrder('o3',{status:'cancelled',at:mid,expectedRevision:0});
  const r=x.s.getSalesReport({from:start,to:end});
  assert.equal(r.collectionsCentavos,25000);assert.deepEqual(r.collectionsByMethod,{cash:5000,ewallet:0,bank_transfer:20000});
  assert.equal(r.paymentCount,2);assert.equal(r.completedSalesCentavos,20000);assert.equal(r.completedOrderCount,1);
  assert.deepEqual(r.services,[{serviceId:'id',name:'ID package',quantity:2,salesCentavos:20000}]);
  const next=x.s.getSalesReport({from:end,to:'2026-12-02T16:00:00.000Z'});
  assert.equal(next.collectionsCentavos,15000);assert.equal(next.completedSalesCentavos,20000);
});
test('duplicate payment never doubles collections; empty range and invalid dates',t=>{
  const x=setup(t);x.order('o1');x.pay('p1','o1',5000);x.pay('p1','o1',5000);
  assert.equal(x.s.getSalesReport({from:start,to:end}).collectionsCentavos,5000);
  assert.equal(x.s.getSalesReport({from:end,to:'2026-12-02T16:00:00.000Z'}).paymentCount,0);
  for(const interval of [{from:end,to:start},{from:start,to:start},{from:'invalid',to:end}])assert.throws(()=>x.s.getSalesReport(interval));
});
test('completion cannot predate final recorded payment, rollback preserves ready status',t=>{
  const x=setup(t);x.order('o1');x.ready('o1');x.pay('p1','o1',20000,end);
  assert.throws(()=>x.complete('o1',mid),/precedes payment/);assert.equal(x.s.getOrder('o1').order.status,'ready');
  x.complete('o1',end);assert.equal(x.s.getOrder('o1').order.status,'completed');
});
test('reports fail closed on aggregate overflow',()=>{
  const payments=[{method:'cash',amountCentavos:Number.MAX_SAFE_INTEGER},{method:'ewallet',amountCentavos:1}];
  assert.throws(()=>salesReport({from:start,to:end,payments,orders:[]}),/overflow/);
});
