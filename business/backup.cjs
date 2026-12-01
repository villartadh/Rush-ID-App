'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const APP_ID=1380533316;
function digest(file){
  const hash=crypto.createHash('sha256'),buffer=Buffer.alloc(1024*1024),fd=fs.openSync(file,'r');
  try{let n;while((n=fs.readSync(fd,buffer,0,buffer.length,null))>0)hash.update(buffer.subarray(0,n));return hash.digest('hex');}
  finally{fs.closeSync(fd);}
}
function inspect(file){
  const db=new DatabaseSync(file,{readOnly:true});
  try{
    const version=db.prepare('PRAGMA user_version').get().user_version;
    if(db.prepare('PRAGMA application_id').get().application_id!==APP_ID||version!==2)throw new Error('Unsupported business backup schema');
    if(db.prepare('PRAGMA integrity_check').all().some(row=>row.integrity_check!=='ok')||db.prepare('PRAGMA foreign_key_check').all().length)throw new Error('Business backup integrity check failed');
    const counts={};
    for(const table of ['catalog','orders','payments','refunds'])counts[table]=db.prepare('SELECT COUNT(*) AS n FROM '+table).get().n;
    if(counts.catalog!==1)throw new Error('Invalid business catalog');
    return {schemaVersion:version,counts};
  }finally{db.close();}
}
function describe(file){
  const before=digest(file),details=inspect(file),after=digest(file);
  if(before!==after)throw new Error('Backup changed during verification');
  return {format:'rush-business-sqlite-v2',sha256:after,bytes:fs.statSync(file).size,...details};
}
function checkManifest(actual,expected){
  if(!expected||expected.format!==actual.format||expected.schemaVersion!==actual.schemaVersion||expected.sha256!==actual.sha256||expected.bytes!==actual.bytes||!expected.counts||Object.keys(actual.counts).some(k=>expected.counts[k]!==actual.counts[k]))throw new Error('Backup manifest mismatch');
}
function publishNewFile(destination,build){
  if(typeof destination!=='string'||!destination||destination===':memory:')throw new TypeError('File destination required');
  const target=path.resolve(destination),dir=fs.mkdtempSync(path.join(path.dirname(target),'.rush-backup-')),temp=path.join(dir,'snapshot.sqlite');
  try{
    for(const suffix of ['','-wal','-shm','-journal']){
      try{fs.lstatSync(target+suffix);throw new Error('Backup destination or SQLite sidecar already exists');}
      catch(e){if(e.code!=='ENOENT')throw e;}
    }
    const result=build(temp);
    fs.chmodSync(temp,0o600);
    const fd=fs.openSync(temp,'r+');try{fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
    // A hard link publishes atomically without replacing an existing destination.
    fs.linkSync(temp,target);
    return result;
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
function backupDatabase(db,destination){
  return publishNewFile(destination,temp=>{
    db.prepare('VACUUM INTO ?').run(temp);
    return describe(temp);
  });
}
function recoverToNewFile(source,manifest,destination){
  if(typeof source!=='string'||!source)throw new TypeError('Backup source required');
  return publishNewFile(destination,temp=>{
    // Verify the exact bytes that will be published, not a separately checked source.
    fs.copyFileSync(source,temp,fs.constants.COPYFILE_EXCL);
    const actual=describe(temp);checkManifest(actual,manifest);return actual;
  });
}
function verifyBackup(source,manifest){
  const actual=describe(source);checkManifest(actual,manifest);return actual;
}
module.exports={backupDatabase,recoverToNewFile,verifyBackup};
