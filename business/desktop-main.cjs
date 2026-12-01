'use strict';
const {app,BrowserWindow,ipcMain,session,safeStorage}=require('electron');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {createAdminStore}=require('../src/infrastructure/persistence/admin-store.js');
const {openBusinessStore}=require('./store.cjs');
const {createDesktopService}=require('./desktop-service.cjs');
const {createDesktopBackup}=require('./desktop-backup.cjs');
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
let win,store;
const page=path.join(__dirname,'desktop.html'),url=pathToFileURL(page).href;
function trusted(event){return win&&!win.isDestroyed()&&event.sender===win.webContents&&event.senderFrame===win.webContents.mainFrame&&event.senderFrame.url===url;}
function handle(name,fn){ipcMain.handle(name,(event,...args)=>{if(!trusted(event))return {ok:false,code:'UNTRUSTED'};try{return fn(...args);}catch{return {ok:false,error:'Operation unavailable.'};}});}
if(locked)app.whenReady().then(()=>{
  const admin=createAdminStore({app,safeStorage,log:()=>{}});
  store=openBusinessStore(path.join(root,'business.sqlite'));
  const action=createDesktopService({store,admin,backup:createDesktopBackup({root,store})});
  handle('business:status',()=>admin.getStatus());
  handle('business:setup',(pin,confirm)=>fs.existsSync(admin.file)?{ok:false,error:'Existing credential cannot be replaced here.'}:admin.setup(pin,confirm));
  handle('business:unlock',pin=>admin.unlock(pin));
  handle('business:lock',token=>admin.lock(token));
  handle('business:action',action);
  session.defaultSession.setPermissionRequestHandler((_w,_p,cb)=>cb(false));
  session.defaultSession.setPermissionCheckHandler(()=>false);
  win=new BrowserWindow({width:1100,height:800,minWidth:760,minHeight:620,webPreferences:{preload:path.join(__dirname,'desktop-preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',e=>e.preventDefault());
  win.loadFile(page);
}).catch(()=>{app.quit();});
app.on('window-all-closed',()=>app.quit());
app.on('before-quit',()=>{if(store){store.close();store=null;}});
