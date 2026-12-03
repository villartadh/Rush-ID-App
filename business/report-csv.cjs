'use strict';
// Explicit business export: fixed columns, exact centavos, no order/customer IDs.
function textCell(value){
  const s=String(value).replace(/[\u0000-\u001f\u007f-\u009f]/g,' ');
  const plain=s.replace(/^[\s\p{Cf}]+/u,'');
  return '"'+(/^[=+\-@]/.test(plain)?"'":'')+s.replaceAll('"','""')+'"';
}
function amount(n){
  if(!Number.isSafeInteger(n))throw new RangeError('Invalid report amount');
  const x=BigInt(n),a=x<0n?-x:x;
  return (x<0n?'-':'')+a/100n+'.'+String(a%100n).padStart(2,'0');
}
function dailyReportCsv(day,r){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||r.currency!=='PHP')throw new Error('Invalid report identity');
  const row=(section,metric,serviceId,name,count,money)=>[day,'PHP',section,metric,serviceId,name,count,money].join(',');
  const integer=n=>{if(!Number.isSafeInteger(n)||n<0)throw new RangeError('Invalid report count');return n;};
  const rows=[
    'business_date,currency,section,metric,service_id,service_name,count,amount',
    row('summary','completed_sales','','',integer(r.completedOrderCount),amount(r.completedSalesCentavos)),
    row('summary','gross_collections','','',integer(r.paymentCount),amount(r.collectionsCentavos)),
    row('summary','refunds','','',integer(r.refundCount),amount(r.refundsCentavos)),
    row('summary','net_collections','','','',amount(r.netCollectionsCentavos)),
    ...['cash','ewallet','bank_transfer'].map(k=>row('net_by_method',k,'','','',amount(r.collectionsByMethod[k]-r.refundsByMethod[k]))),
    ...r.services.map(s=>row('completed_service','sales',textCell(s.serviceId),textCell(s.name),integer(s.quantity),amount(s.salesCentavos)))
  ];
  return '\ufeff'+rows.join('\r\n')+'\r\n';
}
module.exports={dailyReportCsv};
