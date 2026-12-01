'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {openBusinessStore}=require('./store.cjs');
const {recoverToNewFile,verifyBackup}=require('./backup.cjs');
const at='2026-12-01T00:00:00.000Z',later='2026-12-02T00:00:00.000Z';
function setup(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rush-backup-test-')),file=path.join(dir,'live.sqlite'),backup=path.join(dir,'backup.sqlite'),restore=path.join(dir,'restored.sqlite');
 const s=openBusinessStore(file);t.after(()=>{s.close();fs.rmSync(dir,{recursive:true,force:true});});
 s.saveService({serviceId:'id',name:'ID package',unitPriceCentavos:10000,active:true},0);
 s.createOrder({orderId:'o1',selections:[{serviceId:'id',quantity:1}],at,expectedCatalogRevision:1});
 s.recordPayment({paymentId:'p1',orderId:'o1',amountCentavos:5000,method:'cash',at});
 s.recordRefund({refundId:'r1',paymentId:'p1',amountCentavos:2000,reason:'cancelled_job',at:later});
 return {s,file,backup,restore,dir};
}
test('live backup and isolated recovery preserve ledger and historical receipt',t=>{
 const x=setup(t),before=x.s.getOrder('o1'),receipt=x.s.getPaymentReceipt('p1');
 const manifest=x.s.createBackup(x.backup);assert.deepEqual(manifest.counts,{catalog:1,orders:1,payments:1,refunds:1});
 assert.deepEqual(verifyBackup(x.backup,manifest),manifest);
 x.s.recordRefund({refundId:'r2',paymentId:'p1',amountCentavos:3000,reason:'cancelled_job',at:later});
 assert.deepEqual(recoverToNewFile(x.backup,manifest,x.restore),manifest);
 const recovered=openBusinessStore(x.restore);try{assert.deepEqual(recovered.getOrder('o1'),before);assert.deepEqual(recovered.getPaymentReceipt('p1'),receipt);assert.equal(recovered.listRefunds('o1').length,1);}finally{recovered.close();}
 assert.equal(x.s.listRefunds('o1').length,2);
});
test('no overwrite of existing backup, live database or recovery destination',t=>{
 const x=setup(t),manifest=x.s.createBackup(x.backup),original=fs.readFileSync(x.backup);
 assert.throws(()=>x.s.createBackup(x.backup));assert.throws(()=>x.s.createBackup(x.file));
 assert.throws(()=>recoverToNewFile(x.backup,manifest,x.file));assert.throws(()=>recoverToNewFile(x.backup,manifest,x.backup));
 assert.deepEqual(fs.readFileSync(x.backup),original);assert.equal(x.s.getOrder('o1').paidCentavos,3000);
});
test('tampered manifest and corrupt database never publish recovery',t=>{
 const x=setup(t),manifest=x.s.createBackup(x.backup);
 assert.throws(()=>recoverToNewFile(x.backup,{...manifest,sha256:'0'.repeat(64)},x.restore),/manifest/);
 assert.throws(()=>recoverToNewFile(x.backup,{...manifest,counts:{...manifest.counts,payments:999}},x.restore),/manifest/);
 fs.truncateSync(x.backup,100);
 assert.throws(()=>recoverToNewFile(x.backup,manifest,x.restore));assert.equal(fs.existsSync(x.restore),false);
 assert.equal(fs.readdirSync(x.dir).some(n=>n.startsWith('.rush-backup-')),false);
});
test('foreign database rejected even with valid SQLite structure',t=>{
 const x=setup(t),db=new DatabaseSync(x.backup);db.exec('CREATE TABLE other(id INTEGER)');db.close();
 assert.throws(()=>recoverToNewFile(x.backup,{},x.restore),/schema/);assert.equal(fs.existsSync(x.restore),false);
});
test('backup contains committed WAL writes from a separate connection',t=>{
 const x=setup(t),other=new DatabaseSync(x.file);
 try{other.exec('PRAGMA journal_mode=WAL');other.prepare('UPDATE catalog SET snapshot=? WHERE id=1').run(JSON.stringify({revision:42,services:[]}));
 const manifest=x.s.createBackup(x.backup);recoverToNewFile(x.backup,manifest,x.restore);
 const recovered=openBusinessStore(x.restore);try{assert.equal(recovered.getCatalog().revision,42);}finally{recovered.close();}
 }finally{other.close();}
});
test('refuse stale SQLite sidecars at recovery destination',t=>{
 const x=setup(t),manifest=x.s.createBackup(x.backup);
 fs.writeFileSync(x.restore+'-wal','stale');
 assert.throws(()=>recoverToNewFile(x.backup,manifest,x.restore),/sidecar/);
 assert.equal(fs.existsSync(x.restore),false);assert.equal(fs.readFileSync(x.restore+'-wal','utf8'),'stale');
});
