'use strict';
// Internal payment acknowledgments and operational reporting, not tax invoices.
function add(a,b){
  const total=a+b;
  if(!Number.isSafeInteger(a)||a<0||!Number.isSafeInteger(b)||b<0||!Number.isSafeInteger(total))throw new RangeError('Report monetary or quantity overflow');
  return total;
}
function paymentReceipt(order,payment){
  return {
    kind:'internal_payment_acknowledgment',receiptId:payment.paymentId,currency:'PHP',
    orderId:order.orderId,receivedAt:payment.at,method:payment.method,
    receivedCentavos:payment.amountCentavos,orderTotalCentavos:order.quote.totalCentavos,
    items:order.quote.items.map(item=>({...item}))
  };
}
function salesReport({from,to,payments,refunds=[],orders}){
  const collectionsByMethod={cash:0,ewallet:0,bank_transfer:0};
  let collectionsCentavos=0,completedSalesCentavos=0;
  const services=new Map();
  for(const p of payments){
    if(!Object.hasOwn(collectionsByMethod,p.method))throw new Error('Unknown payment method');
    collectionsByMethod[p.method]=add(collectionsByMethod[p.method],p.amountCentavos);
    collectionsCentavos=add(collectionsCentavos,p.amountCentavos);
  }
  const refundsByMethod={cash:0,ewallet:0,bank_transfer:0};
  let refundsCentavos=0;
  for(const r of refunds){
    if(!Object.hasOwn(refundsByMethod,r.method))throw new Error('Unknown refund method');
    refundsByMethod[r.method]=add(refundsByMethod[r.method],r.amountCentavos);
    refundsCentavos=add(refundsCentavos,r.amountCentavos);
  }
  for(const o of orders){
    completedSalesCentavos=add(completedSalesCentavos,o.quote.totalCentavos);
    for(const item of o.quote.items){
      // Distinguish renamed services, preserving their historical labels.
      const key=JSON.stringify([item.serviceId,item.name]);
      const entry=services.get(key)||{serviceId:item.serviceId,name:item.name,quantity:0,salesCentavos:0};
      entry.quantity=add(entry.quantity,item.quantity);
      entry.salesCentavos=add(entry.salesCentavos,item.subtotalCentavos);
      services.set(key,entry);
    }
  }
  return {from,to,currency:'PHP',collectionsCentavos,collectionsByMethod,paymentCount:payments.length,
    refundsCentavos,refundsByMethod,refundCount:refunds.length,netCollectionsCentavos:collectionsCentavos-refundsCentavos,
    completedSalesCentavos,completedOrderCount:orders.length,services:[...services.values()]};
}
module.exports={paymentReceipt,salesReport};
