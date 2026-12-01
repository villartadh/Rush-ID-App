'use strict';
// Trusted main-process boundary. No renderer-supplied paths, SQL, or arbitrary methods.
function createDesktopService({store,admin}){
  const routes=new Map([
    ['catalog',()=>store.getCatalog()],
    ['saveService',p=>store.saveService(p.service,p.expectedRevision)],
    ['createOrder',p=>store.createOrder(p)],
    ['order',p=>store.getOrder(p.orderId)],
    ['transition',p=>store.transitionOrder(p.orderId,p.request)],
    ['payment',p=>store.recordPayment(p)]
  ]);
  return (operation,token,payload={})=>{
    if(!admin.requireAdmin(token).ok)return {ok:false,code:'ADMIN_REQUIRED',error:'Unlock the administrator session first.'};
    if(!routes.has(operation)||!payload||typeof payload!=='object'||Array.isArray(payload))return {ok:false,code:'INVALID_REQUEST',error:'Invalid business request.'};
    try{return {ok:true,value:routes.get(operation)(payload)};}
    catch{return {ok:false,code:'BUSINESS_REJECTED',error:'The business operation could not be completed. Check the values and current order status.'};}
  };
}
module.exports={createDesktopService};
