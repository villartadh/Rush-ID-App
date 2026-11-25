const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { ROOT, loadProtectedManifest } = require('./protected-contracts');
const { SessionStore } = require('./session-store');
const { sanitizeText, writeJsonAtomic, sha256File } = require('./utils');
const { resolveNodeExecutable } = require('./runtime-tools');
const {
  TARGETS,
  normalizePercent,
  probeScale,
  setScale,
  currentScaleSnapshot,
  restoreScale,
  waitForScale,
  beginRecoveryState,
  updateRecoveryState,
  clearRecoveryState,
  startGuardian,
  capability
} = require('./display-scale-controller');
const { nativeHandleHex, inspectWindowHandle, captureWindowHandle } = require('./winapp-ui-automation');

function now() { return new Date().toISOString(); }
function relative(file, root) { return path.relative(root, file).replace(/\\/g, '/'); }
function ensureDir(dir) { fs.mkdirSync(dir, { recursive: true }); return dir; }
function delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

async function focusLdcForOperator(mainWindow, targetPercent, emit, options = {}) {
  if (!mainWindow || mainWindow.isDestroyed()) return { ok: false, status: 'WINDOW_MISSING', role: 'LDC', targetPercent };
  try {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.maximize();
    mainWindow.show();
    mainWindow.moveTop?.();
    // Operator convenience only. Acceptance evidence no longer depends on foreground state.
    mainWindow.focus();
  } catch (error) {
    return { ok: false, status: 'WINDOW_REQUEST_ERROR', role: 'LDC', targetPercent, error: error.message || String(error) };
  }
  const handleHex = nativeHandleHex(mainWindow.getNativeWindowHandle());
  emit?.({ stage: 'WINDOW_AUTOMATION', status: 'RUNNING', targetPercent, role: 'LDC', message: `Verifying the LDC native window at ${targetPercent}%.` });
  await delay(options.ownerSettleMs || 250);
  const proof = await inspectWindowHandle(handleHex, { timeoutMs: options.verifyTimeoutMs || 30000 });
  const result = {
    ...proof,
    role: 'LDC',
    targetPercent,
    nativeHandleHex: handleHex,
    operatorDwellMs: options.dwellMs || 900,
    focusRequiredForAcceptance: false,
    evidenceStrategy: 'exact-hwnd-uia-plus-winapp-record-wgc'
  };
  if (proof.ok) {
    emit?.({ stage: 'WINDOW_AUTOMATION', status: 'PASS', targetPercent, role: 'LDC', message: `LDC native window verified at ${targetPercent}%.` });
    await delay(result.operatorDwellMs);
  } else {
    emit?.({ stage: 'WINDOW_AUTOMATION', status: 'FAIL', targetPercent, role: 'LDC', message: `The LDC native window could not be verified at ${targetPercent}%.` });
  }
  return result;
}
function safeTargets(values) {
  const source = Array.isArray(values) && values.length ? values : TARGETS;
  return [...new Set(source.map(normalizePercent).filter(value => TARGETS.includes(value)))];
}
function terminate(child) {
  if (!child?.pid) return;
  if (process.platform === 'win32') {
    try {
      const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', shell: false });
      killer.unref();
    } catch { try { child.kill(); } catch {} }
  } else { try { child.kill('SIGTERM'); } catch {} }
}
function runChild(command, args, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd: options.cwd || ROOT, windowsHide: true, shell: false, env: { ...process.env, ...(options.env || {}) } });
    let stdout = '';
    let stderr = '';
    let settled = false;
    let abortHandler = null;
    const finish = (code, timedOut = false, canceled = false) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (options.signal && abortHandler) options.signal.removeEventListener('abort', abortHandler);
      resolve({ code: Number.isInteger(code) ? code : -1, stdout, stderr, timedOut, canceled });
    };
    const timer = setTimeout(() => { terminate(child); setTimeout(() => finish(124, true, false), 1200); }, options.timeoutMs || 90000);
    abortHandler = () => { terminate(child); setTimeout(() => finish(130, false, true), 1200); };
    if (options.signal) {
      if (options.signal.aborted) abortHandler();
      else options.signal.addEventListener('abort', abortHandler, { once: true });
    }
    child.stdout?.on('data', chunk => { stdout += chunk.toString(); });
    child.stderr?.on('data', chunk => { stderr += chunk.toString(); });
    child.on('error', error => { stderr += `\n${error.message}`; finish(-1); });
    child.on('close', code => finish(code));
  });
}

async function captureLdcEvidence(mainWindow, sessionDir, targetPercent, foregroundProof) {
  const scaleDir = ensureDir(path.join(sessionDir, 'display-scaling', String(targetPercent)));
  const layout = await mainWindow.webContents.executeJavaScript(`(() => {
    const ids = ['operatorMonitorTitle','operatorCurrentStatus','operatorRunning','operatorResult','operatorProgressText','operatorNextAction','operatorActivityList','displayScalePanel','displayScaleCurrent','displayScaleOriginal','displayScaleResult'];
    const viewport = { width: innerWidth, height: innerHeight, dpr: devicePixelRatio };
    const issues = [];
    const elements = {};
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) { issues.push('missing:' + id); continue; }
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      const visible = style.display !== 'none' && style.visibility !== 'hidden' && r.width > 0 && r.height > 0;
      elements[id] = { left:r.left, top:r.top, right:r.right, bottom:r.bottom, width:r.width, height:r.height, visible, scrollWidth:el.scrollWidth, clientWidth:el.clientWidth };
      if (!visible) issues.push('not-visible:' + id);
      if (r.left < -2 || r.right > viewport.width + 2) issues.push('horizontal-clipping:' + id);
      if (el.scrollWidth > el.clientWidth + 3) issues.push('horizontal-overflow:' + id);
    }
    const bodyOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 3;
    if (bodyOverflow) issues.push('document-horizontal-overflow');
    return { viewport, elements, issues };
  })()`);
  const expectedDpr = targetPercent / 100;
  const dprOk = Math.abs(Number(layout.viewport.dpr) - expectedDpr) <= 0.08;
  if (!dprOk) layout.issues.push(`dpr-mismatch:expected-${expectedDpr.toFixed(2)}-actual-${Number(layout.viewport.dpr).toFixed(2)}`);
  const screenshotPath = path.join(scaleDir, `ldc-${targetPercent}-percent.jpg`);
  const capture = await captureWindowHandle(foregroundProof?.nativeHandleHex, screenshotPath, { timeoutMs: 45000, requireWgc: true });
  const reportPath = path.join(scaleDir, 'ldc-scale-report.json');
  const report = {
    schemaVersion: 2,
    targetPercent,
    foreground: { ok: true, status: 'NOT_REQUIRED_FOR_WGC', requiredForAcceptance: false },
    windowAutomation: foregroundProof || { ok: false, status: 'NOT_VERIFIED' },
    nativeCapture: capture,
    settingsObstructingDuringCapture: false,
    status: layout.issues.length === 0 && foregroundProof?.ok && capture.ok ? 'PASS' : 'FAIL',
    dpr: { expected: expectedDpr, actual: Number(layout.viewport.dpr), status: dprOk ? 'PASS' : 'FAIL' },
    layout,
    screenshot: capture.ok ? { path: relative(screenshotPath, sessionDir), sha256: sha256File(screenshotPath), reviewStatus: 'REQUIRED', captureMode: capture.captureMode } : null,
    capturedAt: now()
  };
  writeJsonAtomic(reportPath, report);
  return report;
}

async function runAppScaleSmoke(sessionDir, targetPercent, signal) {
  const node = resolveNodeExecutable();
  const runner = path.join(ROOT, 'tools', 'ldc', 'automation', 'display-scale-smoke-runner.js');
  const result = await runChild(node, [runner, '--session-dir', sessionDir, '--target-percent', String(targetPercent), '--operator-dwell-ms', '2400'], { signal, timeoutMs: 180000 });
  const reportPath = path.join(sessionDir, 'display-scaling', String(targetPercent), 'app-scale-report.json');
  let report = null;
  if (fs.existsSync(reportPath)) { try { report = JSON.parse(fs.readFileSync(reportPath, 'utf8')); } catch {} }
  return { process: { code: result.code, timedOut: result.timedOut, canceled: result.canceled, stdout: sanitizeText(result.stdout, ROOT), stderr: sanitizeText(result.stderr, ROOT) }, report };
}

function resolveAcceptedBaseline() {
  return loadProtectedManifest().acceptedBaseline;
}

async function runDisplayScalingGate(options = {}) {
  const screenApi = options.screenApi;
  const mainWindow = options.mainWindow;
  const signal = options.signal;
  const onEvent = options.onEvent;
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const release = pkg.version;
  const baseline = resolveAcceptedBaseline();
  const store = new SessionStore(options.sessionRoot || path.join(ROOT, '.ldc', 'sessions'), { release, baseline, sessionId: options.sessionId });
  const targets = safeTargets(options.targets);
  const cap = capability(screenApi);
  const originalSnapshot = currentScaleSnapshot(screenApi);
  const originalWindowBounds = mainWindow && !mainWindow.isDestroyed() ? mainWindow.getBounds() : null;
  const originalWindowMaximized = Boolean(mainWindow && !mainWindow.isDestroyed() && mainWindow.isMaximized());
  const targetResults = [];
  let restore = { status: 'NOT_RUN' };
  let overall = 'BLOCKED';
  let guardian = null;

  const emit = (payload) => onEvent?.({ type: 'scale-event', timestamp: now(), sessionId: store.sessionId, ...payload });
  store.recordInteraction({ type: 'display-scaling-start', control: 'display-scaling-test', targets, originalPercent: originalSnapshot?.percent || null });
  onEvent?.({ type: 'session', sessionId: store.sessionId, dir: store.dir });
  store.setSource('displayScaling', { status: 'running', directory: 'display-scaling/' });

  try {
    if (!cap.ready || !originalSnapshot?.percent) throw Object.assign(new Error('Native Windows display-scaling automation is not ready on this computer.'), { blocked: true });
    if (!targets.length) throw Object.assign(new Error('No supported display-scaling targets were selected.'), { blocked: true });

    emit({ stage: 'PREFLIGHT', status: 'RUNNING', message: `Checking ${targets.join('% / ')}% and restore-to-${originalSnapshot.percent}% availability.` });
    const probes = [];
    for (const percent of [...new Set([...targets, originalSnapshot.percent])]) {
      if (signal?.aborted) throw Object.assign(new Error('Display scaling test canceled before changing Windows settings.'), { canceled: true });
      const probe = await probeScale(percent);
      probes.push({ percent, ...probe });
      if (!probe.ok) throw Object.assign(new Error(probe.detail || probe.error || `${percent}% is not selectable.`), { blocked: true });
    }
    writeJsonAtomic(path.join(store.dir, 'display-scaling', 'preflight.json'), { originalSnapshot, targets, probes, completedAt: now() });

    beginRecoveryState(originalSnapshot, { release, sessionId: store.sessionId });
    guardian = startGuardian();
    updateRecoveryState({ guardian });
    if (!guardian.ok) throw new Error(`Scale recovery guardian could not start: ${guardian.reason || 'unknown error'}`);

    for (let index = 0; index < targets.length; index += 1) {
      const targetPercent = targets[index];
      if (signal?.aborted) throw Object.assign(new Error('Display scaling test canceled.'), { canceled: true });
      emit({ stage: 'TARGET', status: 'RUNNING', targetPercent, index: index + 1, count: targets.length, message: `Changing Windows scaling to ${targetPercent}%.` });
      updateRecoveryState({ currentRequestedPercent: targetPercent });
      const requested = await setScale(targetPercent);
      if (!requested.ok) {
        targetResults.push({ targetPercent, status: requested.status === 'BLOCKED' ? 'BLOCKED' : 'FAIL', requested, verified: null, ldc: null, app: null });
        break;
      }
      const verified = await waitForScale(screenApi, targetPercent, { timeoutMs: 18000 });
      if (!verified.ok) {
        targetResults.push({ targetPercent, status: 'FAIL', requested, verified, ldc: null, app: null });
        break;
      }
      emit({ stage: 'TARGET', status: 'VERIFYING', targetPercent, index: index + 1, count: targets.length, message: `Checking native LDC and Rush ID Maker windows at ${targetPercent}%.` });
      const ldcForeground = await focusLdcForOperator(mainWindow, targetPercent, emit, { dwellMs: 1400 });
      if (!ldcForeground.ok) {
        targetResults.push({ targetPercent, status: 'FAIL', requested, verified, ldc: { status: 'FAIL', foreground: ldcForeground }, app: null });
        break;
      }
      const ldc = await captureLdcEvidence(mainWindow, store.dir, targetPercent, ldcForeground);
      if (mainWindow && !mainWindow.isDestroyed()) {
        try { mainWindow.minimize(); } catch {}
      }
      emit({ stage: 'WINDOW_AUTOMATION', status: 'RUNNING', targetPercent, role: 'APP', message: `Verifying Rush ID Maker native window at ${targetPercent}%.` });
      let app;
      try {
        app = await runAppScaleSmoke(store.dir, targetPercent, signal);
      } finally {
        if (mainWindow && !mainWindow.isDestroyed()) {
          try { mainWindow.restore(); mainWindow.show(); } catch {}
        }
      }
      const appOk = app.process.code === 0 && app.report?.status === 'PASS' && app.report?.windowAutomation?.ok === true && app.report?.nativeCapture?.ok === true;
      emit({ stage: 'WINDOW_AUTOMATION', status: appOk ? 'PASS' : 'FAIL', targetPercent, role: 'APP', message: appOk ? `Rush ID Maker native window and WGC capture verified at ${targetPercent}%.` : `Rush ID Maker native window evidence failed at ${targetPercent}%.` });
      const targetStatus = ldc.status === 'PASS' && appOk ? 'PASS' : (app.process.canceled ? 'CANCELED' : 'FAIL');
      targetResults.push({ targetPercent, status: targetStatus, requested, verified, ldc, app });
      emit({ stage: 'TARGET', status: targetStatus, targetPercent, index: index + 1, count: targets.length, message: targetStatus === 'PASS' ? `${targetPercent}% checks passed.` : `${targetPercent}% checks found a problem.` });
      if (targetStatus !== 'PASS') break;
    }

    overall = targetResults.length === targets.length && targetResults.every(item => item.status === 'PASS') ? 'PASS' : (targetResults.some(item => item.status === 'BLOCKED') ? 'BLOCKED' : 'FAIL');
  } catch (error) {
    if (error.canceled) overall = 'CANCELED';
    else if (error.blocked) overall = 'BLOCKED';
    else overall = 'FAIL';
    emit({ stage: 'ERROR', status: overall, message: error.message || String(error) });
  } finally {
    const originalPercent = originalSnapshot?.percent;
    if (originalPercent) {
      emit({ stage: 'RESTORE', status: 'RUNNING', targetPercent: originalPercent, message: `Restoring the original Windows scaling (${originalPercent}%).` });
      updateRecoveryState({ currentRequestedPercent: originalPercent, restoreStartedAt: now() });
      const restoreResult = await restoreScale(screenApi, originalPercent, { timeoutMs: 20000 });
      restore = {
        status: restoreResult.ok ? 'PASS' : 'FAIL',
        requested: restoreResult.requested,
        verified: restoreResult.verified,
        targetPercent: originalPercent,
        restoreMethod: restoreResult.status
      };
      if (mainWindow && !mainWindow.isDestroyed()) {
        restore.foreground = await focusLdcForOperator(mainWindow, originalPercent, emit, { dwellMs: 700 });
        if (!restore.foreground.ok) restore.status = 'FAIL';
      }
      if (restore.status === 'PASS') {
        clearRecoveryState({
          recoveryResult: restoreResult.status === 'ALREADY_AT_TARGET' ? 'ALREADY_RESTORED_BY_LDC' : 'RESTORED_BY_LDC',
          restoredPercent: originalPercent
        });
      } else {
        updateRecoveryState({ recoveryResult: 'RESTORE_FAILED', restoreFailureAt: now() });
      }
      emit({ stage: 'RESTORE', status: restore.status, targetPercent: originalPercent, message: restore.status === 'PASS' ? `Original Windows scaling restored to ${originalPercent}%.` : `Original Windows scaling could not be verified at ${originalPercent}%. Use Restore Original Scale immediately.` });
    }
    if (mainWindow && !mainWindow.isDestroyed() && originalWindowBounds) {
      try {
        if (originalWindowMaximized) mainWindow.maximize();
        else { mainWindow.unmaximize(); mainWindow.setBounds(originalWindowBounds); }
      } catch {}
    }
  }

  if (restore.status !== 'PASS') overall = 'FAIL';
  const visualFiles = [];
  for (const item of targetResults) {
    if (item.ldc?.screenshot?.path) visualFiles.push(item.ldc.screenshot.path);
    if (item.app?.report?.screenshot?.path) visualFiles.push(item.app.report.screenshot.path);
  }
  const report = {
    schemaVersion: 4,
    project: 'Rush ID Maker',
    release,
    baseline,
    sessionId: store.sessionId,
    testKind: 'WINDOWS_DISPLAY_SCALING',
    startedAt: store.startedAt,
    finishedAt: now(),
    overallStatus: overall,
    targets,
    original: originalSnapshot,
    targetResults,
    restore,
    recoveryGuardian: guardian,
    foregroundVisibilityRequired: false,
    foregroundPolicy: 'Foreground state is operator convenience only. Acceptance uses exact-HWND Microsoft UI Automation verification plus Windows.Graphics.Capture (WGC), which remains valid when the target window is occluded.',
    nativeWindowEvidenceRequired: true,
    nativeWindowEvidenceProvider: 'microsoft-winapp-cli',
    captureModeRequired: 'wgc',
    visualReviewRequired: visualFiles.length > 0,
    visualFiles,
    pendingHuman: overall === 'PASS' ? ['Review the exact-HWND WGC screenshots for operator readability and privacy before accepting the candidate.'] : []
  };
  writeJsonAtomic(path.join(store.dir, 'gate-report.json'), report);
  const markdown = [
    `# Rush ID Maker v${release} - Windows Display Scaling Gate`, '',
    `Session: \`${store.sessionId}\``,
    `Overall: **${overall}**`,
    `Original scale: **${originalSnapshot?.percent || 'unknown'}%**`, '',
    '| Scale | Result | Windows scale | LDC HWND/UIA | LDC WGC/layout | Rush HWND/UIA | Rush WGC/layout |',
    '| ---: | --- | --- | --- | --- | --- | --- |',
    ...targetResults.map(item => `| ${item.targetPercent}% | ${item.status} | ${item.verified?.ok ? 'PASS' : 'FAIL'} | ${item.ldc?.windowAutomation?.ok ? 'PASS' : 'FAIL'} | ${item.ldc?.status || 'NOT RUN'} | ${item.app?.report?.windowAutomation?.ok ? 'PASS' : 'FAIL'} | ${item.app?.report?.status || 'NOT RUN'} |`),
    '', `Restore original ${originalSnapshot?.percent || 'unknown'}%: **${restore.status}**`,
    `Final LDC native-window verification after restore: **${restore.foreground?.ok ? 'PASS' : 'FAIL'}**`, '',
    'Acceptance uses Microsoft UI Automation exact-HWND verification and Windows.Graphics.Capture (WGC); foreground state is not required for evidence capture.',
    'Captured screenshots require local operator visual/privacy review before support-archive creation.', ''
  ];
  fs.writeFileSync(path.join(store.dir, 'gate-report.md'), markdown.join('\n'), 'utf8');
  store.setSource('displayScaling', { status: overall === 'PASS' ? 'captured' : 'collection failed', directory: 'display-scaling/', targets, restore: restore.status });
  store.setSource('screenshots', { status: visualFiles.length ? 'captured' : 'empty', directory: 'display-scaling/', count: visualFiles.length, visualReview: visualFiles.length ? 'required' : 'not applicable' });
  store.setSource('playwrightTrace', { status: 'not applicable', reason: 'Display scaling gate uses exact-HWND Microsoft UI Automation and WGC per-scale screenshots with layout metrics.' });
  store.setSource('video', { status: 'not applicable', reason: 'Display scaling gate uses exact-HWND Microsoft UI Automation and WGC per-scale screenshots with layout metrics.' });
  store.setSource('automationInteractions', { status: 'not applicable', reason: 'Display scaling gate records target transitions and focused smoke reports.' });
  store.setSource('appRuntime', { status: 'captured', directory: 'display-scaling/', count: targetResults.length });
  store.setSource('printPdf', { status: 'not applicable', reason: 'Display scaling gate does not alter print geometry; PDF proof remains in the standard automatic gate.' });
  store.setSource('gateReport', { status: 'captured', file: 'gate-report.json', overallStatus: overall });
  store.recordInteraction({ type: 'display-scaling-finish', control: 'display-scaling-test', result: overall, restoredPercent: originalSnapshot?.percent || null, restoreStatus: restore.status });
  store.finish(overall);
  onEvent?.({ type: 'scale-complete', report, sessionDir: store.dir });
  return { report, sessionDir: store.dir };
}

module.exports = { runDisplayScalingGate, captureLdcEvidence, runAppScaleSmoke, safeTargets, resolveAcceptedBaseline };
