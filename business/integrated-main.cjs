'use strict';
// Opt-in integration candidate; never opens the accepted production profile by default.
const {app,BrowserWindow,Menu,MenuItem,dialog}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {createBusinessWindowController}=require('./desktop-window.cjs');
// The distribution has its own interpreter. Keep the source launcher unchanged.
if (app.isPackaged && process.platform === 'win32') {
  const warning = require('./standalone-runtime.cjs').checkRuntime(app.getAppPath());
  // Keep the ledger and backup UI reachable even if the photo runtime needs repair.
  if (warning) dialog.showErrorBox('Photo tools need attention', warning);
}
if(!process.env.RUSH_ID_AUTOMATION_USER_DATA){
  const root=path.join(app.getPath('appData'),'Rush-ID-Integration-Pilot');
  fs.mkdirSync(root,{recursive:true,mode:0o700});
  app.setPath('userData',root);
}
require('../src/main.js');
let controller;
const photoUrl=pathToFileURL(path.resolve(__dirname,'../src/index.html')).href;
app.whenReady().then(()=>{
  if(!app.hasSingleInstanceLock())return;
  controller=createBusinessWindowController({root:path.join(app.getPath('userData'),'business-workspace')});
  const menu=Menu.getApplicationMenu()||new Menu();
  const saveSheet = require('./save-sheet.cjs').exportAction(dialog, photoUrl);
  menu.append(new MenuItem({label:'Business',submenu:[{
    id:'rush-save-sheet', label:'Save current 4×6 sheet as PNG…',
    click: (_item, focused) => saveSheet(focused || BrowserWindow.getFocusedWindow())
  },{type:'separator'},{id:'rush-business-workspace',label:'Open Business Workspace (Pilot)',click:()=>{
    const parent=BrowserWindow.getAllWindows().find(w=>!w.isDestroyed()&&w.webContents.getURL()===photoUrl);
    if(!parent)return;
    try{controller.open(parent);}catch{dialog.showErrorBox('Business workspace','The Business workspace could not be opened. Your photo session is unchanged.');}
  }}]}));
  Menu.setApplicationMenu(menu);
});
app.on('before-quit',()=>controller?.close());
