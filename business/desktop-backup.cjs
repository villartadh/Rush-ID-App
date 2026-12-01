'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {verifyBackup,recoverToNewFile}=require('./backup.cjs');
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
function directory(parent,name){
  const dir=path.join(parent,name);
  try{fs.mkdirSync(dir,{mode:0o700});}catch(e){if(e.code!=='EEXIST')throw e;}
  if(!fs.lstatSync(dir).isDirectory())throw Error('Unsafe backup directory');
  return dir;
}
function regular(file){if(!fs.lstatSync(file).isFile())throw Error('Invalid backup file');return file;}
function createDesktopBackup({root,store}){
  const backups=directory(root,'business-backups'),recoveries=directory(root,'business-recoveries');
  function entry(id){
    if(typeof id!=='string'||!ID.test(id))throw Error('Invalid backup identifier');
    const dir=path.join(backups,id);
    if(!fs.lstatSync(dir).isDirectory())throw Error('Invalid backup folder');
    const manifestFile=regular(path.join(dir,'manifest.json'));
    if(fs.statSync(manifestFile).size>16384)throw Error('Invalid manifest');
    const manifest=JSON.parse(fs.readFileSync(manifestFile,'utf8'));
    if(manifest.backupId!==id)throw Error('Backup identity mismatch');
    return {source:regular(path.join(dir,'snapshot.sqlite')),manifest};
  }
  return Object.freeze({
    create(){
      const backupId=crypto.randomUUID(),dir=path.join(backups,backupId);
      fs.mkdirSync(dir,{mode:0o700});
      const manifest={...store.createBackup(path.join(dir,'snapshot.sqlite')),backupId,createdAt:new Date().toISOString()};
      // Manifest last: incomplete backups are never offered for recovery.
      const fd=fs.openSync(path.join(dir,'manifest.json'),'wx',0o600);
      try{fs.writeFileSync(fd,JSON.stringify(manifest));fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
      return {backupId,createdAt:manifest.createdAt,counts:manifest.counts};
    },
    list(){
      const items=[];
      for(const d of fs.readdirSync(backups,{withFileTypes:true})){
        if(!d.isDirectory()||!ID.test(d.name))continue;
        try{const {manifest}=entry(d.name);items.push({backupId:d.name,createdAt:manifest.createdAt});}catch{/* incomplete or invalid entry, never selectable */}
      }
      return items.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
    },
    verify(id){const {source,manifest}=entry(id);const r=verifyBackup(source,manifest);return {backupId:id,counts:r.counts};},
    recover(id){
      const {source,manifest}=entry(id),recoveryId=crypto.randomUUID();
      const r=recoverToNewFile(source,manifest,path.join(recoveries,recoveryId+'.sqlite'));
      return {backupId:id,recoveryId,counts:r.counts};
    }
  });
}
module.exports={createDesktopBackup};
