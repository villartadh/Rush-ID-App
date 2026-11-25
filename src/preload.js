const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("RushDiagnostics", {
  log: payload => ipcRenderer.invoke("diagnostic-log", payload),
  snapshot: () => ipcRenderer.invoke("diagnostic-snapshot"),
  subscribe: callback => {
    const listener = (_event, record) => callback(record);
    ipcRenderer.on("diagnostic-entry", listener);
    return () => ipcRenderer.removeListener("diagnostic-entry", listener);
  },
  clear: () => ipcRenderer.invoke("clear-current-log"),
  copy: text => ipcRenderer.invoke("copy-text", String(text)),
  save: text => ipcRenderer.invoke("diagnostic-export", String(text)),
  openFolder: () => ipcRenderer.invoke("open-log-folder")
});

function preloadDiagnostic(level, message, meta) {
  ipcRenderer.invoke("diagnostic-log", { level, category: "PRELOAD", message, meta }).catch(() => {});
}

window.addEventListener("error", event => preloadDiagnostic("ERROR", "Preload error", { message: event.message }));
window.addEventListener("unhandledrejection", event => preloadDiagnostic("ERROR", "Preload rejection", { reason: String(event.reason) }));
for (const [method, level] of Object.entries({ log: "INFO", info: "INFO", warn: "WARN", error: "ERROR", debug: "DEBUG" })) {
  const original = console[method].bind(console);
  console[method] = (...args) => {
    preloadDiagnostic(level, "Preload console", { message: args.map(String).join(" ").slice(0, 4000) });
    original(...args);
  };
}
preloadDiagnostic("INFO", "Diagnostic bridge ready");

try {
  function syncCompute(operation, ...args) {
    const response = ipcRenderer.sendSync("renderer-compute-sync", operation, args);
    if (!response || response.ok !== true) {
      throw new Error(response?.error || `Renderer compute operation failed: ${operation}`);
    }
    return response.value;
  }

  // Application-domain implementations (including IDTemplateRegistry) now live in
  // the trusted main process behind RendererComputeService. The preload exposes only
  // narrow IPC wrappers so it no longer requires local application modules directly.
  const calculateLayout = (items, options) => syncCompute("calculateLayout", items, options);
  const normalizePackagePreset = data => syncCompute("normalizePackagePreset", data);
  const planFaceSafeCrop = (...args) => syncCompute("planFaceSafeCrop", ...args);
  const planHeadPositionedCrop = (...args) => syncCompute("planHeadPositionedCrop", ...args);
  const evaluateFramingQuality = (...args) => syncCompute("evaluateFramingQuality", ...args);
  const analyzeFace = (...args) => syncCompute("analyzeFace", ...args);
  const analyzePhotoQuality = (...args) => syncCompute("analyzePhotoQuality", ...args);
  const buildFramingRules = (...args) => syncCompute("buildFramingRules", ...args);
  const buildGuideGeometry = (...args) => syncCompute("buildGuideGeometry", ...args);
  const calculateFramingCrop = (...args) => syncCompute("calculateFramingCrop", ...args);
  const panOffsetDelta = (...args) => syncCompute("panOffsetDelta", ...args);
  const getFramingZoomLimits = (...args) => syncCompute("getFramingZoomLimits", ...args);
  const constrainFramingPan = (...args) => syncCompute("constrainFramingPan", ...args);
  const planAutoFrameTransform = (...args) => syncCompute("planAutoFrameTransform", ...args);
  const ID_TEMPLATES = syncCompute("templates");

  contextBridge.exposeInMainWorld("RushIDAPI", {
    copyText: text => ipcRenderer.invoke("copy-text", String(text || "")),
    getAppVersion: () => ipcRenderer.invoke("app-version"),
    getAppReleaseInfo: () => ipcRenderer.invoke("app-release-info"),
    choosePhoto: () => ipcRenderer.invoke("choose-photo"),
    saveJobHistory: job => ipcRenderer.invoke("history-save", job),
    searchJobHistory: (query, limit) => ipcRenderer.invoke("history-search", query, limit),
    getJobHistory: jobId => ipcRenderer.invoke("history-get", jobId),
    deleteJobHistory: (jobId, adminToken) => ipcRenderer.invoke("history-delete", jobId, adminToken),
    getHistoryInfo: () => ipcRenderer.invoke("history-info"),
    getPrivacySettings: () => ipcRenderer.invoke("privacy-get"),
    getAdminStatus: () => ipcRenderer.invoke("admin-status"),
    setupAdminPin: (pin, confirmPin) => ipcRenderer.invoke("admin-setup", pin, confirmPin),
    unlockAdmin: pin => ipcRenderer.invoke("admin-unlock", pin),
    lockAdmin: token => ipcRenderer.invoke("admin-lock", token),
    changeAdminPin: (token, pin, confirmPin) => ipcRenderer.invoke("admin-change-pin", token, pin, confirmPin),
    savePrivacySettings: (settings, adminToken) => ipcRenderer.invoke("privacy-save", settings, adminToken),
    runRetentionCleanup: (days, adminToken) => ipcRenderer.invoke("history-retention-cleanup", days, adminToken),
    exportJobData: (jobId, adminToken) => ipcRenderer.invoke("history-export", jobId, adminToken),
    createLocalBackup: (rendererState, adminToken) => ipcRenderer.invoke("backup-create", rendererState, adminToken),
    validateLocalBackup: adminToken => ipcRenderer.invoke("backup-validate", adminToken),
    photoVaultAvailable: () => ipcRenderer.invoke("photo-vault-available"),
    savePhotoVault: (jobId, kind, data) => ipcRenderer.invoke("photo-vault-save", jobId, kind, data),
    readPhotoVault: (jobId, kind) => ipcRenderer.invoke("photo-vault-read", jobId, kind),
    deletePhotoVault: (jobId, adminToken) => ipcRenderer.invoke("photo-vault-delete", jobId, adminToken),
    getPhotoVaultInfo: jobId => ipcRenderer.invoke("photo-vault-info", jobId),
    calculateLayout,
    templates: ID_TEMPLATES,
    listIDTemplates: () => syncCompute("listIDTemplates"),
    getIDTemplate: id => syncCompute("getIDTemplate", id),
    normalizePackagePreset,
    planFaceSafeCrop,
    planHeadPositionedCrop,
    evaluateFramingQuality,
    analyzeFace,
    analyzePhotoQuality,
    buildFramingRules,
    buildGuideGeometry,
    calculateFramingCrop,
    panOffsetDelta,
    getFramingZoomLimits,
    constrainFramingPan,
    planAutoFrameTransform,
    log: (level, category, message, meta) => ipcRenderer.invoke("diagnostic-log", { level, category, message, meta }),
    diagnosticInfo: () => ipcRenderer.invoke("diagnostic-info"),
    openLogFolder: () => ipcRenderer.invoke("open-log-folder"),
    saveCurrentLog: () => ipcRenderer.invoke("save-current-log"),
    readCurrentLog: () => ipcRenderer.invoke("read-current-log"),
    clearCurrentLog: () => ipcRenderer.invoke("clear-current-log"),
    detectFace: data => ipcRenderer.invoke("detect-face", data),
    removeBackground: payload => ipcRenderer.invoke("remove-background", payload),
    getPrinters: () => ipcRenderer.invoke("printers-list"),
    listPrinterProfiles: () => ipcRenderer.invoke("printer-profiles-list"),
    getPrinterProfileInfo: () => ipcRenderer.invoke("printer-profile-info"),
    savePrinterProfile: profile => ipcRenderer.invoke("printer-profile-save", profile),
    deletePrinterProfile: id => ipcRenderer.invoke("printer-profile-delete", id),
    printJob: job => ipcRenderer.invoke("print-job", job)
  });

  preloadDiagnostic("INFO", "Application bridge ready; Electron renderer sandbox enabled; renderer compute modules isolated behind trusted IPC", { sandboxed: Boolean(process && process.sandboxed) });
} catch (error) {
  preloadDiagnostic("ERROR", "Application preload initialization failed", { message: error.message, stack: error.stack });
  throw error;
}
