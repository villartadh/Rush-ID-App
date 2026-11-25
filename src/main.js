const { app, BrowserWindow, ipcMain, clipboard, session } = require("electron");
const path = require("path");
const fs = require("fs");
const { shell, dialog } = require("electron");
const { detectFaceFromBuffer } = require("../tools/detect-face.js");
const { removeBackgroundFromBuffer } = require("../tools/background-remove.js");
const { createHistoryStore } = require("./infrastructure/persistence/job-history-store.js");
const { createPhotoVaultStore } = require("./infrastructure/persistence/photo-vault-store.js");
const { createPrivacyStore } = require("./infrastructure/persistence/privacy-store.js");
const { createAdminStore } = require("./infrastructure/persistence/admin-store.js");
const { RushIdApplication } = require("./application/RushIdApplication.js");
const { RendererComputeService } = require("./services/RendererComputeService.js");
const { TARGET_PRINTER, isTargetPrinter } = require("./printing/printer-target.js");

const RELEASE_TITLE = require('../package.json').releaseTitle || '';
const AUTOMATION_USER_DATA = process.env.RUSH_ID_AUTOMATION_USER_DATA || "";
if (AUTOMATION_USER_DATA) {
  const resolvedAutomationUserData = path.resolve(AUTOMATION_USER_DATA);
  const evidenceRoot = path.resolve(process.env.RUSH_ID_AUTOMATION_EVIDENCE_ROOT || path.dirname(resolvedAutomationUserData));
  const insideEvidenceRoot = resolvedAutomationUserData === evidenceRoot || resolvedAutomationUserData.startsWith(evidenceRoot + path.sep);
  if (!insideEvidenceRoot) throw new Error("Automation userData must stay inside the active LDC evidence session.");
  fs.mkdirSync(resolvedAutomationUserData, { recursive: true });
  app.setPath("userData", resolvedAutomationUserData);
}

const hasSingleInstanceLock = app.requestSingleInstanceLock();
let mainWindow = null;
if (!hasSingleInstanceLock) {
  app.quit();
}
const logsDir = path.join(app.getPath("userData"), "logs");
fs.mkdirSync(logsDir, { recursive: true });
const logFile = path.join(logsDir, `rush-id-maker-${new Date().toISOString().slice(0,10)}.log`);
const MAIN_SESSION_ID = `MAIN-${new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14)}`;
const DiagnosticCore = require("./diagnostics/core.js");
const { expectedRendererUrl, getIpcCallerUrl, isTrustedIpcEvent } = require("./security/ipc-trust.js");
const APP_RENDERER_URL = expectedRendererUrl(path.join(__dirname, "index.html"));
const monitorBuffer = DiagnosticCore.buffer(5000);
let monitorSequence = 0;
let monitorWindow = null;
const historyRepository = createHistoryStore({ app, safeStorage: require('electron').safeStorage, log: safeLog });
const photoVaultRepository = createPhotoVaultStore({ app, safeStorage: require('electron').safeStorage, log: safeLog });
const privacyRepository = createPrivacyStore({ app, safeStorage: require('electron').safeStorage, log: safeLog });
const adminRepository = createAdminStore({ app, safeStorage: require('electron').safeStorage, log: safeLog });
const application = new RushIdApplication({
  app, log: safeLog,
  historyStore: historyRepository,
  photoVault: photoVaultRepository,
  privacyStore: privacyRepository,
  adminStore: adminRepository,
  photoProcessor: { detectFace: detectFaceFromBuffer, removeBackground: removeBackgroundFromBuffer },
  selectExportDirectory: async () => {
    const choice = await dialog.showOpenDialog({ properties: ["openDirectory", "createDirectory"], title: "Choose export folder" });
    return choice.canceled || !choice.filePaths?.[0] ? null : choice.filePaths[0];
  },
  selectBackupParentDirectory: async () => {
    const choice = await dialog.showOpenDialog({ properties: ["openDirectory", "createDirectory"], title: "Choose where to create the Rush ID Maker backup" });
    return choice.canceled || !choice.filePaths?.[0] ? null : choice.filePaths[0];
  },
  selectBackupDirectory: async (suggestedDirectory) => {
    const choice = await dialog.showOpenDialog({ properties: ["openDirectory"], title: "Choose a Rush ID Maker backup folder to validate", ...(suggestedDirectory ? { defaultPath: suggestedDirectory } : {}) });
    return choice.canceled || !choice.filePaths?.[0] ? null : choice.filePaths[0];
  },
  appVersion: app.getVersion()
});
const historyService = application.history;
const photoVaultService = application.photos;
const privacyStore = application.privacy;
const adminStore = application.admin;
const privacyOperations = application.privacyOperations;
const backupService = application.backups;
const printerProfileStore = application.printerProfiles;
const rendererComputeService = new RendererComputeService({ layoutService: application.layout });

function safeLog(level, category, message, meta = null) {
  const record = DiagnosticCore.entry(level, category, message, meta, `${MAIN_SESSION_ID}-${String(++monitorSequence).padStart(9, "0")}`);
  monitorBuffer.add(record);
  const line = `${DiagnosticCore.format(record)} session=${MAIN_SESSION_ID}`;
  try {
    if (fs.existsSync(logFile) && fs.statSync(logFile).size > 8 * 1024 * 1024) {
      fs.copyFileSync(logFile, logFile + ".previous");
      fs.writeFileSync(logFile, "", "utf8");
    }
    fs.appendFileSync(logFile, line + "\n", "utf8");
  } catch {}
  try { if (monitorWindow && !monitorWindow.isDestroyed()) monitorWindow.webContents.send("diagnostic-entry", record); } catch {}
  return line;
}

function trustedHandle(channel, handler) {
  ipcMain.handle(channel, async (event, ...args) => {
    if (!isTrustedIpcEvent(event, APP_RENDERER_URL)) {
      safeLog("WARN", "SECURITY", "Rejected IPC from untrusted renderer", { channel, callerUrl: getIpcCallerUrl(event) || "unknown" });
      return { ok: false, error: "Unauthorized IPC caller" };
    }
    return handler(event, ...args);
  });
}

function trustedSync(channel, handler) {
  ipcMain.on(channel, (event, ...args) => {
    if (!isTrustedIpcEvent(event, APP_RENDERER_URL)) {
      safeLog("WARN", "SECURITY", "Rejected synchronous IPC from untrusted renderer", { channel, callerUrl: getIpcCallerUrl(event) || "unknown" });
      event.returnValue = { ok: false, error: "Unauthorized IPC caller" };
      return;
    }
    try {
      event.returnValue = { ok: true, value: handler(event, ...args) };
    } catch (error) {
      safeLog("ERROR", "IPC_COMPUTE", "Renderer compute operation failed", { channel, error: error?.message || String(error) });
      event.returnValue = { ok: false, error: error?.message || String(error) };
    }
  });
}

for (const [method, level] of Object.entries({ log: "INFO", info: "INFO", warn: "WARN", error: "ERROR", debug: "DEBUG" })) {
  const original = console[method].bind(console);
  console[method] = (...args) => { safeLog(level, "MAIN_CONSOLE", args.map(DiagnosticCore.clean).join(" ")); original(...args); };
}
safeLog("INFO", "APP", "Application process started", { version: app.getVersion(), platform: process.platform, arch: process.arch, electron: process.versions.electron });

trustedSync("renderer-compute-sync", (_event, operation, args) => rendererComputeService.execute(operation, args));

process.on("uncaughtException", error => safeLog("ERROR", "SYSTEM", error?.stack || String(error)));
process.on("unhandledRejection", reason => safeLog("ERROR", "SYSTEM", reason?.stack || String(reason)));


trustedHandle("detect-face", async (_event, data) => {
  safeLog("INFO", "FACE", "Face detection requested", { bytes: data?.length || data?.byteLength || 0 });
  try {
    const buffer = data == null ? null : Buffer.from(data);
    const result = await application.photoProcessing.detectFace(buffer);
    safeLog(result?.ok ? "SUCCESS" : "WARN", "FACE", result?.ok ? "Face detection completed" : "Face detection failed", { found: !!result?.found, eyeLineY: result?.eyeLineY ?? null });
    return result;
  } catch (error) {
    safeLog("ERROR", "PROCESSING", "Local engine operation failed", error);
    return { ok: false, error: error.message || String(error) };
  }
});


trustedHandle("remove-background", async (_event, payload) => {
  safeLog("INFO", "BACKGROUND", "Background removal requested", { bytes: payload?.data?.length || payload?.data?.byteLength || 0, mode: payload?.mode || "white", hasFace: !!payload?.face });
  try {
    const buffer = payload?.data == null ? null : Buffer.from(payload.data);
    const options = payload ? { ...payload } : {};
    delete options.data;
    options.face ??= null;
    options.mode ??= "white";
    options.color ??= "#ffffff";
    options.iterations ??= 3;
    const result = await application.photoProcessing.removeBackground(buffer, options);
    safeLog(result?.ok ? "SUCCESS" : "WARN", "BACKGROUND", result?.ok ? "Background removal completed" : "Background removal failed", { processor: result?.processorVersion || null, requestedEngine: result?.requestedEngine || options.engine || "modnet", engine: result?.engine || null, fallback: !!result?.fallback, fallbackReason: result?.fallbackReason || null, edgeCleanup: result?.edgeCleanup ?? options.edgeCleanup ?? 0.5, subjectCoreProtection: result?.subjectCoreProtection ?? false, coverage: result?.foregroundCoverage ?? null, segmentationQuality: result?.segmentationQuality || null, processingProfile: result?.processingProfile || null, processingMs: result?.processingMs ?? null, workMaxSide: result?.workMaxSide ?? null, iterations: result?.iterations ?? null, error: result?.error || null });
    return result;
  } catch (error) {
    safeLog("ERROR", "PROCESSING", "Local engine operation failed", error);
    return { ok: false, error: error.message || String(error) };
  }
});

trustedHandle("printers-list", async (event) => {
  try {
    const printers = await event.sender.getPrintersAsync();
    return {
      ok: true,
      target: TARGET_PRINTER,
      printers: printers.map(p => ({
        name: p.name,
        displayName: p.displayName || p.name,
        description: p.description || "",
        status: p.status ?? 0,
        isDefault: !!p.isDefault,
        isTarget: isTargetPrinter(p),
        options: p.options || {}
      }))
    };
  } catch (error) {
    safeLog("ERROR", "PRINT", "Printer discovery failed", { error: error.message || String(error) });
    return { ok: false, error: error.message || String(error), printers: [] };
  }
});

trustedHandle("printer-profiles-list", async () => printerProfileStore.list());
trustedHandle("printer-profile-info", async () => printerProfileStore.info());
trustedHandle("printer-profile-save", async (_event, profile) => {
  try {
    const result = printerProfileStore.save(profile || {});
    if (result.ok) safeLog("INFO", "PRINT_PROFILE", "Printer profile saved", { id: result.profile.id, printerName: result.profile.printerName });
    return result;
  } catch (error) {
    safeLog("ERROR", "PRINT_PROFILE", "Printer profile save failed", { error: error.message || String(error) });
    return { ok: false, error: error.message || String(error) };
  }
});
trustedHandle("printer-profile-delete", async (_event, id) => {
  try { return printerProfileStore.remove(id); }
  catch (error) { return { ok: false, error: error.message || String(error) }; }
});

trustedHandle("print-job", async (_event, job) => application.printing.submit(job || {}));

trustedHandle("copy-text", async (_event, text) => { try { clipboard.writeText(String(text || "")); return { ok: true }; } catch (error) { return { ok: false, error: error.message || String(error) }; } });
trustedHandle("diagnostic-log", async (_event, payload) => {
  const level = payload?.level || "INFO";
  const category = payload?.category || "APP";
  const message = payload?.message || "";
  return { ok: true, line: safeLog(level, category, message, payload?.meta ?? null) };
});

trustedHandle("diagnostic-snapshot", () => monitorBuffer.entries);
trustedHandle("diagnostic-export", async (_event, text) => {
  if (typeof text !== "string" || text.length > 45000000) return { ok: false, error: "Invalid log export" };
  try {
    const result = await dialog.showSaveDialog({ defaultPath: `rush-id-maker-v${app.getVersion()}-status-summary.txt`, filters: [{ name: "Status summary", extensions: ["txt"] }] });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };
    await fs.promises.writeFile(result.filePath, text, "utf8");
    return { ok: true };
  } catch (error) { return { ok: false, error: error.message }; }
});
trustedHandle("diagnostic-info", async () => ({ ok: true, logFile, logsDir, version: app.getVersion(), mainSessionId: MAIN_SESSION_ID }));
trustedHandle("app-version", async () => app.getVersion());
trustedHandle("app-release-info", async () => ({ version: app.getVersion(), releaseTitle: RELEASE_TITLE }));
trustedHandle("choose-photo", async () => {
  try {
    safeLog("INFO", "PHOTO", "Native dialog opened");
    const choice = await dialog.showOpenDialog({
      title: "Choose Photo",
      properties: ["openFile"],
      filters: [{ name: "Image files", extensions: ["jpg", "jpeg", "png", "webp"] }]
    });
    if (choice.canceled || !choice.filePaths?.[0]) { safeLog("INFO", "PHOTO", "Native dialog canceled"); return { ok: false, canceled: true }; }
    const filePath = choice.filePaths[0];
    safeLog("INFO", "PHOTO", "File selected", { file: path.basename(filePath) });
    const extension = path.extname(filePath).toLowerCase();
    safeLog("DEBUG", "PHOTO", "Selected extension", { extension });
    const mime = ({ ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" })[extension];
    if (!mime) { safeLog("WARN", "PHOTO", "Unsupported image extension", { extension }); return { ok: false, error: "Unsupported image type. Choose JPG, PNG, or WebP." }; }
    safeLog("INFO", "PHOTO", "File read started");
    const data = await fs.promises.readFile(filePath);
    safeLog("INFO", "PHOTO", "File read completed", { bytes: data.length });
    safeLog("SUCCESS", "PHOTO", "Photo selected through native file dialog", { file: path.basename(filePath), bytes: data.length, type: mime });
    const encoded = data.toString("base64");
    safeLog("DEBUG", "PHOTO", "Sending image to renderer", { bytes: data.length, encodedLength: encoded.length });
    return { ok: true, name: path.basename(filePath), type: mime, data: encoded };
  } catch (error) {
    safeLog("ERROR", "PHOTO", "Native photo selection failed", { error: error?.stack || String(error) });
    return { ok: false, error: error?.message || String(error) };
  }
});
trustedHandle("history-save", async (_event, job) => { try { return historyService.save(job || {}); } catch (error) { safeLog("ERROR", "HISTORY", "Customer history save failed", { error: error.message || String(error) }); return { ok: false, error: error.message || String(error) }; } });
trustedHandle("history-search", async (_event, query, limit) => { try { return historyService.search(query, limit); } catch (error) { return { ok: false, error: error.message || String(error), records: [] }; } });
trustedHandle("history-get", async (_event, jobId) => { try { return historyService.get(jobId); } catch (error) { return { ok: false, error: error.message || String(error) }; } });
trustedHandle("history-delete", async (_event, jobId, adminToken) => privacyOperations.deleteJob(jobId, adminToken));
trustedHandle("history-info", async () => historyService.info());
trustedHandle("privacy-get", async () => privacyStore.get());
trustedHandle("admin-status", async () => adminStore.getStatus());
trustedHandle("admin-setup", async (_event, pin, confirmPin) => {
  try { return adminStore.setup(pin, confirmPin); }
  catch (error) { safeLog("ERROR", "ADMIN", "Admin PIN setup failed", { error: error.message || String(error) }); return { ok: false, error: error.message || String(error) }; }
});
trustedHandle("admin-unlock", async (_event, pin) => {
  try { return adminStore.unlock(pin); }
  catch (error) { safeLog("ERROR", "ADMIN", "Admin unlock failed", { error: error.message || String(error) }); return { ok: false, error: error.message || String(error) }; }
});
trustedHandle("admin-lock", async (_event, token) => adminStore.lock(token));
trustedHandle("admin-change-pin", async (_event, token, pin, confirmPin) => {
  try { return adminStore.changePin(token, pin, confirmPin); }
  catch (error) { safeLog("ERROR", "ADMIN", "Admin PIN change failed", { error: error.message || String(error) }); return { ok: false, error: error.message || String(error) }; }
});
trustedHandle("privacy-save", async (_event, settings, adminToken) => privacyOperations.saveSettings(settings, adminToken));
trustedHandle("history-retention-cleanup", async (_event, retentionDays, adminToken) => privacyOperations.runRetentionCleanup(retentionDays, adminToken));
trustedHandle("history-export", async (_event, jobId, adminToken) => privacyOperations.exportJob(jobId, adminToken));
trustedHandle("backup-create", async (_event, rendererState, adminToken) => backupService.createBackup(rendererState, adminToken));
trustedHandle("backup-validate", async (_event, adminToken) => backupService.validateBackup(adminToken));
trustedHandle("photo-vault-available", async () => photoVaultService.available());
trustedHandle("photo-vault-save", async (_event, jobId, kind, data) => { try { return photoVaultService.save(jobId, kind, Buffer.from(data || [])); } catch (error) { safeLog("ERROR","PHOTO_VAULT","Photo asset save failed",{jobId,kind,error:error.message||String(error)}); return {ok:false,error:error.message||String(error)}; } });
trustedHandle("photo-vault-read", async (_event, jobId, kind) => { try { return photoVaultService.read(jobId, kind); } catch (error) { return {ok:false,error:error.message||String(error)}; } });
trustedHandle("photo-vault-delete", async (_event, jobId, adminToken) => privacyOperations.deletePhotoAssets(jobId, adminToken));
trustedHandle("photo-vault-info", async (_event, jobId) => { try { return photoVaultService.info(jobId); } catch (error) { return {ok:false,error:error.message||String(error)}; } });

trustedHandle("open-log-folder", async () => {
  const error = await shell.openPath(logsDir);
  return error ? { ok: false, error } : { ok: true, logsDir };
});

trustedHandle("save-current-log", async () => {
  try {
    const result = await dialog.showSaveDialog({ defaultPath: path.join(logsDir, `rush-id-maker-${new Date().toISOString().replace(/[:.]/g, "-")}.log`), filters: [{ name: "Log files", extensions: ["log", "txt"] }] });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };
    fs.copyFileSync(logFile, result.filePath);
    safeLog("SUCCESS", "APP", "Diagnostic log exported", { destination: result.filePath });
    return { ok: true, filePath: result.filePath };
  } catch (error) {
    safeLog("ERROR", "APP", "Diagnostic log export failed", { error: error.message || String(error) });
    return { ok: false, error: error.message || String(error) };
  }
});

trustedHandle("read-current-log", async () => {
  try { return { ok: true, text: fs.readFileSync(logFile, "utf8"), logFile }; }
  catch (error) { return { ok: false, error: error.message || String(error), logFile }; }
});

trustedHandle("clear-current-log", async () => {
  try { monitorBuffer.clear(); fs.writeFileSync(logFile, "", "utf8"); safeLog("INFO", "APP", "Current diagnostic log cleared"); return { ok: true, logFile }; }
  catch (error) { return { ok: false, error: error.message || String(error) }; }
});

async function runAutomaticRetentionCleanup() {
  await privacyOperations.runAutomaticRetentionCleanup();
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1500,
    height: 940,
    minWidth: 900,
    minHeight: 620,
    backgroundColor: "#f3f5f7",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  monitorWindow = mainWindow;
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    safeLog("WARN", "SECURITY", "Blocked renderer window-open request", { url });
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (url !== APP_RENDERER_URL) {
      event.preventDefault();
      safeLog("WARN", "SECURITY", "Blocked renderer navigation", { url });
    }
  });
  mainWindow.webContents.on("preload-error", (_event, _file, error) => safeLog("ERROR", "PRELOAD", "Preload initialization failed", error));
  mainWindow.webContents.on("did-fail-load", (_event, code, description) => safeLog("ERROR", "RENDER", "Page load failed", { code, description }));
  mainWindow.webContents.on("did-finish-load", () => {
    safeLog("INFO", "APP", "Renderer loaded");
    // A single LDC launch request must produce a visible/focused operator window.
    try { mainWindow.show(); mainWindow.focus(); mainWindow.moveTop?.(); } catch {}
  });
  mainWindow.webContents.on("render-process-gone", (_event, details) => safeLog("ERROR", "RENDER", "Renderer process exited", details));
  mainWindow.on("closed", () => { mainWindow = null; });
  mainWindow.loadFile(path.join(__dirname, "index.html"));
}

app.on("second-instance", () => {
  if (!hasSingleInstanceLock) return;
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
    safeLog("INFO", "APP", "Second-instance launch request focused existing Rush ID Maker window");
    return;
  }
  if (app.isReady()) {
    safeLog("INFO", "APP", "Second-instance launch request recreated Rush ID Maker window");
    createWindow();
  }
});

app.whenReady().then(async () => {
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    safeLog("WARN", "SECURITY", "Blocked renderer permission request", { permission });
    callback(false);
  });
  session.defaultSession.setPermissionCheckHandler(() => false);
  await runAutomaticRetentionCleanup();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
