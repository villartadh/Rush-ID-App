'use strict';
const {DatabaseSync}=require('node:sqlite');
const {createCatalog,upsertService}=require('./catalog.cjs');
const {createOrder,transitionOrder}=require('./order.cjs');
const {paymentReceipt,salesReport}=require('./report.cjs');
const {backupDatabase}=require('./backup.cjs');

function validateId(s){if(typeof s!=='string'||!/^[A-Za-z0-9_-]{1,64}$/.test(s))throw new TypeError('Invalid ID');return s;}
function validateTime(s){if(typeof s!=='string'||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(s)||!Number.isFinite(Date.parse(s))||new Date(s).toISOString()!==s)throw new TypeError('Invalid UTC timestamp');return s;}
function openBusinessStore(filename){
  if(typeof filename!=='string'||!filename)throw new TypeError('Database path required');
  const db=new DatabaseSync(filename);
  const tx=fn=>{db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}};
  try{
    db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA synchronous=FULL;');
    tx(()=>{
      const version=db.prepare('PRAGMA user_version').get().user_version;
      const appId=db.prepare('PRAGMA application_id').get().application_id;
      if(version===0){
        if(appId!==0||db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'").get().n!==0)throw new Error('Not an empty business database');
        db.exec(`CREATE TABLE catalog(id INTEGER PRIMARY KEY CHECK(id=1), snapshot TEXT NOT NULL) STRICT;
        CREATE TABLE orders(id TEXT PRIMARY KEY, snapshot TEXT NOT NULL) STRICT;
        CREATE TABLE payments(id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), amount INTEGER NOT NULL CHECK(amount>0), method TEXT NOT NULL CHECK(method IN ('cash','ewallet','bank_transfer')), at TEXT NOT NULL) STRICT;
        CREATE INDEX payments_order ON payments(order_id);
        PRAGMA application_id=1380533316; PRAGMA user_version=1;`);
        db.prepare('INSERT INTO catalog VALUES(1,?)').run(JSON.stringify(createCatalog()));
      }else if(![1,2].includes(version)||appId!==1380533316)throw new Error('Unsupported business database schema');
      if(version<2)db.exec(`CREATE TABLE refunds(id TEXT PRIMARY KEY, payment_id TEXT NOT NULL REFERENCES payments(id), amount INTEGER NOT NULL CHECK(amount>0), reason TEXT NOT NULL CHECK(reason IN ('cancelled_job','payment_error')), at TEXT NOT NULL) STRICT;
        CREATE INDEX refunds_payment ON refunds(payment_id);
        PRAGMA user_version=2;`);
    });
  }catch(e){db.close();throw e;}
  const readCatalog=()=>JSON.parse(db.prepare('SELECT snapshot FROM catalog WHERE id=1').get().snapshot);
  const readOrder=id=>{validateId(id);const row=db.prepare('SELECT snapshot FROM orders WHERE id=?').get(id);if(!row)throw new Error('Order not found');return JSON.parse(row.snapshot);};
  const paid=id=>db.prepare('SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE order_id=?').get(id).total;
  const refunded=id=>db.prepare('SELECT COALESCE(SUM(r.amount),0) AS total FROM refunds r JOIN payments p ON p.id=r.payment_id WHERE p.order_id=?').get(id).total;
  const summary=id=>{const order=readOrder(id),grossPaidCentavos=paid(id),refundedCentavos=refunded(id),paidCentavos=grossPaidCentavos-refundedCentavos;return {order,grossPaidCentavos,refundedCentavos,paidCentavos,balanceCentavos:order.status==='cancelled'?0:order.quote.totalCentavos-paidCentavos};};
  const worklist=db.prepare(`WITH page AS MATERIALIZED (
      SELECT id,json_extract(snapshot,'$.status') AS status,json_extract(snapshot,'$.createdAt') AS createdAt,
             json_extract(snapshot,'$.quote.totalCentavos') AS totalCentavos
      FROM orders
      WHERE ($status='all' OR json_extract(snapshot,'$.status')=$status)
        AND ($prefix='' OR substr(id,1,length($prefix))=$prefix COLLATE NOCASE)
        AND ($beforeAt IS NULL OR json_extract(snapshot,'$.createdAt')<$beforeAt
          OR (json_extract(snapshot,'$.createdAt')=$beforeAt AND id<$beforeId))
      ORDER BY createdAt DESC,id DESC LIMIT 26
    )
    SELECT page.*,
      COALESCE((SELECT SUM(amount) FROM payments WHERE order_id=page.id),0) AS gross,
      COALESCE((SELECT SUM(r.amount) FROM refunds r JOIN payments p ON p.id=r.payment_id WHERE p.order_id=page.id),0) AS refunded
    FROM page ORDER BY createdAt DESC,id DESC`);
  return Object.freeze({
    getCatalog:()=>readCatalog(),
    saveService:(service,expectedRevision)=>tx(()=>{const next=upsertService(readCatalog(),service,expectedRevision);db.prepare('UPDATE catalog SET snapshot=? WHERE id=1').run(JSON.stringify(next));return next;}),
    createOrder:({orderId,selections,at,expectedCatalogRevision})=>tx(()=>{const catalog=readCatalog();if(catalog.revision!==expectedCatalogRevision)throw new Error('Stale catalog revision');const order=createOrder({orderId,catalog,selections,at});db.prepare('INSERT INTO orders VALUES(?,?)').run(order.orderId,JSON.stringify(order));return order;}),
    getOrder:id=>tx(()=>summary(id)),
    listOrders:({status='all',prefix='',before=null}={})=>{
      if(!['all','pending','in_progress','ready','completed','cancelled'].includes(status))
        throw new TypeError('Invalid status filter');
      if(prefix!=='')validateId(prefix);
      if(before!==null){
        if(!before||typeof before!=='object'||Array.isArray(before))throw new TypeError('Invalid order cursor');
        validateTime(before.createdAt);validateId(before.orderId);
      }
      const rows=worklist.all({$status:status,$prefix:prefix,$beforeAt:before?.createdAt??null,$beforeId:before?.orderId??null});
      const orders=rows.slice(0,25).map(r=>({orderId:r.id,status:r.status,createdAt:r.createdAt,totalCentavos:r.totalCentavos,
        balanceCentavos:r.status==='cancelled'?0:r.totalCentavos-r.gross+r.refunded}));
      const last=orders.at(-1);
      return {orders,next:rows.length>25?{createdAt:last.createdAt,orderId:last.orderId}:null};
    },
    transitionOrder:(id,request)=>tx(()=>{const current=summary(id);if(request.status==='cancelled'){if(current.paidCentavos!==0)throw new Error('Paid order requires refund workflow');const latest=db.prepare('SELECT MAX(r.at) AS at FROM refunds r JOIN payments p ON p.id=r.payment_id WHERE p.order_id=?').get(id).at;if(latest&&request.at<latest)throw new Error('Cancellation precedes refund');}if(request.status==='completed'){if(current.balanceCentavos!==0)throw new Error('Outstanding balance');const latest=db.prepare('SELECT MAX(at) AS at FROM payments WHERE order_id=?').get(id).at;if(latest&&request.at<latest)throw new Error('Completion precedes payment');}if(current.refundedCentavos>0&&request.status==='ready')throw new Error('Refunded order must be cancelled');const next=transitionOrder(current.order,request);db.prepare('UPDATE orders SET snapshot=? WHERE id=?').run(JSON.stringify(next),id);return next;}),
    recordPayment:({paymentId,orderId,amountCentavos,method,at})=>tx(()=>{
      validateId(paymentId);validateId(orderId);validateTime(at);
      if(!Number.isSafeInteger(amountCentavos)||amountCentavos<=0||!['cash','ewallet','bank_transfer'].includes(method))throw new TypeError('Invalid payment');
      const existing=db.prepare('SELECT * FROM payments WHERE id=?').get(paymentId);
      if(existing){if(existing.order_id!==orderId||existing.amount!==amountCentavos||existing.method!==method||existing.at!==at)throw new Error('Payment identity conflict');return {duplicate:true,...summary(orderId)};}
      const current=summary(orderId);
      if(['cancelled','completed'].includes(current.order.status)||at<current.order.createdAt)throw new Error('Closed order or invalid payment time');
      if(current.refundedCentavos>0)throw new Error('Refunded order cannot accept additional payments');
      if(amountCentavos>current.balanceCentavos)throw new Error('Payment exceeds balance');
      db.prepare('INSERT INTO payments VALUES(?,?,?,?,?)').run(paymentId,orderId,amountCentavos,method,at);
      return {duplicate:false,...summary(orderId)};
    }),
    recordRefund:({refundId,paymentId,amountCentavos,reason,at,expectedOrderId})=>tx(()=>{
      validateId(refundId);validateId(paymentId);validateTime(at);
      if(!Number.isSafeInteger(amountCentavos)||amountCentavos<=0||!['cancelled_job','payment_error'].includes(reason))throw new TypeError('Invalid refund');
      const payment=db.prepare('SELECT * FROM payments WHERE id=?').get(paymentId);
      if(!payment)throw new Error('Payment not found');
      if(expectedOrderId!==undefined&&payment.order_id!==validateId(expectedOrderId))throw new Error('Payment belongs to another order');
      const existing=db.prepare('SELECT * FROM refunds WHERE id=?').get(refundId);
      if(existing){if(existing.payment_id!==paymentId||existing.amount!==amountCentavos||existing.reason!==reason||existing.at!==at)throw new Error('Refund identity conflict');return {duplicate:true,...summary(payment.order_id)};}
      const current=summary(payment.order_id);
      if(!['pending','in_progress'].includes(current.order.status))throw new Error('Refund requires cancellable order');
      const latest=db.prepare('SELECT COALESCE(SUM(amount),0) AS total, MAX(at) AS at FROM refunds WHERE payment_id=?').get(paymentId);
      if(at<payment.at||at<current.order.updatedAt||(latest.at&&at<latest.at))throw new Error('Invalid refund time');
      if(amountCentavos>payment.amount-latest.total)throw new Error('Refund exceeds original payment');
      db.prepare('INSERT INTO refunds VALUES(?,?,?,?,?)').run(refundId,paymentId,amountCentavos,reason,at);
      return {duplicate:false,...summary(payment.order_id)};
    }),
    listRefunds:id=>{readOrder(id);return db.prepare('SELECT r.id AS refundId,r.payment_id AS paymentId,p.order_id AS orderId,r.amount AS amountCentavos,p.method,r.reason,r.at FROM refunds r JOIN payments p ON p.id=r.payment_id WHERE p.order_id=? ORDER BY r.at,r.id').all(id).map(row=>({...row}));},
    listPayments:id=>{readOrder(id);return db.prepare('SELECT id AS paymentId,order_id AS orderId,amount AS amountCentavos,method,at FROM payments WHERE order_id=? ORDER BY at,id').all(id).map(row=>({...row}));},
    getPaymentReceipt:paymentId=>tx(()=>{
      validateId(paymentId);
      const row=db.prepare('SELECT id AS paymentId,order_id AS orderId,amount AS amountCentavos,method,at FROM payments WHERE id=?').get(paymentId);
      if(!row)throw new Error('Payment not found');
      return paymentReceipt(readOrder(row.orderId),row);
    }),
    getSalesReport:({from,to})=>tx(()=>{
      validateTime(from);validateTime(to);if(from>=to)throw new RangeError('Invalid report interval');
      const payments=db.prepare('SELECT id AS paymentId,order_id AS orderId,amount AS amountCentavos,method,at FROM payments WHERE at>=? AND at<? ORDER BY at,id').all(from,to);
      const refunds=db.prepare('SELECT r.amount AS amountCentavos,p.method FROM refunds r JOIN payments p ON p.id=r.payment_id WHERE r.at>=? AND r.at<? ORDER BY r.at,r.id').all(from,to);
      const orders=db.prepare("SELECT snapshot FROM orders WHERE json_extract(snapshot,'$.status')='completed' AND json_extract(snapshot,'$.updatedAt')>=? AND json_extract(snapshot,'$.updatedAt')<? ORDER BY id").all(from,to).map(r=>JSON.parse(r.snapshot));
      return salesReport({from,to,payments,refunds,orders});
    }),
    createBackup:destination=>backupDatabase(db,destination),
    close:()=>db.close()
  });
}
module.exports={openBusinessStore};
