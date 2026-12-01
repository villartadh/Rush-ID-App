'use strict';
const {createQuote}=require('./quote.cjs');

function validateService(service) {
  if (!service || typeof service !== 'object' || typeof service.active !== 'boolean') throw new TypeError('Invalid service');
  const line=createQuote([{...service,quantity:1}]).items[0];
  return Object.freeze({serviceId:line.serviceId,name:line.name,unitPriceCentavos:line.unitPriceCentavos,active:service.active});
}
function createCatalog(services=[],revision=0) {
  if (!Array.isArray(services) || services.length>1000 || !Number.isSafeInteger(revision) || revision<0) throw new RangeError('Invalid catalog');
  const ids=new Set();
  const entries=Array.from(services,s=>{
    const entry=validateService(s);
    if(ids.has(entry.serviceId)) throw new Error('Duplicate service ID');
    ids.add(entry.serviceId); return entry;
  });
  return Object.freeze({revision,services:Object.freeze(entries)});
}
function upsertService(catalog,service,expectedRevision) {
  const current=createCatalog(catalog.services,catalog.revision);
  if(expectedRevision!==current.revision) throw new Error('Stale catalog revision');
  const entry=validateService(service);
  const exists=current.services.some(s=>s.serviceId===entry.serviceId);
  const items=exists?current.services.map(s=>s.serviceId===entry.serviceId?entry:s):[...current.services,entry];
  return createCatalog(items,current.revision+1);
}
function quoteFromCatalog(catalog,selections) {
  const current=createCatalog(catalog.services,catalog.revision);
  if(!Array.isArray(selections)||selections.length===0||selections.length>100) throw new RangeError('Invalid selections');
  const lookup=new Map(current.services.map(s=>[s.serviceId,s]));
  const quote=createQuote(Array.from(selections,selection=>{
    if(!selection || typeof selection!=='object') throw new TypeError('Invalid selection');
    const service=lookup.get(selection.serviceId);
    if(!service||!service.active) throw new Error('Service unavailable');
    return {...service,quantity:selection.quantity};
  }));
  return Object.freeze({...quote,catalogRevision:current.revision});
}
module.exports={createCatalog,upsertService,quoteFromCatalog};
