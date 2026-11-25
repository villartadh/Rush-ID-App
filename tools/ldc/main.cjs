const { app, BrowserWindow, ipcMain, shell, screen } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { runAutomaticGate } = require('./lib/gate-runner');
const { runAiPhotoUatGate } = require('./lib/ai-photo-uat-gate');
const { createSupportArchive } = require('./lib/support-archive');
const { ROOT, verifyProtectedSource } = require('./lib/protected-contracts');
const { getAutomationCapability } = require('./lib/automation-runtime');
const { markVisualEvidenceReviewed } = require('./lib/visual-review');
const { sanitizeInteraction } = require('./lib/session-store');
const { capability: getDisplayScaleCapability, currentScaleSnapshot, restoreFromRecovery } = require('./lib/display-scale-controller');
const { runDisplayScalingGate } = require('./lib/display-scaling-runner');

let mainWindow = null;
let activeGate = false;
let activeGateController = null;
let lastSessionDir = null;
let appChild = null;
let activeScaling = false;
let activeScalingController = null;
let lastScaleRecovery = null;

function packageInfo() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
}

function loadStatus() {
  const pkg = packageInfo();
  const protectedSource = verifyProtectedSource();
  return {
    project: 'Rush ID Maker',
    candidate: `v${pkg.version}`,
    candidateName: pkg.releaseTitle || 'Release Dossier Consolidation + Operator-Friendly LDC Status',
    acceptedBaseline: 'v0.12.121 — Accepted production baseline · v0.12.69 frozen UI/physical-print reference',
    rollbackBaseline: 'v0.12.121',
    protectedSource: {
      status: protectedSource.status,
      expectedFileCount: protectedSource.expectedFileCount,
      actualFileCount: protectedSource.actualFileCount,
      failureCount: protectedSource.failureCount,
      unchangedFileCount: protectedSource.unchangedFileCount,
      authorizedChangeCount: protectedSource.authorizedChangeCount
    },
    appRunning: Boolean(appChild && appChild.exitCode === null && appChild.signalCode === null),
    gateRunning: activeGate,
    automationCapability: getAutomationCapability(),
    displayScalingCapability: getDisplayScaleCapability(screen),
    lastScaleRecovery,
    gates: [
      ['G0', 'Baseline', 'PASS', 'v0.12.121 remains the accepted production baseline; v0.13.4 is the immediate AI-engine candidate lineage and v0.12.69 remains the frozen UI/physical-print reference'],
      ['G1', 'Requirements', 'PASS', `v${pkg.version} adds a dedicated operator-triggered seven-photo AI UAT so representative Step 2/YuNet validation no longer requires manually loading each photo`],
      ['G2', 'Design', 'PASS', 'Keep production photo-quality logic unchanged from v0.13.4; bundle seven controlled UAT fixtures under LDC test assets and run them only inside isolated automation userData'],
      ['G3', 'Implementation', 'PASS', 'Add the Run 7-Photo AI UAT control, focused gate/session reporting, fixture integrity checks, automatic face detection, per-case screenshots, and machine-readable PASS/FAIL evidence without editing production src files'],
      ['G4', 'Verification', 'PENDING', `Run release-specific automation-contract tests, standard historical regression, package integrity, Windows One-Click UI/PDF gate, and the focused seven-photo AI UAT on exact v${pkg.version} bytes`],
      ['G5', 'Acceptance', 'PENDING HUMAN', `Require the dedicated seven-photo AI UAT to pass all seven unique cases, visual evidence review, Windows One-Click, and the existing 100/125/150% display-scaling evidence gate on exact v${pkg.version} bytes; no Epson physical print is required because production print sources are unchanged`],
      ['G6', 'Distribution', 'PENDING', 'Promote only exact tested bytes after G5 and fresh-extraction verification'],
      ['G7', 'Operation', 'PENDING', 'Begin field observation only after accepted distribution']
    ]
  };
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 920,
    minHeight: 640,
    title: 'Rush ID Maker Local Development Control',
    backgroundColor: '#0b1220',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.removeMenu();
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

function launchRushIdMaker() {
  const wasMinimized = Boolean(mainWindow && !mainWindow.isDestroyed() && mainWindow.isMinimized());
  try {
    if (mainWindow && !mainWindow.isDestroyed() && !wasMinimized) mainWindow.minimize();
    const launchEnv = { ...process.env };
    delete launchEnv.ELECTRON_RUN_AS_NODE;
    const child = spawn(process.execPath, [ROOT], {
      cwd: ROOT,
      detached: false,
      stdio: 'ignore',
      windowsHide: true,
      env: launchEnv
    });
    appChild = child;
    child.once('exit', () => {
      if (appChild === child) appChild = null;
      if (!mainWindow?.isDestroyed()) mainWindow.webContents.send('ldc:app-state', { running: false });
    });
    child.unref();
    return { ok: true, action: 'launch-or-focus-requested' };
  } catch (error) {
    appChild = null;
    try { if (mainWindow && !mainWindow.isDestroyed() && !wasMinimized) { mainWindow.restore(); mainWindow.show(); mainWindow.focus(); } } catch {}
    return { ok: false, error: error.message || String(error) };
  }
}

ipcMain.handle('ldc:get-status', async () => loadStatus());
ipcMain.handle('ldc:verify-baseline', async () => verifyProtectedSource());

ipcMain.handle('ldc:run-gate', async (_event, options = {}) => {
  if (activeGate) return { ok: false, error: 'A gate is already running.' };
  activeGate = true;
  activeGateController = new AbortController();
  try {
    const result = await runAutomaticGate({
      fullRegression: options.fullRegression === true,
      automaticJourney: options.automaticJourney === true,
      signal: activeGateController.signal,
      onEvent: (event) => {
        if (event.type === 'session') lastSessionDir = event.dir;
        if (!mainWindow?.isDestroyed()) mainWindow.webContents.send('ldc:gate-event', event);
      }
    });
    lastSessionDir = result.sessionDir;
    return { ok: true, report: result.report, sessionDir: result.sessionDir };
  } catch (error) {
    return { ok: false, error: error.message || String(error), sessionDir: lastSessionDir };
  } finally {
    activeGate = false;
    activeGateController = null;
    if (!mainWindow?.isDestroyed()) mainWindow.webContents.send('ldc:gate-running', { running: false });
  }
});

ipcMain.handle('ldc:run-ai-uat', async () => {
  if (activeGate) return { ok: false, error: 'A gate is already running.' };
  activeGate = true;
  activeGateController = new AbortController();
  try {
    const result = await runAiPhotoUatGate({
      signal: activeGateController.signal,
      onEvent: (event) => {
        if (event.type === 'session') lastSessionDir = event.dir;
        if (!mainWindow?.isDestroyed()) mainWindow.webContents.send('ldc:gate-event', event);
      }
    });
    lastSessionDir = result.sessionDir;
    return { ok: true, report: result.report, sessionDir: result.sessionDir };
  } catch (error) {
    return { ok: false, error: error.message || String(error), sessionDir: lastSessionDir };
  } finally {
    activeGate = false;
    activeGateController = null;
    if (!mainWindow?.isDestroyed()) mainWindow.webContents.send('ldc:gate-running', { running: false });
  }
});

ipcMain.handle('ldc:cancel-gate', async () => {
  if (!activeGate || !activeGateController) return { ok: false, error: 'No gate is currently running.' };
  activeGateController.abort();
  return { ok: true };
});

ipcMain.handle('ldc:create-support-archive', async (_event, sessionDir) => {
  const target = sessionDir || lastSessionDir;
  if (!target) return { ok: false, error: 'Run a test gate first.' };
  try {
    const result = createSupportArchive(target, path.join(ROOT, '.ldc', 'support'));
    return { ok: true, ...result };
  } catch (error) {
    return { ok: false, error: error.message || String(error), findings: error.findings || [] };
  }
});

ipcMain.handle('ldc:review-visuals', async (_event, sessionDir) => {
  const target = sessionDir || lastSessionDir;
  if (!target) return { ok: false, error: 'Run the Automatic Test Gate first.' };
  try { return { ok: true, review: markVisualEvidenceReviewed(target) }; }
  catch (error) { return { ok: false, error: error.message || String(error) }; }
});

ipcMain.handle('ldc:record-interaction', async (_event, payload = {}) => {
  if (!activeGate || !lastSessionDir) return { ok: false, ignored: true };
  try {
    const sessionsRoot = path.resolve(ROOT, '.ldc', 'sessions');
    const target = path.resolve(lastSessionDir);
    if (!(target === sessionsRoot || target.startsWith(sessionsRoot + path.sep))) return { ok: false, error: 'Evidence path is outside the LDC sessions root.' };
    const safe = sanitizeInteraction({ timestamp: new Date().toISOString(), sessionId: path.basename(target), source: 'ldc-ui', ...payload });
    fs.appendFileSync(path.join(target, 'interactions.ndjson'), `${JSON.stringify(safe)}\n`, 'utf8');
    return { ok: true };
  } catch (error) { return { ok: false, error: error.message || String(error) }; }
});


ipcMain.handle('ldc:get-display-scaling', async () => ({
  capability: getDisplayScaleCapability(screen),
  current: currentScaleSnapshot(screen),
  active: activeScaling,
  lastRecovery: lastScaleRecovery
}));

ipcMain.handle('ldc:run-display-scaling', async (_event, options = {}) => {
  if (activeGate || activeScaling) return { ok: false, error: 'Another controlled test is already running.' };
  activeScaling = true;
  activeScalingController = new AbortController();
  try {
    const result = await runDisplayScalingGate({
      targets: options.targets,
      screenApi: screen,
      mainWindow,
      signal: activeScalingController.signal,
      onEvent: (event) => {
        if (event.type === 'session') lastSessionDir = event.dir;
        if (!mainWindow?.isDestroyed()) mainWindow.webContents.send('ldc:display-scale-event', event);
      }
    });
    lastSessionDir = result.sessionDir;
    return { ok: true, report: result.report, sessionDir: result.sessionDir };
  } catch (error) {
    return { ok: false, error: error.message || String(error), sessionDir: lastSessionDir };
  } finally {
    activeScaling = false;
    activeScalingController = null;
    if (!mainWindow?.isDestroyed()) mainWindow.webContents.send('ldc:display-scale-running', { running: false });
  }
});

ipcMain.handle('ldc:cancel-display-scaling', async () => {
  if (!activeScaling || !activeScalingController) return { ok: false, error: 'No display scaling test is currently running.' };
  activeScalingController.abort();
  return { ok: true };
});

ipcMain.handle('ldc:restore-display-scaling', async () => {
  try {
    const result = await restoreFromRecovery(screen, { timeoutMs: 20000 });
    lastScaleRecovery = result;
    return result;
  } catch (error) {
    return { ok: false, status: 'RESTORE_ERROR', error: error.message || String(error) };
  }
});

ipcMain.handle('ldc:open-path', async (_event, targetPath) => {
  if (!targetPath) return { ok: false, error: 'No path supplied.' };
  const result = await shell.openPath(targetPath);
  return result ? { ok: false, error: result } : { ok: true };
});

ipcMain.handle('ldc:launch-app', async () => {
  if (activeGate || activeScaling) return { ok: false, error: 'Wait for the active controlled test to finish or cancel it first.' };
  return launchRushIdMaker();
});

app.whenReady().then(async () => {
  try { lastScaleRecovery = await restoreFromRecovery(screen, { timeoutMs: 20000 }); }
  catch (error) { lastScaleRecovery = { ok: false, status: 'STARTUP_RECOVERY_ERROR', error: error.message || String(error) }; }
  createWindow();
  if (process.env.RUSH_ID_AUTO_LAUNCH_APP === '1') {
    setTimeout(() => {
      const result = launchRushIdMaker();
      if (!mainWindow?.isDestroyed()) mainWindow.webContents.send('ldc:auto-launch-result', result);
    }, 750);
  }
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
