'use strict';
const {BrowserWindow,ipcMain,safeStorage}=require('electron');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {createAdminStore}=require('../src/infrastructure/persistence/admin-store.js');
const {openBusinessStore}=require('./store.cjs');
const {createDesktopService}=require('./desktop-service.cjs');
const {createDesktopBackup}=require('./desktop-backup.cjs');
const page=path.join(__dirname,'desktop.html'),url=pathToFileURL(page).href;
// One controller per process; no shared photo IPC or credentials.
function createBusinessWindowController({root}){
  let win,store,admin,action;
  function trusted(event){return win&&!win.isDestroyed()&&event.sender===win.webContents&&event.senderFrame===win.webContents.mainFrame&&event.senderFrame.url===url;}
  function handle(name,fn){ipcMain.handle(name,(event,...args)=>{if(!trusted(event))return {ok:false,code:'UNTRUSTED'};try{return fn(...args);}catch{return {ok:false,error:'Operation unavailable.'};}});}
  handle('business:status',()=>admin.getStatus());
  handle('business:setup',(pin,confirm)=>fs.existsSync(admin.file)?{ok:false,error:'Existing credential cannot be replaced here.'}:admin.setup(pin,confirm));
  handle('business:unlock',pin=>admin.unlock(pin));
  handle('business:lock',token=>admin.lock(token));
  handle('business:action',(...args)=>action(...args));
  function closeStore(){if(store){store.close();store=null;}admin=null;action=null;}
  function open(parent){
    if(win&&!win.isDestroyed()){if(win.isMinimized())win.restore();win.show();win.focus();return win;}
    fs.mkdirSync(root,{recursive:true,mode:0o700});
    try{
      admin=createAdminStore({app:{getPath:()=>root},safeStorage,log:()=>{}});
      store=openBusinessStore(path.join(root,'business.sqlite'));
      action=createDesktopService({store,admin,backup:createDesktopBackup({root,store})});
      win=new BrowserWindow({width:1100,height:800,minWidth:760,minHeight:620,...(parent?{parent}:{}),webPreferences:{preload:path.join(__dirname,'desktop-preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
      win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
      win.webContents.on('will-navigate',e=>e.preventDefault());
      win.on('closed',()=>{win=null;closeStore();});
      win.loadFile(page).catch(()=>{if(win&&!win.isDestroyed())win.destroy();});
      return win;
    }catch(e){closeStore();throw e;}
  }
  return {open,close(){if(win&&!win.isDestroyed())win.destroy();else closeStore();}};
}
module.exports={createBusinessWindowController};
