'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('RushBusiness',Object.freeze({
 sheetCount:token=>ipcRenderer.invoke('business:sheetCount',token),
 status:()=>ipcRenderer.invoke('business:status'),
 setup:(pin,confirm)=>ipcRenderer.invoke('business:setup',pin,confirm),
 unlock:pin=>ipcRenderer.invoke('business:unlock',pin),
 lock:token=>ipcRenderer.invoke('business:lock',token),
 saveDailyReport:(token,day)=>ipcRenderer.invoke('business:saveDailyReport',token,day),
 action:(operation,token,payload)=>ipcRenderer.invoke('business:action',operation,token,payload)
}));
