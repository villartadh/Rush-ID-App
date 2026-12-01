const fs = require('fs');
const path = require('path');
const { ROOT, verifyProtectedSource, loadProtectedManifest } = require('./protected-contracts');
const { SessionStore } = require('./session-store');
const { sanitizeText, writeJsonAtomic } = require('./utils');
const { resolveNodeExecutable } = require('./runtime-tools');
const { getAutomationCapability } = require('./automation-runtime');
const { reconcileReport, writeMarkdownReport } = require('./gate-report');
const { executeLogged } = require('./gate-runner');

async function runAiPhotoUatGate(options = {}) {
  const packageJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const release = packageJson.version;
  const baseline = loadProtectedManifest().acceptedBaseline;
  const sessionRoot = options.sessionRoot || path.join(ROOT, '.ldc', 'sessions');
  const store = new SessionStore(sessionRoot, { release, baseline, sessionId: options.sessionId });
  const onEvent = options.onEvent;
  const runner = options.commandRunner;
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

  store.recordInteraction({ type: 'gate-start', control: 'ai-photo-uat-gate', stage: 'SETUP' });
  onEvent?.({ type: 'session', sessionId: store.sessionId, dir: store.dir, mode: 'AI_PHOTO_UAT' });
  onEvent?.({ type: 'runtime', nodeExecutable: sanitizeText(nodeExecutable, ROOT), electron: process.versions.electron || null });

  const protectedSource = verifyProtectedSource();
  const fixtureManifest = path.join(ROOT, 'tools', 'ldc', 'fixtures', 'ai-photo-uat', 'manifest.json');
  const setupFixture = path.join(store.tempDir, 'ai-photo-uat-run-owned-fixture.txt');
  fs.writeFileSync(setupFixture, 'owned-by-current-ai-uat-session', 'utf8');
  const setupOk = protectedSource.status === 'PASS' && fs.existsSync(fixtureManifest) && fs.readFileSync(setupFixture, 'utf8') === 'owned-by-current-ai-uat-session';
  phase('SETUP', setupOk ? 'PASS' : 'FAIL', setupOk
    ? `Protected baseline, v${release}, bundled seven-photo fixture manifest, and isolated run-owned storage verified.`
    : 'Protected source, fixture manifest, or run-owned storage validation failed.');

  let canceled = signal?.aborted === true;
  let automationReport = null;
  if (setupOk && !canceled) {
    const contractFile = path.join(ROOT, 'tests', 'ai-photo-uat-automation-v0.13.6.test.js');
    const contract = await executeLogged(store, 1, `v${release} seven-photo AI UAT automation contract`, nodeExecutable, [contractFile], onEvent, runner, { signal, timeoutMs: 2 * 60 * 1000 });
    commandResults.push(contract);
    canceled = contract.status === 'CANCELED' || signal?.aborted === true;
    phase('AI_UAT_CONTRACT', contract.status, contract.status === 'PASS'
      ? 'Seven bundled fixtures, expected classifications, hashes, focused plan, LDC control, and Playwright action contract passed.'
      : 'Seven-photo AI UAT automation contract failed.');

    if (!canceled && contract.status === 'PASS') {
      const capability = getAutomationCapability();
      if (!capability.supportedPlatform) {
        phase('AI_PHOTO_UAT', 'NOT APPLICABLE', capability.reason);
      } else if (!capability.ready) {
        phase('AI_PHOTO_UAT', 'BLOCKED', capability.reason);
      } else {
        const planPath = path.join(ROOT, 'tools', 'ldc', 'automation', `plan-ai-uat-v${release}.json`);
        const automationRunner = path.join(ROOT, 'tools', 'ldc', 'automation', 'playwright-electron-runner.js');
        const live = await executeLogged(store, 2, `v${release} seven-photo Step 2/YuNet AI UAT`, nodeExecutable,
          [automationRunner, '--session-dir', store.dir, '--plan', planPath], onEvent, runner,
          { signal, timeoutMs: 10 * 60 * 1000 });
        commandResults.push(live);
        canceled = live.status === 'CANCELED' || signal?.aborted === true;
        const automationReportPath = path.join(store.dir, 'automation-report.json');
        if (fs.existsSync(automationReportPath)) {
          try { automationReport = JSON.parse(fs.readFileSync(automationReportPath, 'utf8')); } catch {}
        }
        if (automationReport) {
          store.setSource('automationInteractions', { status: fs.existsSync(path.join(store.dir, 'automation', 'interactions.ndjson')) ? 'captured' : 'collection failed', file: 'automation/interactions.ndjson' });
          store.setSource('screenshots', { status: automationReport.artifacts?.screenshots?.length ? 'captured' : 'empty', directory: 'automation/ai-photo-uat/', count: automationReport.artifacts?.screenshots?.length || 0, visualReview: 'required' });
          store.setSource('playwrightTrace', automationReport.artifacts?.trace?.path ? { status: 'captured', file: automationReport.artifacts.trace.path, visualReview: 'required' } : { status: 'unavailable', reason: 'Trace was not produced.' });
          store.setSource('appRuntime', automationReport.artifacts?.appRuntimeLogs?.length ? { status: 'captured', directory: 'automation/app-runtime/', count: automationReport.artifacts.appRuntimeLogs.length } : { status: 'empty', directory: 'automation/app-runtime/' });
          store.setSource('aiPhotoUat', automationReport.artifacts?.aiPhotoUat?.status === 'PASS'
            ? { status: 'captured', directory: 'automation/ai-photo-uat/', report: automationReport.artifacts.aiPhotoUat.report?.path, uniqueCaseCount: automationReport.artifacts.aiPhotoUat.uniqueCaseCount, runCount: automationReport.artifacts.aiPhotoUat.runCount }
            : { status: 'collection failed', directory: 'automation/ai-photo-uat/' });
          store.setSource('printPdf', { status: 'not applicable', reason: 'Focused seven-photo AI UAT does not exercise printing.' });
        }
        if (!canceled) {
          const liveOk = live.status === 'PASS' && automationReport?.status === 'PASS' && automationReport?.artifacts?.aiPhotoUat?.status === 'PASS' && Number(automationReport?.artifacts?.aiPhotoUat?.uniqueCaseCount) === 7 && Number(automationReport?.artifacts?.aiPhotoUat?.runCount) === 8 && automationReport?.artifacts?.aiPhotoUat?.originalStable === true && Number(automationReport?.artifacts?.aiPhotoUat?.yuNetRunCount) === 8;
          phase('AI_PHOTO_UAT', liveOk ? 'PASS' : 'FAIL', liveOk
            ? `All seven representative Step 2/YuNet photo cases passed automatically; ${automationReport.artifacts.aiPhotoUat.runCount} total run(s) including the repeated reference case.`
            : 'One or more representative Step 2/YuNet AI photo cases failed, the report was incomplete, or the expected seven unique cases were not executed.');
        }
      }
    } else if (!canceled) {
      phase('AI_PHOTO_UAT', 'BLOCKED', 'Blocked by the seven-photo automation contract failure.');
    }
  } else if (!setupOk) {
    phase('AI_UAT_CONTRACT', 'BLOCKED', 'Blocked by SETUP failure.');
    phase('AI_PHOTO_UAT', 'BLOCKED', 'Blocked by SETUP failure.');
  }

  if (canceled) {
    if (!phases.some(item => item.name === 'AI_UAT_CONTRACT')) phase('AI_UAT_CONTRACT', 'CANCELED', 'Operator canceled the focused AI UAT.');
    if (!phases.some(item => item.name === 'AI_PHOTO_UAT')) phase('AI_PHOTO_UAT', 'CANCELED', 'Not run after cancellation.');
  }

  let cleanupOk = true;
  try {
    fs.rmSync(store.tempDir, { recursive: true, force: true });
    cleanupOk = !fs.existsSync(store.tempDir);
  } catch { cleanupOk = false; }
  phase('CLEANUP', cleanupOk ? 'PASS' : 'FAIL', cleanupOk ? 'Focused UAT run-owned temporary data was removed and absence verified.' : 'Focused UAT cleanup verification failed.');
  phase('REPORT', 'PASS', 'Focused AI UAT JSON/Markdown evidence report and session manifest prepared.');

  const failed = phases.some(p => p.status === 'FAIL');
  const blocked = phases.some(p => p.status === 'BLOCKED');
  const wasCanceled = phases.some(p => p.status === 'CANCELED');
  const initialOverallStatus = wasCanceled ? 'CANCELED' : (failed ? 'FAIL' : (blocked ? 'BLOCKED' : 'PENDING HUMAN'));
  const report = {
    schemaVersion: 4,
    mode: 'AI_PHOTO_UAT',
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
    runtime: { nodeExecutable: sanitizeText(nodeExecutable, ROOT), electron: process.versions.electron || null, automation: getAutomationCapability() },
    automation: automationReport
  };
  reconcileReport(report, store.dir);
  writeJsonAtomic(path.join(store.dir, 'gate-report.json'), report);
  writeMarkdownReport(store.dir, report);
  store.setSource('gateReport', { status: 'captured', file: 'gate-report.json', overallStatus: report.overallStatus, mode: report.mode });
  store.recordInteraction({ type: 'gate-finish', control: 'ai-photo-uat-gate', stage: 'REPORT', result: report.overallStatus });
  store.finish(report.overallStatus);
  onEvent?.({ type: 'complete', report, sessionDir: store.dir });
  return { report, sessionDir: store.dir };
}

module.exports = { runAiPhotoUatGate };
