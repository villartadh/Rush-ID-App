'use strict';
const $=id=>document.getElementById(id),api=window.RushBusiness;
let token=null,revision=0,current=null,configured=false,busy=false,expiry=0,worklistNext=null,worklistGeneration=0;
const status=message=>{$('status').textContent=message;};
function cents(value){if(!/^\d{1,10}(\.\d{1,2})?$/.test(value))throw Error('Enter a valid peso amount.');const [a,b='']=value.split('.');return Number(a)*100+Number(b.padEnd(2,'0'));}
const peso=n=>new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP'}).format(n/100);
function clearLedger(){current=null;$('ledgerOrder').textContent='';$('ledger').replaceChildren();$('recordedPayment').replaceChildren();$('receiptView').textContent='';$('refundConfirm').checked=false;$('cancelConfirm').checked=false;$('refundId').value='';$('refundAmount').value='';}
function hide(){$('quantity').value='1';clearLedger();clearWorklist();$('worklistPrefix').value='';$('worklistStatus').value='all';$('backupSelect').replaceChildren();$('backupView').textContent='';$('recoveryConfirm').checked=false;$('reportView').textContent='';$('reportServices').replaceChildren();token=null;expiry=0;current=null;revision=0;$('workspace').hidden=true;$('lock').hidden=true;$('auth').hidden=false;$('catalog').replaceChildren();$('service').replaceChildren();$('orderSummary').textContent='';for(const id of ['serviceId','serviceName','price','orderId','paymentId','amount'])$(id).value='';}
async function call(op,p={}){const r=await api.action(op,token,p);if(!r.ok){if(r.code==='ADMIN_REQUIRED')hide();throw Error(r.error||'Request rejected.');}if(!token||Date.now()>=expiry){hide();throw Error('Administrator session expired.');}return r.value;}
async function catalog(){const c=await call('catalog');revision=c.revision;$('catalog').replaceChildren();$('service').replaceChildren();for(const s of c.services){const li=document.createElement('li');li.textContent=s.name+' — '+peso(s.unitPriceCentavos)+(s.active?'':' (inactive)');$('catalog').append(li);if(s.active){const o=document.createElement('option');o.value=s.serviceId;o.textContent=s.name;$('service').append(o);}}}
async function loadOrder(){
  const orderId=$('orderId').value, selected=$('recordedPayment').value;
  clearLedger();$('orderSummary').textContent='';
  const order=await call('order',{orderId}),ledger=await call('ledger',{orderId});
  if($('orderId').value!==orderId)return;
  current=order;
  $('orderSummary').textContent=current.order.status+' · Total '+peso(current.order.quote.totalCentavos)+' · Balance '+peso(current.balanceCentavos);
  $('ledgerOrder').textContent='Order '+orderId;
  for(const p of ledger.payments){const li=document.createElement('li');li.textContent=p.paymentId+' · '+peso(p.amountCentavos)+' · '+p.method;$('ledger').append(li);const o=document.createElement('option');o.value=p.paymentId;o.textContent=p.paymentId+' — '+peso(p.amountCentavos);$('recordedPayment').append(o);}
  for(const r of ledger.refunds){const li=document.createElement('li');li.textContent='Refund '+r.refundId+' · '+peso(r.amountCentavos)+' · payment '+r.paymentId;$('ledger').append(li);}
  if(ledger.payments.some(p=>p.paymentId===selected))$('recordedPayment').value=selected;
}
const orderLabels={pending:'Pending',in_progress:'In progress',ready:'Ready',completed:'Completed',cancelled:'Cancelled'};
function clearWorklist(message=''){
  worklistGeneration++;worklistNext=null;$('worklistNext').disabled=true;$('worklistRows').replaceChildren();$('worklistInfo').textContent=message;
}
async function loadWorklist(before=null){
  clearWorklist('Loading orders…');
  const stamp=worklistGeneration,prefix=$('worklistPrefix').value.trim(),filter=$('worklistStatus').value;
  try{
    const page=await call('orders',{prefix,status:filter,before});
    if(stamp!==worklistGeneration)return;
    for(const o of page.orders){
      const li=document.createElement('li'),description=document.createElement('span'),open=document.createElement('button');
      description.textContent=o.orderId+' · '+orderLabels[o.status]+' · Total '+peso(o.totalCentavos)+' · Balance '+peso(o.balanceCentavos);
      open.textContent='Open';open.setAttribute('aria-label','Open order '+o.orderId);
      open.onclick=()=>run(async()=>{
        if(stamp!==worklistGeneration)return;
        $('orderId').value=o.orderId;await loadOrder();$('orderId').focus();status('Order loaded.');
      });
      li.append(description,open);$('worklistRows').append(li);
    }
    worklistNext=page.next;$('worklistNext').disabled=!page.next;
    $('worklistInfo').textContent=page.orders.length?page.orders.length+' '+(before?'older':'most recent')+' orders shown.':'No matching orders.';
  }catch(e){if(stamp===worklistGeneration){clearWorklist(e.message);}}
}
$('worklistSearch').onclick=()=>run(()=>loadWorklist());
$('worklistNext').onclick=()=>run(()=>worklistNext?loadWorklist(worklistNext):undefined);
for(const id of ['worklistPrefix','worklistStatus'])$(id).addEventListener('input',()=>clearWorklist('Filters changed. Select Search or refresh.'));
$('worklistPrefix').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run(()=>loadWorklist());}});
function selectedOrder(){if(!current||current.order.orderId!==$('orderId').value)throw Error('Find the order first.');return current.order.orderId;}
$('orderId').addEventListener('input',()=>{clearLedger();$('orderSummary').textContent='';});
$('recordedPayment').addEventListener('change',()=>{$('receiptView').textContent='';$('refundConfirm').checked=false;});
$('receipt').onclick=()=>run(async()=>{const r=await call('receipt',{orderId:selectedOrder(),paymentId:$('recordedPayment').value});$('receiptView').textContent=['INTERNAL PAYMENT ACKNOWLEDGMENT — NOT A TAX INVOICE','Payment '+r.receiptId,'Order '+r.orderId,'Received '+peso(r.receivedCentavos)+' · '+r.method,r.receivedAt,...r.items.map(i=>i.name+' × '+i.quantity+' — '+peso(i.subtotalCentavos)),'Order total '+peso(r.orderTotalCentavos)].join('\n');status('Acknowledgment displayed.');});
$('refund').onclick=()=>run(async()=>{if(!$('refundConfirm').checked)throw Error('Confirm the money has already been returned.');const orderId=selectedOrder();await call('refund',{orderId,paymentId:$('recordedPayment').value,refundId:$('refundId').value,amountCentavos:cents($('refundAmount').value),reason:$('refundReason').value,at:new Date().toISOString()});await loadOrder();await loadWorklist();status('Refund recorded locally.');});
$('cancel').onclick=()=>run(async()=>{if(!$('cancelConfirm').checked)throw Error('Confirm order cancellation.');const orderId=selectedOrder();await call('transition',{orderId,request:{status:'cancelled',at:new Date().toISOString(),expectedRevision:current.order.revision}});await loadOrder();await loadWorklist();status('Order cancelled.');});
$('reportDay').value=new Date(Date.now()+8*3600000).toISOString().slice(0,10);
$('report').onclick=()=>run(async()=>{$('reportView').textContent='';$('reportServices').replaceChildren();const r=await call('report',{day:$('reportDay').value});$('reportView').textContent=['Completed sales: '+peso(r.completedSalesCentavos)+' ('+r.completedOrderCount+' orders)','Gross collections: '+peso(r.collectionsCentavos),'Refunds: '+peso(r.refundsCentavos),'Net collections: '+peso(r.netCollectionsCentavos),...Object.keys(r.collectionsByMethod).map(k=>k+': '+peso(r.collectionsByMethod[k]-r.refundsByMethod[k]))].join('\n');for(const s of r.services){const li=document.createElement('li');li.textContent=s.name+' × '+s.quantity+' — '+peso(s.salesCentavos);$('reportServices').append(li);}status('Daily report displayed.');});
$('reportExport').onclick=()=>run(async()=>{
  const r=await api.saveDailyReport(token,$('reportDay').value);
  if(!r.ok){if(r.code==='ADMIN_REQUIRED')hide();throw Error(r.error||'Report could not be saved.');}
  status(r.canceled?'No report saved.':'Private daily CSV saved.');
});
async function run(fn){if(busy)return;busy=true;try{await fn();}catch(e){status(e.message);}finally{busy=false;}}
$('unlock').onclick=()=>run(async()=>{const pin=$('pin').value,confirm=$('confirm').value;$('pin').value='';$('confirm').value='';if(!configured){const r=await api.setup(pin,confirm);if(!r.ok)throw Error(r.error);configured=true;$('confirmLabel').hidden=true;$('unlock').textContent='Unlock';status('PIN configured. Enter it to unlock.');return;}const r=await api.unlock(pin);if(!r.ok)throw Error(r.error);token=r.token;expiry=r.expiresAt;$('auth').hidden=true;$('workspace').hidden=false;$('lock').hidden=false;await catalog();await refreshBackups();await loadWorklist();status('Business workspace unlocked.');});
$('lock').onclick=()=>run(async()=>{await api.lock(token);hide();status('Workspace locked.');});
$('saveService').onclick=()=>run(async()=>{await call('saveService',{service:{serviceId:$('serviceId').value,name:$('serviceName').value,unitPriceCentavos:cents($('price').value),active:$('active').checked},expectedRevision:revision});await catalog();status('Service saved.');});
$('useSheets').onclick=()=>run(async()=>{
  if(!token||current)throw Error('Start a new order before importing sheets.');
  const session=token, field=$('quantity'), before=field.value, id=$('orderId').value;
  const r=await api.sheetCount(session);
  if(session!==token)return;
  if(r.code==='ADMIN_REQUIRED'||Date.now()>=expiry){hide();throw Error('Unlock the workspace again.');}
  if(!r.ok)throw Error('Review a ready sheet in Step 4 of the photo window first.');
  if(field.value!==before||id!==$('orderId').value||current)throw Error('Draft changed. Import again.');
  field.value=String(r.total);
  status('Imported '+r.total+' sheet(s). Check the per-sheet service and quantity before creating the order.');
});
$('createOrder').onclick=()=>run(async()=>{await call('createOrder',{orderId:$('orderId').value,selections:[{serviceId:$('service').value,quantity:Number($('quantity').value)}],at:new Date().toISOString(),expectedCatalogRevision:revision});await loadOrder();await loadWorklist();status('Order created.');});
$('findOrder').onclick=()=>run(loadOrder);
$('payment').onclick=()=>run(async()=>{await call('payment',{paymentId:$('paymentId').value,orderId:$('orderId').value,amountCentavos:cents($('amount').value),method:$('method').value,at:new Date().toISOString()});await loadOrder();await loadWorklist();status('Payment recorded locally.');});
for(const [id,state] of [['start','in_progress'],['ready','ready'],['complete','completed']])$(id).onclick=()=>run(async()=>{await loadOrder();await call('transition',{orderId:selectedOrder(),request:{status:state,at:new Date().toISOString(),expectedRevision:current.order.revision}});await loadOrder();await loadWorklist();status('Order updated.');});
run(async()=>{const r=await api.status();configured=r.configured;if(!r.encryptionAvailable){status('OS encryption unavailable. Administrator access disabled.');return;}$('confirmLabel').hidden=configured;$('unlock').textContent=configured?'Unlock':'Set PIN';$('unlock').disabled=false;status('Administrator access required.');});

setInterval(()=>{if(token&&Date.now()>=expiry){hide();status('Administrator session expired.');}},1000);

async function refreshBackups(){
  const list=await call('backupList'),previous=$('backupSelect').value;
  $('backupSelect').replaceChildren();for(const b of list){const o=document.createElement('option');o.value=b.backupId;o.textContent=b.createdAt+' · '+b.backupId;$('backupSelect').append(o);}
  if(list.some(b=>b.backupId===previous))$('backupSelect').value=previous;
  $('recoveryConfirm').checked=false;
}
const backupCounts=r=>'Orders: '+r.counts.orders+' · Payments: '+r.counts.payments+' · Refunds: '+r.counts.refunds;
$('backupSelect').addEventListener('change',()=>{$('backupView').textContent='';$('recoveryConfirm').checked=false;});
$('backupRefresh').onclick=()=>run(async()=>{await refreshBackups();$('backupView').textContent='';status('Backup list refreshed.');});
$('backupCreate').onclick=()=>run(async()=>{const r=await call('backupCreate');await refreshBackups();$('backupSelect').value=r.backupId;$('backupView').textContent='Verified backup created. '+backupCounts(r);status('Backup created.');});
$('backupVerify').onclick=()=>run(async()=>{$('backupView').textContent='';const r=await call('backupVerify',{backupId:$('backupSelect').value});$('backupView').textContent='Backup verified. '+backupCounts(r);status('Backup verified.');});
$('backupRecover').onclick=()=>run(async()=>{if(!$('recoveryConfirm').checked)throw Error('Confirm separate recovery copy.');$('backupView').textContent='';$('recoveryConfirm').checked=false;const r=await call('backupRecover',{backupId:$('backupSelect').value,confirm:true});$('backupView').textContent='Verified recovery copy: '+r.recoveryId+'.sqlite. '+backupCounts(r)+' · Live database unchanged.';status('Recovery copy created.');});
