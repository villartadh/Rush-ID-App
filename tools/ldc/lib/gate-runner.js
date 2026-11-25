const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { ROOT, verifyProtectedSource, loadProtectedManifest } = require('./protected-contracts');
const { SessionStore } = require('./session-store');
const { sanitizeText, writeJsonAtomic } = require('./utils');
const { resolveNodeExecutable, resolveNpmExecutable, shouldUseShell } = require('./runtime-tools');
const { getAutomationCapability } = require('./automation-runtime');
const { reconcileReport, writeMarkdownReport } = require('./gate-report');

function terminateProcessTree(child) {
  if (!child || !child.pid) return;
  if (process.platform === 'win32') {
    try {
      const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], {
        windowsHide: true,
        stdio: 'ignore',
        shell: false
      });
      killer.unref();
    } catch {
      try { child.kill(); } catch {}
    }
    return;
  }
  try { child.kill('SIGTERM'); } catch {}
}

function runCommand(command, args, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd || ROOT,
      shell: options.shell ?? shouldUseShell(command),
      env: { ...process.env, ...(options.env || {}) },
      windowsHide: true
    });
    let stdout = '';
    let stderr = '';
    let settled = false;
    let timedOut = false;
    let canceled = false;
    const timeoutMs = options.timeoutMs || 3 * 60 * 1000;
    let forceSettleTimer = null;

    const finish = (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (forceSettleTimer) clearTimeout(forceSettleTimer);
      if (options.signal && abortHandler) options.signal.removeEventListener('abort', abortHandler);
      resolve({
        code: Number.isInteger(code) ? code : -1,
        stdout,
        stderr,
        command,
        args,
        timedOut,
        canceled
      });
    };

    const stop = (reason) => {
      if (settled) return;
      if (reason === 'timeout') timedOut = true;
      if (reason === 'cancel') canceled = true;
      options.onControl?.(reason);
      terminateProcessTree(child);
      forceSettleTimer = setTimeout(() => finish(reason === 'cancel' ? 130 : 124), 3000);
    };

    const timer = setTimeout(() => stop('timeout'), timeoutMs);
    const abortHandler = () => stop('cancel');
    if (options.signal) {
      if (options.signal.aborted) stop('cancel');
      else options.signal.addEventListener('abort', abortHandler, { once: true });
    }

    child.stdout?.on('data', (chunk) => {
      const text = chunk.toString();
      stdout += text;
      options.onOutput?.('stdout', text);
    });
    child.stderr?.on('data', (chunk) => {
      const text = chunk.toString();
      stderr += text;
      options.onOutput?.('stderr', text);
    });
    child.on('error', (error) => {
      stderr = `${stderr}\n${error.message}`;
      finish(-1);
    });
    child.on('close', (code) => finish(code));
  });
}

function commandName(index, label) {
  return `${String(index).padStart(2, '0')}-${label.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()}.log`;
}

async function executeLogged(store, index, label, command, args, onEvent, runner = runCommand, options = {}) {
  onEvent?.({ type: 'command-start', label, command: `${command} ${args.join(' ')}` });
  const result = await runner(command, args, {
    cwd: ROOT,
    timeoutMs: options.timeoutMs,
    signal: options.signal,
    shell: options.shell,
    onControl: (reason) => onEvent?.({ type: 'command-control', label, reason }),
    onOutput: (stream, text) => onEvent?.({ type: 'command-output', label, stream, text })
  });
  const safeOut = sanitizeText(result.stdout, ROOT);
  const safeErr = sanitizeText(result.stderr, ROOT);
  const logPath = path.join(store.commandDir, commandName(index, label));
  fs.writeFileSync(logPath, [
    `# ${label}`,
    `command: ${command} ${args.join(' ')}`,
    `exitCode: ${result.code}`,
    `timedOut: ${result.timedOut === true}`,
    `canceled: ${result.canceled === true}`,
    '',
    '--- stdout ---', safeOut,
    '',
    '--- stderr ---', safeErr,
    ''
  ].join('\n'), 'utf8');
  const status = result.canceled ? 'CANCELED' : (result.code === 0 ? 'PASS' : 'FAIL');
  onEvent?.({ type: 'command-end', label, exitCode: result.code, status, timedOut: result.timedOut === true, canceled: result.canceled === true });
  return {
    label,
    status,
    exitCode: result.code,
    timedOut: result.timedOut === true,
    canceled: result.canceled === true,
    log: path.relative(store.dir, logPath).replace(/\\/g, '/')
  };
}

async function runAutomaticGate(options = {}) {
  const packageJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const release = packageJson.version;
  const baseline = loadProtectedManifest().acceptedBaseline;
  const sessionRoot = options.sessionRoot || path.join(ROOT, '.ldc', 'sessions');
  const store = new SessionStore(sessionRoot, { release, baseline, sessionId: options.sessionId });
  const onEvent = options.onEvent;
  const runner = options.commandRunner || runCommand;
  const signal = options.signal;
  const phases = [];
  const commandResults = [];
  const nodeExecutable = resolveNodeExecutable();

  const phase = (name, status, detail) => {
    const entry = { name, status, detail };
    phases.push(entry);
    onEvent?.({ type: 'phase', ...entry });
    return entry;
  };

  store.recordInteraction({ type: 'gate-start', control: 'automatic-test-gate', stage: 'SETUP' });
  onEvent?.({ type: 'session', sessionId: store.sessionId, dir: store.dir });
  onEvent?.({ type: 'runtime', nodeExecutable: sanitizeText(nodeExecutable, ROOT), electron: process.versions.electron || null });

  const protectedSource = verifyProtectedSource();
  const setupFixture = path.join(store.tempDir, 'run-owned-fixture.txt');
  fs.writeFileSync(setupFixture, 'owned-by-current-ldc-session', 'utf8');
  const setupOk = protectedSource.status === 'PASS' && packageJson.version === release && fs.readFileSync(setupFixture, 'utf8') === 'owned-by-current-ldc-session';
  phase('SETUP', setupOk ? 'PASS' : 'FAIL', setupOk ? `Protected baseline, v${release}, Node runner, and run-owned fixture verified.` : 'Baseline/version/fixture validation failed.');

  let canceled = signal?.aborted === true;
  if (setupOk && !canceled) {
    const targeted = [
      ['v0.12.69 frozen-contract regression (archive-safe 0.13 line)', 'tests/historical-final-ui-freeze-quality-accessibility-v0.12.69-v0.13.0.test.js'],
      ['v0.12.70 LDC foundation regression (archive-safe 0.13 line)', 'tests/historical-ldc-foundation-v0.12.70-v0.13.0.test.js'],
      ['v0.12.71 Windows LDC runner regression', 'tests/ldc-windows-runner-v0.12.71.test.js'],
      ['v0.12.71 single-launcher regression', 'tests/single-launcher-v0.12.71.test.js'],
      ['v0.12.72 privacy operations regression', 'tests/privacy-operations-service-v0.12.72.test.js'],
      ['v0.12.72 privacy/admin boundary regression (archive-safe 0.13 line)', 'tests/historical-privacy-admin-boundary-v0.12.72-v0.13.0.test.js'],
      ['v0.12.72 scoped production protection', 'tests/scoped-production-protection-v0.12.72.test.js'],
      ['v0.12.73 launch/focus recovery regression', 'tests/app-launch-focus-recovery-v0.12.73.test.js'],
      ['v0.12.74 source housekeeping regression', 'tests/source-housekeeping-v0.12.74.test.js'],
      ['v0.12.74 single-click launch regression', 'tests/ldc-single-click-launch-v0.12.74.test.js'],
      ['v0.12.75 packaging integrity regression', 'tests/release-packaging-integrity-v0.12.75.test.js'],
      ['v0.12.76 backup service regression', 'tests/backup-service-v0.12.76.test.js'],
      ['v0.12.76 backup UI contract', 'tests/backup-ui-contract-v0.12.76.test.js'],
      ['v0.12.76 scoped production protection', 'tests/scoped-production-protection-v0.12.76.test.js'],
      ['v0.12.77 backup validation path regression', 'tests/backup-validation-path-v0.12.77.test.js'],
      ['v0.12.77 backup Settings UI regression', 'tests/backup-settings-ui-v0.12.77.test.js'],
      ['v0.12.77 evidence baseline regression', 'tests/evidence-baseline-v0.12.77.test.js'],
      ['v0.12.78 Playwright Automatic Test Gate contract (archive-safe 0.13 line)', 'tests/historical-playwright-gate-v0.12.78-v0.13.0.test.js'],
      ['v0.12.78 scoped production protection', 'tests/scoped-production-protection-v0.12.78.test.js'],
      ['v0.12.79 release metadata synchronization', 'tests/release-metadata-sync-v0.12.79.test.js'],
      ['v0.12.79 Playwright Automatic Test Gate contract', 'tests/playwright-automatic-gate-v0.12.79.test.js'],
      ['v0.12.79 scoped production protection', 'tests/scoped-production-protection-v0.12.79.test.js'],
      ['v0.12.80 Print-to-PDF proof contract', 'tests/print-pdf-proof-v0.12.80.test.js'],
      ['v0.12.80 Playwright Automatic Test Gate contract', 'tests/playwright-automatic-gate-v0.12.80.test.js'],
      ['v0.12.80 scoped production protection', 'tests/scoped-production-protection-v0.12.80.test.js'],
      ['v0.12.81 operator-friendly Diagnostic Monitor', 'tests/operator-friendly-diagnostic-monitor-v0.12.81.test.js'],
      ['v0.12.81 evidence status reconciliation', 'tests/evidence-status-reconciliation-v0.12.81.test.js'],
      ['v0.12.81 Playwright Automatic Test Gate contract', 'tests/playwright-automatic-gate-v0.12.81.test.js'],
      ['v0.12.81 scoped production protection', 'tests/scoped-production-protection-v0.12.81.test.js']
      ,['v0.12.82 LDC operator status', 'tests/ldc-operator-status-v0.12.82.test.js']
      ,['v0.12.82 documentation hierarchy', 'tests/documentation-hierarchy-v0.12.82.test.js']
      ,['v0.12.82 scoped production protection', 'tests/scoped-production-protection-v0.12.82.test.js']
      ,['v0.12.83 display scale controller', 'tests/display-scale-controller-v0.12.83.test.js']
      ,['v0.12.83 display scale UI contract', 'tests/display-scale-ui-contract-v0.12.83.test.js']
      ,['v0.12.83 display scale runner contract', 'tests/display-scale-runner-v0.12.83.test.js']
      ,['v0.12.83 scoped production protection', 'tests/scoped-production-protection-v0.12.83.test.js']
      ,['v0.12.83 documentation hierarchy', 'tests/documentation-hierarchy-v0.12.83.test.js']
      ,['v0.12.84 Windows Settings UIA discovery hotfix', 'tests/display-scale-uia-discovery-v0.12.84.test.js']
      ,['v0.12.84 restore truthfulness hotfix', 'tests/display-scale-restore-truth-v0.12.84.test.js']
      ,['v0.12.84 scoped production protection', 'tests/scoped-production-protection-v0.12.84.test.js']
      ,['v0.12.84 documentation hierarchy', 'tests/documentation-hierarchy-v0.12.84.test.js']
      ,['v0.12.85 accepted-baseline synchronization', 'tests/acceptance-baseline-sync-v0.12.85.test.js']
      ,['v0.12.85 scoped production protection', 'tests/scoped-production-protection-v0.12.85.test.js']
      ,['v0.12.85 documentation hierarchy', 'tests/documentation-hierarchy-v0.12.85.test.js']
      ,['v0.12.86 operator status deduplication (archive-safe current line)', 'tests/historical-operator-status-dedup-v0.12.86-v0.13.2.test.js']
      ,['v0.12.86 Print readiness layout', 'tests/print-readiness-layout-v0.12.86.test.js']
      ,['v0.12.86 scoped production protection', 'tests/scoped-production-protection-v0.12.86.test.js']
      ,['v0.12.86 documentation hierarchy', 'tests/documentation-hierarchy-v0.12.86.test.js']
    ];
    const releaseRegistryPath = path.join(ROOT, 'tools', 'ldc', 'automation', `registry-v${release}.json`);
    if (fs.existsSync(releaseRegistryPath)) {
      const releaseRegistry = JSON.parse(fs.readFileSync(releaseRegistryPath, 'utf8'));
      for (const command of releaseRegistry.commands || []) {
        if (!command?.label || !command?.testFile) throw new Error(`Invalid v${release} registry command entry.`);
        targeted.push([command.label, command.testFile]);
      }
    }

    for (let index = 0; index < targeted.length && !canceled; index += 1) {
      const [label, testFile] = targeted[index];
      commandResults.push(await executeLogged(store, index + 1, label, nodeExecutable, [testFile], onEvent, runner, { signal, timeoutMs: 2 * 60 * 1000 }));
      canceled = commandResults.at(-1).status === 'CANCELED' || signal?.aborted === true;
    }

    if (!canceled) {
      const regressionOk = commandResults.every((item) => item.status === 'PASS');
      phase('REGRESSION', regressionOk ? 'PASS' : 'FAIL', regressionOk ? 'Frozen production behavior, privacy/admin, launch/focus, housekeeping/packaging, backup integrity, and scoped-source protection tests passed.' : 'One or more targeted regression tests failed.');

      commandResults.push(await executeLogged(store, targeted.length + 1, `v${release} LDC UI contract`, nodeExecutable, [`tests/ldc-ui-contract-v${release}.test.js`], onEvent, runner, { signal, timeoutMs: 2 * 60 * 1000 }));
      canceled = commandResults.at(-1).status === 'CANCELED' || signal?.aborted === true;
      if (!canceled) {
        const uiContractOk = commandResults.at(-1).status === 'PASS';
        const liveJourneyRequested = options.automaticJourney === true || options.fullRegression === true;
        const capability = getAutomationCapability();
        let automationReport = null;
        if (!uiContractOk) {
          phase('UI_AUTOMATION', 'FAIL', `LDC v${release} Automatic Test Gate UI contract failed.`);
          phase('PDF_PRINT', 'BLOCKED', 'Blocked by UI automation contract failure.');
        } else if (!liveJourneyRequested) {
          phase('UI_AUTOMATION', 'PASS', 'Automatic Test Gate contract passed. Live Playwright Electron journey was not requested in this targeted engineering gate.');
          phase('PDF_PRINT', 'PENDING', 'Live Print-to-PDF proof is part of the Windows one-click journey and was not requested in this targeted engineering gate.');
        } else if (!capability.supportedPlatform) {
          phase('UI_AUTOMATION', 'NOT APPLICABLE', capability.reason);
          phase('PDF_PRINT', 'NOT APPLICABLE', capability.reason);
        } else if (!capability.ready) {
          phase('UI_AUTOMATION', 'BLOCKED', capability.reason);
          phase('PDF_PRINT', 'BLOCKED', capability.reason);
        } else {
          const planPath = path.join(ROOT, 'tools', 'ldc', 'automation', `plan-v${release}.json`);
          const automationRunner = path.join(ROOT, 'tools', 'ldc', 'automation', 'playwright-electron-runner.js');
          const live = await executeLogged(store, targeted.length + 2, `v${release} Playwright Electron automatic journey`, nodeExecutable, [automationRunner, '--session-dir', store.dir, '--plan', planPath], onEvent, runner, { signal, timeoutMs: 4 * 60 * 1000 });
          commandResults.push(live);
          canceled = live.status === 'CANCELED' || signal?.aborted === true;
          const automationReportPath = path.join(store.dir, 'automation-report.json');
          if (fs.existsSync(automationReportPath)) {
            try { automationReport = JSON.parse(fs.readFileSync(automationReportPath, 'utf8')); } catch {}
          }
          if (automationReport) {
            store.setSource('automationInteractions', { status: fs.existsSync(path.join(store.dir, 'automation', 'interactions.ndjson')) ? 'captured' : 'collection failed', file: 'automation/interactions.ndjson' });
            store.setSource('screenshots', { status: automationReport.artifacts?.screenshots?.length ? 'captured' : 'empty', directory: 'automation/screenshots/', count: automationReport.artifacts?.screenshots?.length || 0, visualReview: 'required' });
            store.setSource('playwrightTrace', automationReport.artifacts?.trace?.path ? { status: 'captured', file: automationReport.artifacts.trace.path, visualReview: 'required' } : { status: 'unavailable', reason: 'Trace was not produced.' });
            store.setSource('appRuntime', automationReport.artifacts?.appRuntimeLogs?.length ? { status: 'captured', directory: 'automation/app-runtime/', count: automationReport.artifacts.appRuntimeLogs.length } : { status: 'empty', directory: 'automation/app-runtime/' });
            store.setSource('video', automationReport.artifacts?.video || { status: 'NOT_APPLICABLE', reason: `Playwright trace + per-step screenshots are the v${release} screen record.` });
            const printPdf = automationReport.artifacts?.printPdf;
            store.setSource('printPdf', printPdf?.status === 'PASS'
              ? { status: 'captured', directory: 'automation/print-pdf/', report: printPdf.report?.path || 'automation/print-pdf/print-pdf-report.json', pdf: printPdf.pdf?.path || 'automation/print-pdf/rush-id-maker-4x6-print-proof.pdf', physicalPrinterStatus: printPdf.physicalPrinterStatus || 'PENDING_HIGHER_LEVEL_HARDWARE_GATE' }
              : { status: printPdf?.status === 'FAIL' ? 'collection failed' : 'empty', directory: 'automation/print-pdf/' });
          }
          if (!canceled) {
            const liveOk = live.status === 'PASS' && automationReport?.status === 'PASS';
            phase('UI_AUTOMATION', liveOk ? 'PASS' : 'FAIL', liveOk ? `Playwright Electron journey passed ${automationReport.steps.filter(item => item.status === 'PASS').length}/${automationReport.steps.length} mapped steps with isolated userData, screenshots, trace, safe interactions, and verified cleanup.` : 'Playwright Electron journey failed or its evidence report was incomplete.');
            const printPdf = automationReport?.artifacts?.printPdf;
            const pdfOk = liveOk && printPdf?.status === 'PASS' && Number(printPdf?.pageCount) === 1;
            phase('PDF_PRINT', pdfOk ? 'PASS' : 'FAIL', pdfOk ? 'Production 1800x1200 calibration raster passed Chromium Print-to-PDF with one exact 6x4-inch PDF page; physical Epson output remains a separate higher-level hardware gate.' : 'Print-to-PDF proof failed, was missing, or did not produce the expected one-page 6x4 PDF evidence.');
          }
        }
      }
    }

    if (options.fullRegression && !canceled) {
      const fullRegressionRunner = path.join(ROOT, 'tools', 'full-regression-v0.13.5.js');
      const full = await executeLogged(store, targeted.length + 3, 'Full historical regression', nodeExecutable, [fullRegressionRunner], onEvent, runner, { signal, timeoutMs: 20 * 60 * 1000 });
      commandResults.push(full);
      canceled = full.status === 'CANCELED' || signal?.aborted === true;
      if (!canceled) phase('FULL_REGRESSION', full.status, full.status === 'PASS' ? 'Complete historical suite passed.' : 'Complete historical suite failed.');
    }
  } else if (!setupOk) {
    phase('REGRESSION', 'BLOCKED', 'Blocked by SETUP failure.');
    phase('UI_AUTOMATION', 'BLOCKED', 'Blocked by SETUP failure.');
    phase('PDF_PRINT', 'BLOCKED', 'Blocked by SETUP failure.');
    if (options.fullRegression) phase('FULL_REGRESSION', 'BLOCKED', 'Blocked by SETUP failure.');
  }

  if (canceled) {
    if (!phases.some((item) => item.name === 'REGRESSION')) phase('REGRESSION', 'CANCELED', 'Operator canceled the active gate; remaining automation was not run.');
    if (!phases.some((item) => item.name === 'UI_AUTOMATION')) phase('UI_AUTOMATION', 'CANCELED', 'Not run after cancellation.');
    if (!phases.some((item) => item.name === 'PDF_PRINT')) phase('PDF_PRINT', 'CANCELED', 'Not run after cancellation.');
    if (options.fullRegression && !phases.some((item) => item.name === 'FULL_REGRESSION')) phase('FULL_REGRESSION', 'CANCELED', 'Not run after cancellation.');
  }

  let cleanupOk = true;
  try {
    fs.rmSync(store.tempDir, { recursive: true, force: true });
    cleanupOk = !fs.existsSync(store.tempDir);
  } catch {
    cleanupOk = false;
  }
  phase('CLEANUP', cleanupOk ? 'PASS' : 'FAIL', cleanupOk ? 'Only run-owned temporary fixture was removed and absence verified.' : 'Run-owned cleanup verification failed.');
  phase('REPORT', 'PASS', 'Versioned JSON/Markdown gate report and session manifest prepared.');

  const failed = phases.some((p) => p.status === 'FAIL');
  const blocked = phases.some((p) => p.status === 'BLOCKED');
  const wasCanceled = phases.some((p) => p.status === 'CANCELED');
  const initialOverallStatus = wasCanceled ? 'CANCELED' : (failed ? 'FAIL' : (blocked ? 'BLOCKED' : 'PENDING HUMAN'));
  const report = {
    schemaVersion: 4,
    project: 'Rush ID Maker',
    release,
    baseline,
    sessionId: store.sessionId,
    startedAt: store.startedAt,
    finishedAt: new Date().toISOString(),
    overallStatus: initialOverallStatus,
    phases,
    commandResults,
    pendingHuman: [],
    acceptanceChecks: [],
    protectedSource,
    runtime: {
      nodeExecutable: sanitizeText(nodeExecutable, ROOT),
      electron: process.versions.electron || null,
      automation: getAutomationCapability()
    },
    automation: fs.existsSync(path.join(store.dir, 'automation-report.json')) ? (() => { try { return JSON.parse(fs.readFileSync(path.join(store.dir, 'automation-report.json'), 'utf8')); } catch { return null; } })() : null
  };
  reconcileReport(report, store.dir);
  writeJsonAtomic(path.join(store.dir, 'gate-report.json'), report);
  writeMarkdownReport(store.dir, report);
  store.setSource('gateReport', { status: 'captured', file: 'gate-report.json', overallStatus: report.overallStatus });
  store.recordInteraction({ type: 'gate-finish', control: 'automatic-test-gate', stage: 'REPORT', result: report.overallStatus });
  store.finish(report.overallStatus);
  onEvent?.({ type: 'complete', report, sessionDir: store.dir });
  return { report, sessionDir: store.dir };
}

module.exports = { runCommand, executeLogged, runAutomaticGate, terminateProcessTree };
