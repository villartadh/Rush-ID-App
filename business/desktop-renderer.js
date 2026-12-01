'use strict';
const $=id=>document.getElementById(id),api=window.RushBusiness;
let token=null,revision=0,current=null,configured=false,busy=false,expiry=0;
const status=message=>{$('status').textContent=message;};
function cents(value){if(!/^\d{1,10}(\.\d{1,2})?$/.test(value))throw Error('Enter a valid peso amount.');const [a,b='']=value.split('.');return Number(a)*100+Number(b.padEnd(2,'0'));}
const peso=n=>new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP'}).format(n/100);
function hide(){token=null;expiry=0;current=null;revision=0;$('workspace').hidden=true;$('lock').hidden=true;$('auth').hidden=false;$('catalog').replaceChildren();$('service').replaceChildren();$('orderSummary').textContent='';for(const id of ['serviceId','serviceName','price','orderId','paymentId','amount'])$(id).value='';}
async function call(op,p={}){const r=await api.action(op,token,p);if(!r.ok){if(r.code==='ADMIN_REQUIRED')hide();throw Error(r.error||'Request rejected.');}return r.value;}
async function catalog(){const c=await call('catalog');revision=c.revision;$('catalog').replaceChildren();$('service').replaceChildren();for(const s of c.services){const li=document.createElement('li');li.textContent=s.name+' — '+peso(s.unitPriceCentavos)+(s.active?'':' (inactive)');$('catalog').append(li);if(s.active){const o=document.createElement('option');o.value=s.serviceId;o.textContent=s.name;$('service').append(o);}}}
async function loadOrder(){current=await call('order',{orderId:$('orderId').value});$('orderSummary').textContent=current.order.status+' · Total '+peso(current.order.quote.totalCentavos)+' · Balance '+peso(current.balanceCentavos);}
async function run(fn){if(busy)return;busy=true;try{await fn();}catch(e){status(e.message);}finally{busy=false;}}
$('unlock').onclick=()=>run(async()=>{const pin=$('pin').value,confirm=$('confirm').value;$('pin').value='';$('confirm').value='';if(!configured){const r=await api.setup(pin,confirm);if(!r.ok)throw Error(r.error);configured=true;$('confirmLabel').hidden=true;$('unlock').textContent='Unlock';status('PIN configured. Enter it to unlock.');return;}const r=await api.unlock(pin);if(!r.ok)throw Error(r.error);token=r.token;expiry=r.expiresAt;$('auth').hidden=true;$('workspace').hidden=false;$('lock').hidden=false;await catalog();status('Business workspace unlocked.');});
$('lock').onclick=()=>run(async()=>{await api.lock(token);hide();status('Workspace locked.');});
$('saveService').onclick=()=>run(async()=>{await call('saveService',{service:{serviceId:$('serviceId').value,name:$('serviceName').value,unitPriceCentavos:cents($('price').value),active:$('active').checked},expectedRevision:revision});await catalog();status('Service saved.');});
$('createOrder').onclick=()=>run(async()=>{await call('createOrder',{orderId:$('orderId').value,selections:[{serviceId:$('service').value,quantity:Number($('quantity').value)}],at:new Date().toISOString(),expectedCatalogRevision:revision});await loadOrder();status('Order created.');});
$('findOrder').onclick=()=>run(loadOrder);
$('payment').onclick=()=>run(async()=>{await call('payment',{paymentId:$('paymentId').value,orderId:$('orderId').value,amountCentavos:cents($('amount').value),method:$('method').value,at:new Date().toISOString()});await loadOrder();status('Payment recorded locally.');});
for(const [id,state] of [['start','in_progress'],['ready','ready'],['complete','completed']])$(id).onclick=()=>run(async()=>{await loadOrder();await call('transition',{orderId:current.order.orderId,request:{status:state,at:new Date().toISOString(),expectedRevision:current.order.revision}});await loadOrder();status('Order updated.');});
run(async()=>{const r=await api.status();configured=r.configured;if(!r.encryptionAvailable){status('OS encryption unavailable. Administrator access disabled.');return;}$('confirmLabel').hidden=configured;$('unlock').textContent=configured?'Unlock':'Set PIN';$('unlock').disabled=false;status('Administrator access required.');});

setInterval(()=>{if(token&&Date.now()>=expiry){hide();status('Administrator session expired.');}},1000);
