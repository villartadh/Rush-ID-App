'use strict';
const {quoteFromCatalog}=require('./catalog.cjs');
const {createQuote}=require('./quote.cjs');
const transitions=Object.freeze({pending:Object.freeze(['in_progress','cancelled']),in_progress:Object.freeze(['ready','cancelled']),ready:Object.freeze(['completed']),completed:Object.freeze([]),cancelled:Object.freeze([])});
function id(value){if(typeof value!=='string'||!/^[A-Za-z0-9_-]{1,64}$/.test(value))throw new TypeError('Invalid order ID');return value;}
function stamp(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString()!==value)throw new TypeError('Invalid UTC timestamp');return value;}
function createOrder({orderId,catalog,selections,at}) {
  const createdAt=stamp(at);
  return Object.freeze({orderId:id(orderId),quote:quoteFromCatalog(catalog,selections),status:'pending',revision:0,createdAt,updatedAt:createdAt,history:Object.freeze([Object.freeze({status:'pending',at:createdAt})])});
}
function transitionOrder(order,{status,at,expectedRevision}) {
  if(!order||!Number.isSafeInteger(order.revision)||order.revision<0||!Object.hasOwn(transitions,order.status)||expectedRevision!==order.revision||order.revision===Number.MAX_SAFE_INTEGER) throw new Error('Invalid or stale order revision');
  id(order.orderId); stamp(order.createdAt); stamp(order.updatedAt);
  if(!Array.isArray(order.history)||order.history.length!==order.revision+1||order.history[0]?.status!=='pending'||order.history[0]?.at!==order.createdAt||order.history.at(-1)?.status!==order.status||order.history.at(-1)?.at!==order.updatedAt) throw new Error('Invalid order history');
  const history=order.history.map((event,index)=>{
    stamp(event.at);
    if(index && (!Object.hasOwn(transitions,order.history[index-1].status)||!transitions[order.history[index-1].status].includes(event.status)||event.at<order.history[index-1].at)) throw new Error('Invalid order history');
    return Object.freeze({status:event.status,at:event.at});
  });
  if(!transitions[order.status].includes(status)) throw new Error('Invalid status transition');
  stamp(at); if(at<order.updatedAt)throw new Error('Order timestamp cannot move backwards');
  const quote=createQuote(order.quote.items);
  if(quote.totalCentavos!==order.quote.totalCentavos||order.quote.currency!=='PHP'||!Number.isSafeInteger(order.quote.catalogRevision)||order.quote.catalogRevision<0)throw new Error('Invalid quote snapshot');
  return Object.freeze({orderId:order.orderId,quote:Object.freeze({...quote,catalogRevision:order.quote.catalogRevision}),status,revision:order.revision+1,createdAt:order.createdAt,updatedAt:at,history:Object.freeze([...history,Object.freeze({status,at})])});
}
module.exports={createOrder,transitionOrder};
