const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ldc', {
  getStatus: () => ipcRenderer.invoke('ldc:get-status'),
  verifyBaseline: () => ipcRenderer.invoke('ldc:verify-baseline'),
  runGate: (options) => ipcRenderer.invoke('ldc:run-gate', options || {}),
  runAiPhotoUat: () => ipcRenderer.invoke('ldc:run-ai-uat'),
  cancelGate: () => ipcRenderer.invoke('ldc:cancel-gate'),
  createSupportArchive: (sessionDir) => ipcRenderer.invoke('ldc:create-support-archive', sessionDir),
  reviewVisuals: (sessionDir) => ipcRenderer.invoke('ldc:review-visuals', sessionDir),
  recordInteraction: (payload) => ipcRenderer.invoke('ldc:record-interaction', payload || {}),
  openPath: (targetPath) => ipcRenderer.invoke('ldc:open-path', targetPath),
  launchApp: () => ipcRenderer.invoke('ldc:launch-app'),
  getDisplayScaling: () => ipcRenderer.invoke('ldc:get-display-scaling'),
  runDisplayScaling: (options) => ipcRenderer.invoke('ldc:run-display-scaling', options || {}),
  cancelDisplayScaling: () => ipcRenderer.invoke('ldc:cancel-display-scaling'),
  restoreDisplayScaling: () => ipcRenderer.invoke('ldc:restore-display-scaling'),
  onGateEvent: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('ldc:gate-event', handler);
    return () => ipcRenderer.removeListener('ldc:gate-event', handler);
  },
  onGateRunning: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('ldc:gate-running', handler);
    return () => ipcRenderer.removeListener('ldc:gate-running', handler);
  },
  onDisplayScaleEvent: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('ldc:display-scale-event', handler);
    return () => ipcRenderer.removeListener('ldc:display-scale-event', handler);
  },
  onDisplayScaleRunning: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('ldc:display-scale-running', handler);
    return () => ipcRenderer.removeListener('ldc:display-scale-running', handler);
  },
  onAutoLaunchResult: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('ldc:auto-launch-result', handler);
    return () => ipcRenderer.removeListener('ldc:auto-launch-result', handler);
  }
});
