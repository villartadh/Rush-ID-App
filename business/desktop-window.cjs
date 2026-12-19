'use strict';
const {BrowserWindow,dialog,ipcMain,safeStorage}=require('electron');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {createAdminStore}=require('../src/infrastructure/persistence/admin-store.js');
const {openBusinessStore}=require('./store.cjs');
const {createDesktopService}=require('./desktop-service.cjs');
const {createDesktopBackup}=require('./desktop-backup.cjs');
const {dailyReportCsv}=require('./report-csv.cjs');
const page=path.join(__dirname,'desktop.html'),url=pathToFileURL(page).href;
// One controller per process; no shared photo IPC or credentials.
function createBusinessWindowController({root}){
  let win,store,admin,action;
  function trusted(event){return win&&!win.isDestroyed()&&event.sender===win.webContents&&event.senderFrame===win.webContents.mainFrame&&event.senderFrame.url===url;}
  function handle(name,fn){ipcMain.handle(name,async(event,...args)=>{if(!trusted(event))return {ok:false,code:'UNTRUSTED'};try{return await fn(...args);}catch{return {ok:false,error:'Operation unavailable.'};}});}
  handle('business:sheetCount',async token=>{
    const owner=win, access=admin;
    const authorized=()=>owner===win&&!owner.isDestroyed()&&access===admin&&access.requireAdmin(token).ok;
    if(!authorized())return {ok:false,code:'ADMIN_REQUIRED'};
    const photoUrl=pathToFileURL(path.resolve(__dirname,'../src/index.html')).href;
    const total=await require('./save-sheet.cjs').reviewedCount(owner.getParentWindow(),photoUrl,authorized);
    if(!authorized())return {ok:false,code:'ADMIN_REQUIRED'};
    return total===null?{ok:false,code:'NO_SHEET'}:{ok:true,total};
  });
  handle('business:status',()=>admin.getStatus());
  handle('business:setup',(pin,confirm)=>fs.existsSync(admin.file)?{ok:false,error:'Existing credential cannot be replaced here.'}:admin.setup(pin,confirm));
  handle('business:unlock',pin=>admin.unlock(pin));
  handle('business:lock',token=>admin.lock(token));
  handle('business:action',(...args)=>action(...args));
  handle('business:saveDailyReport',async(token,day)=>{
    const owner=win,access=admin;
    const r=action('report',token,{day});
    if(!r.ok)return r;
    const csv=dailyReportCsv(day,r.value);
    const result=await dialog.showSaveDialog(owner,{title:'Save private daily sales report',defaultPath:'rush-sales-'+day+'.csv',filters:[{name:'CSV report',extensions:['csv']}]});
    if(result.canceled||!result.filePath)return {ok:true,canceled:true};
    if(owner!==win||owner.isDestroyed()||access!==admin||!access.requireAdmin(token).ok)
      return {ok:false,code:'ADMIN_REQUIRED',error:'Unlock and export the report again.'};
    if(!path.isAbsolute(result.filePath)||path.extname(result.filePath).toLowerCase()!=='.csv')
      return {ok:false,error:'Choose a CSV filename.'};
    try{fs.writeFileSync(result.filePath,csv,{encoding:'utf8',flag:'wx',mode:0o600});}
    catch(e){if(e.code==='EEXIST')return {ok:false,error:'File already exists. Choose a new filename.'};throw e;}
    return {ok:true,canceled:false};
  });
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
