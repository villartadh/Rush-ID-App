'use strict';
// Philippine business-day boundaries, independent of host time zone.
function dayWindow(day){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))throw Error('Invalid business date');
  const midnight=Date.parse(day+'T00:00:00.000Z');
  if(!Number.isFinite(midnight)||new Date(midnight).toISOString().slice(0,10)!==day)throw Error('Invalid business date');
  const from=new Date(midnight-8*3600000).toISOString(),to=new Date(midnight+16*3600000).toISOString();
  return {from,to};
}
// Trusted main-process boundary. No renderer-supplied paths, SQL, or arbitrary methods.
function createDesktopService({store,admin,backup}){
  const routes=new Map([
    ['catalog',()=>store.getCatalog()],
    ['saveService',p=>store.saveService(p.service,p.expectedRevision)],
    ['createOrder',p=>store.createOrder(p)],
    ['order',p=>store.getOrder(p.orderId)],
    ['orders',p=>store.listOrders(p)],
    ['transition',p=>store.transitionOrder(p.orderId,p.request)],
    ['payment',p=>store.recordPayment(p)],
    ['ledger',p=>({payments:store.listPayments(p.orderId),refunds:store.listRefunds(p.orderId)})],
    ['receipt',p=>{const r=store.getPaymentReceipt(p.paymentId);if(r.orderId!==p.orderId)throw Error('Wrong order');return r;}],
    ['refund',p=>{if(typeof p.orderId!=='string')throw Error('Order required');return store.recordRefund({...p,expectedOrderId:p.orderId});}],
    ['report',p=>store.getSalesReport(dayWindow(p.day))]
  ]);
  if(backup){routes.set('backupList',()=>backup.list());routes.set('backupCreate',()=>backup.create());routes.set('backupVerify',p=>backup.verify(p.backupId));routes.set('backupRecover',p=>{if(p.confirm!==true)throw Error('Recovery confirmation required');return backup.recover(p.backupId);});}
  return (operation,token,payload={})=>{
    if(!admin.requireAdmin(token).ok)return {ok:false,code:'ADMIN_REQUIRED',error:'Unlock the administrator session first.'};
    if(!routes.has(operation)||!payload||typeof payload!=='object'||Array.isArray(payload))return {ok:false,code:'INVALID_REQUEST',error:'Invalid business request.'};
    try{return {ok:true,value:routes.get(operation)(payload)};}
    catch{return {ok:false,code:'BUSINESS_REJECTED',error:'The business operation could not be completed. Check the values and current order status.'};}
  };
}
module.exports={createDesktopService,dayWindow};
