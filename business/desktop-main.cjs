'use strict';
const {app,session}=require('electron');
const path=require('node:path'),fs=require('node:fs');
const {createBusinessWindowController}=require('./desktop-window.cjs');
// Standalone development pilot; never open the existing photo/history database.
let root=path.join(app.getPath('appData'),'Rush-ID-Business-Pilot');
// Hosted tests use a newly created, empty temporary directory only.
const sandboxArg=process.argv.find(a=>a.startsWith('--business-pilot-sandbox='));
if(sandboxArg&&process.env.GITHUB_ACTIONS==='true'){
  const tmp=path.resolve(sandboxArg.slice('--business-pilot-sandbox='.length));
  if(path.dirname(tmp)!==path.resolve(require('node:os').tmpdir())||!path.basename(tmp).startsWith('rush-desktop-gate-')||fs.readdirSync(tmp).length)throw Error('Invalid pilot test sandbox');
  root=tmp;
}
fs.mkdirSync(root,{recursive:true,mode:0o700});
app.setPath('userData',root);
const locked=app.requestSingleInstanceLock();
if(!locked)app.quit();
let controller;
if(locked)app.whenReady().then(()=>{
  session.defaultSession.setPermissionRequestHandler((_w,_p,cb)=>cb(false));
  session.defaultSession.setPermissionCheckHandler(()=>false);
  controller=createBusinessWindowController({root});
  controller.open();
}).catch(()=>app.quit());
app.on('window-all-closed',()=>app.quit());
app.on('before-quit',()=>controller?.close());
