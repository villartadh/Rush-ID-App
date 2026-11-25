let latestSessionDir = null;
let gateRunning = false;
let scaleRunning = false;
let launchRequestPending = false;
let evidenceOpened = false;
let visualReviewApproved = false;
let capturedVisualsAvailable = false;
let currentPhaseIndex = 0;
let currentPhaseCount = 6;
let gateMode = 'standard';
const activityItems = [];

const $ = (id) => document.getElementById(id);
function setText(id, value) { const el = $(id); if (el) el.textContent = value == null ? '—' : String(value); }
function statusClass(value) { return String(value || '').replace(/\s+/g, '-').toUpperCase(); }

const PHASE_LABELS = {
  SETUP: 'Checking test setup',
  REGRESSION: 'Checking previously accepted functions',
  UI_AUTOMATION: 'Testing the application automatically',
  PDF_PRINT: 'Checking PDF print output',
  FULL_REGRESSION: 'Running the complete regression suite',
  CLEANUP: 'Cleaning temporary test data',
  REPORT: 'Preparing the test report',
  AI_UAT_CONTRACT: 'Checking the seven-photo AI UAT setup',
  AI_PHOTO_UAT: 'Testing the seven AI photos'
};
const PHASE_MESSAGES = {
  SETUP: 'The test environment and protected source are being checked.',
  REGRESSION: 'Previously accepted behavior is being rechecked for regressions.',
  UI_AUTOMATION: 'Rush ID Maker is being operated automatically with isolated test data.',
  PDF_PRINT: 'The generated 4×6 PDF output is being checked for the expected geometry.',
  FULL_REGRESSION: 'The complete historical regression suite is being checked.',
  CLEANUP: 'Temporary files created by this test are being removed and verified.',
  REPORT: 'The final evidence report is being prepared.',
  AI_UAT_CONTRACT: 'The bundled UAT photos, expected results, hashes, and automation contract are being checked.',
  AI_PHOTO_UAT: 'Rush ID Maker is loading each representative portrait, running local YuNet face detection, and checking the Step 2 AI result automatically.'
};

function renderActivity() {
  const list = $('operatorActivityList');
  if (!list) return;
  list.replaceChildren(...activityItems.slice(-8).reverse().map((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    return li;
  }));
}
function operatorUpdate(text) {
  if (!text) return;
  activityItems.push(text);
  while (activityItems.length > 20) activityItems.shift();
  renderActivity();
}
function setProgress(percent) {
  const bounded = Math.max(0, Math.min(100, Number(percent) || 0));
  const bar = $('operatorProgressBar');
  if (bar) bar.style.width = `${bounded}%`;
  setText('operatorProgressText', `${Math.round(bounded)}%`);
}
function operatorState({ status, running, result, nextAction, progress } = {}) {
  if (status != null) setText('operatorCurrentStatus', status);
  if (running != null) setText('operatorRunning', running);
  if (result != null) setText('operatorResult', result);
  if (nextAction != null) setText('operatorNextAction', nextAction);
  if (progress != null) setProgress(progress);
}
function friendlyResult(status) {
  const value = String(status || '').toUpperCase();
  if (value === 'PASS' || value === 'READY FOR ACCEPTANCE') return 'Completed successfully';
  if (value === 'PENDING HUMAN') return 'Automatic checks completed; operator review remains';
  if (value === 'FAIL') return 'A problem was found';
  if (value === 'BLOCKED') return 'Testing could not continue';
  if (value === 'CANCELED') return 'Test canceled';
  if (value === 'NOT APPLICABLE') return 'Not required on this computer';
  return value || 'In progress';
}
function friendlyNextAction(status) {
  const value = String(status || '').toUpperCase();
  if (value === 'FAIL' || value === 'BLOCKED') return 'Open the evidence report or create a support archive for diagnosis.';
  if (value === 'CANCELED') return 'Run the test again when you are ready.';
  if (value === 'PENDING HUMAN') return 'Review the captured visuals and complete only the remaining operator checks.';
  if (value === 'READY FOR ACCEPTANCE') return 'The release owner can review the evidence and make the acceptance decision.';
  return 'Please wait until the current test finishes.';
}
function phaseProgress(name) {
  const standard = ['SETUP','REGRESSION','UI_AUTOMATION','PDF_PRINT','FULL_REGRESSION','CLEANUP','REPORT'];
  const aiUat = ['SETUP','AI_UAT_CONTRACT','AI_PHOTO_UAT','CLEANUP','REPORT'];
  const order = gateMode === 'ai-uat' ? aiUat : standard;
  const filtered = gateMode === 'standard' && gateRunning && currentPhaseCount === 6 ? order.filter(x => x !== 'FULL_REGRESSION') : order;
  const idx = Math.max(0, filtered.indexOf(name));
  return Math.round(((idx + 0.5) / Math.max(1, filtered.length)) * 100);
}
function updateBusyControls() {
  const controlledBusy = gateRunning || scaleRunning;
  ['runAutomatic','runAiUat','runTargeted','runFull','verifyBaseline','launchApp','testScale100','testScale125','testScale150','testScaleAll','restoreScaleNow'].forEach((id) => {
    const el = $(id); if (el) el.disabled = controlledBusy;
  });
  $('cancelGate').disabled = !gateRunning;
  $('cancelScaleTest').disabled = !scaleRunning;
  if (controlledBusy) { $('supportArchive').disabled = true; $('reviewVisuals').disabled = true; }
}
function busy(state) {
  gateRunning = state;
  updateBusyControls();
}
function scalingBusy(state) {
  scaleRunning = state;
  updateBusyControls();
}

async function refresh() {
  const data = await window.ldc.getStatus();
  setText('releaseLine', `${data.candidate} — ${data.candidateName}`);
  setText('baseline', data.acceptedBaseline);
  setText('candidate', `${data.candidate} — ${data.candidateName}`);
  setText('protectedStatus', data.protectedSource.status);
  setText('protectedDetail', `${data.protectedSource.unchangedFileCount} unchanged baseline files · ${data.protectedSource.authorizedChangeCount} scoped changes · ${data.protectedSource.failureCount} failures`);
  setText('automationStatus', data.automationCapability.ready ? 'READY' : (data.automationCapability.supportedPlatform ? 'SETUP REQUIRED' : 'WINDOWS ONLY'));
  setText('automationDetail', data.automationCapability.ready ? 'Automatic application testing is ready.' : 'Automatic application testing needs preparation on this computer.');
  const scaling = data.displayScalingCapability;
  setText('displayScaleCurrent', scaling?.current?.percent ? `${scaling.current.percent}%` : (scaling?.supportedPlatform ? 'Unavailable' : 'Windows only'));
  if (!scaling?.ready) setText('displayScaleDetail', scaling?.supportedPlatform ? 'Native scaling automation is not ready on this computer.' : 'Native scaling automation runs on the Windows reference machine.');
  const rows = $('gateRows');
  rows.replaceChildren(...data.gates.map(([gate, decision, status, detail]) => {
    const tr = document.createElement('tr');
    for (const value of [gate, decision]) { const td = document.createElement('td'); td.textContent = value; tr.appendChild(td); }
    const statusTd = document.createElement('td');
    const badge = document.createElement('span'); badge.className = `status ${statusClass(status)}`; badge.textContent = status; statusTd.appendChild(badge); tr.appendChild(statusTd);
    const detailTd = document.createElement('td'); detailTd.textContent = detail; tr.appendChild(detailTd);
    return tr;
  }));
}

async function refreshDisplayScaling() {
  const data = await window.ldc.getDisplayScaling();
  const current = data.current?.percent;
  setText('displayScaleCurrent', current ? `${current}%` : 'Unavailable');
  return data;
}

function scaleResultLabel(status) {
  const value = String(status || '').toUpperCase();
  if (value === 'PASS') return 'Completed successfully';
  if (value === 'BLOCKED') return 'Blocked on this display';
  if (value === 'CANCELED') return 'Canceled; restoration attempted';
  if (value === 'FAIL') return 'A problem was found';
  return value || 'In progress';
}

async function runScaleTargets(targets) {
  if (gateRunning || scaleRunning) return;
  const before = await refreshDisplayScaling();
  setText('displayScaleOriginal', before.current?.percent ? `${before.current.percent}%` : 'Unknown');
  setText('displayScaleResult', 'In progress');
  setText('displayScaleStage', `Preparing ${targets.map(x => `${x}%`).join(' / ')} test`);
  setText('displayScaleDetail', 'Checking that every requested scale and the original restore setting are selectable.');
  scalingBusy(true);
  operatorState({ status: 'Testing display scaling', running: 'Checking Windows display settings', result: 'In progress', nextAction: 'Please wait. Do not change Windows display settings during this test.', progress: 4 });
  operatorUpdate(`Display scaling test requested for ${targets.map(x => `${x}%`).join(', ')}. Original setting will be restored.`);
  const result = await window.ldc.runDisplayScaling({ targets });
  scalingBusy(false);
  await refreshDisplayScaling();
  if (!result.ok) {
    if (result.sessionDir) {
      latestSessionDir = result.sessionDir;
      setText('evidencePath', result.sessionDir);
      $('openEvidence').disabled = false;
    }
    setText('displayScaleResult', 'Failed');
    setText('displayScaleStage', 'Scaling test did not complete');
    setText('displayScaleDetail', result.error || 'Evidence contains the technical reason.');
    operatorState({ status: 'Scaling test stopped', running: 'Nothing is running', result: 'A problem was found', nextAction: 'Confirm your original Windows scale is restored. If not, click Restore Original Scale.', progress: 100 });
    operatorUpdate('Display scaling test stopped. Restoration was attempted automatically.');
    return;
  }
  latestSessionDir = result.sessionDir;
  setText('sessionId', result.report.sessionId);
  setText('sessionResult', result.report.overallStatus);
  setText('evidencePath', result.sessionDir);
  $('openEvidence').disabled = false;
  const visualCount = Number(result.report.visualFiles?.length || 0);
  capturedVisualsAvailable = visualCount > 0;
  evidenceOpened = false;
  visualReviewApproved = false;
  setText('visualReviewStatus', visualCount ? 'Not reviewed' : 'No visuals captured');
  $('reviewVisuals').disabled = true;
  $('supportArchive').disabled = visualCount > 0;
  setText('displayScaleResult', scaleResultLabel(result.report.overallStatus));
  setText('displayScaleStage', `Scaling test ${result.report.overallStatus}`);
  const restored = result.report.restore?.status === 'PASS';
  setText('displayScaleDetail', restored
    ? `Original Windows scale ${result.report.original?.percent}% was restored and verified. Open the evidence folder to review the per-scale screenshots.`
    : `Original scale restoration was not verified. Click Restore Original Scale before doing anything else.`);
  operatorState({ status: 'Display scaling test finished', running: 'Nothing is running', result: scaleResultLabel(result.report.overallStatus), nextAction: restored ? 'Open the evidence folder and review the 100%/125%/150% screenshots.' : 'Click Restore Original Scale now.', progress: 100 });
  operatorUpdate(restored ? `Display scaling finished and restored ${result.report.original?.percent}%.` : 'Display scaling finished but restoration was not verified.');
}

async function runGate(fullRegression, automaticJourney = false) {
  gateMode = 'standard';
  busy(true);
  currentPhaseCount = fullRegression ? 7 : 6;
  currentPhaseIndex = 0;
  const starting = automaticJourney ? 'Starting the one-click automatic test' : (fullRegression ? 'Starting the full engineering test' : 'Starting the engineering test');
  $('gateSummary').textContent = starting;
  setText('sessionResult', 'STARTING');
  setText('automationResult', automaticJourney ? 'STARTING' : 'Not requested');
  setText('printPdfResult', automaticJourney ? 'STARTING' : 'Not requested');
  setText('visualReviewStatus', 'Not reviewed');
  visualReviewApproved = false;
  evidenceOpened = false;
  operatorState({ status: 'Starting test', running: 'Preparing', result: 'In progress', nextAction: 'Please wait. The test will run automatically.', progress: 3 });
  operatorUpdate(starting + '.');
  const result = await window.ldc.runGate({ fullRegression, automaticJourney });
  busy(false);
  if (!result.ok) {
    if (result.sessionDir) {
      latestSessionDir = result.sessionDir;
      setText('evidencePath', result.sessionDir);
      $('openEvidence').disabled = false;
    }
    $('gateSummary').textContent = 'The test did not complete successfully.';
    setText('sessionResult', 'FAIL');
    operatorState({ status: 'Test stopped', running: 'Nothing is running', result: 'A problem was found', nextAction: 'Open the evidence report or create a support archive for diagnosis.' });
    operatorUpdate('The test stopped before completion. Technical details were saved in the evidence report.');
    return;
  }
  latestSessionDir = result.sessionDir;
  setText('sessionId', result.report.sessionId);
  setText('sessionResult', result.report.overallStatus);
  setText('evidencePath', result.sessionDir);
  $('openEvidence').disabled = false;
  const automation = result.report.automation;
  capturedVisualsAvailable = Boolean(automation?.artifacts?.screenshots?.length || automation?.artifacts?.trace?.path);
  setText('automationResult', automation ? `${automation.status} · ${automation.steps?.filter(step => step.status === 'PASS').length || 0}/${automation.steps?.length || 0} checks` : 'Not run');
  const printPdf = automation?.artifacts?.printPdf;
  setText('printPdfResult', printPdf ? `${printPdf.status} · ${printPdf.pageCount || 0} page(s) · physical printer is a separate gate` : 'Not run');
  $('reviewVisuals').disabled = !capturedVisualsAvailable || !evidenceOpened;
  $('supportArchive').disabled = capturedVisualsAvailable && !visualReviewApproved;
  $('gateSummary').textContent = friendlyResult(result.report.overallStatus);
  operatorState({ status: 'Test finished', running: 'Nothing is running', result: friendlyResult(result.report.overallStatus), nextAction: friendlyNextAction(result.report.overallStatus), progress: 100 });
  operatorUpdate(`Test finished: ${friendlyResult(result.report.overallStatus)}.`);
  await refresh();
}

async function runAiPhotoUat() {
  gateMode = 'ai-uat';
  busy(true);
  currentPhaseCount = 5;
  currentPhaseIndex = 0;
  $('gateSummary').textContent = 'Starting the seven-photo AI UAT';
  setText('sessionResult', 'STARTING');
  setText('automationResult', 'AI UAT STARTING');
  setText('printPdfResult', 'Not requested');
  setText('visualReviewStatus', 'Not reviewed');
  visualReviewApproved = false;
  evidenceOpened = false;
  capturedVisualsAvailable = false;
  operatorState({ status: 'Starting AI photo UAT', running: 'Preparing seven representative photos', result: 'In progress', nextAction: 'Please wait. The UAT will run automatically; do not operate the Rush ID Maker test window.', progress: 3 });
  operatorUpdate('Starting the dedicated seven-photo AI UAT.');
  const result = await window.ldc.runAiPhotoUat();
  busy(false);
  if (!result.ok) {
    if (result.sessionDir) {
      latestSessionDir = result.sessionDir;
      setText('evidencePath', result.sessionDir);
      $('openEvidence').disabled = false;
    }
    $('gateSummary').textContent = 'The seven-photo AI UAT did not complete successfully.';
    setText('sessionResult', 'FAIL');
    setText('automationResult', 'AI UAT failed');
    operatorState({ status: 'AI photo UAT stopped', running: 'Nothing is running', result: 'A problem was found', nextAction: 'Open the evidence report or create a support archive after visual review.' });
    operatorUpdate('The seven-photo AI UAT stopped before successful completion.');
    return;
  }
  latestSessionDir = result.sessionDir;
  setText('sessionId', result.report.sessionId);
  setText('sessionResult', result.report.overallStatus);
  setText('evidencePath', result.sessionDir);
  $('openEvidence').disabled = false;
  const automation = result.report.automation;
  const uat = automation?.artifacts?.aiPhotoUat;
  capturedVisualsAvailable = Boolean(automation?.artifacts?.screenshots?.length || automation?.artifacts?.trace?.path);
  setText('automationResult', uat ? `${uat.status} · ${uat.uniqueCaseCount || 0}/7 cases · ${uat.runCount || 0} run(s)` : 'AI UAT report unavailable');
  setText('printPdfResult', 'Not requested · focused AI UAT only');
  $('reviewVisuals').disabled = !capturedVisualsAvailable || !evidenceOpened;
  $('supportArchive').disabled = capturedVisualsAvailable && !visualReviewApproved;
  $('gateSummary').textContent = uat?.status === 'PASS' ? 'Seven-photo AI UAT completed successfully.' : friendlyResult(result.report.overallStatus);
  operatorState({ status: 'AI photo UAT finished', running: 'Nothing is running', result: uat?.status === 'PASS' ? '7/7 representative cases passed' : friendlyResult(result.report.overallStatus), nextAction: capturedVisualsAvailable ? 'Open the evidence folder, review the captured UAT screenshots, then approve visual evidence.' : friendlyNextAction(result.report.overallStatus), progress: 100 });
  operatorUpdate(uat?.status === 'PASS' ? 'Seven-photo AI UAT finished: all representative cases passed.' : `AI photo UAT finished: ${friendlyResult(result.report.overallStatus)}.`);
  await refresh();
}

window.ldc.onGateEvent((event) => {
  if (event.type === 'session') {
    latestSessionDir = event.dir;
    setText('sessionId', event.sessionId);
    setText('sessionResult', 'RUNNING');
    setText('evidencePath', event.dir);
    $('openEvidence').disabled = false;
    operatorUpdate('A new evidence session was created for this test.');
  }
  if (event.type === 'runtime') {
    operatorUpdate('The test environment is ready.');
  }
  if (event.type === 'phase') {
    const label = PHASE_LABELS[event.name] || 'Running verification';
    const message = PHASE_MESSAGES[event.name] || 'The current verification step is running.';
    $('gateSummary').textContent = `${label}: ${friendlyResult(event.status)}`;
    if (event.name === 'PDF_PRINT') setText('printPdfResult', friendlyResult(event.status));
    if (event.status === 'PASS' || event.status === 'NOT APPLICABLE') {
      currentPhaseIndex += 1;
      operatorUpdate(`${label} completed.`);
    } else if (event.status === 'FAIL' || event.status === 'BLOCKED' || event.status === 'CANCELED') {
      operatorUpdate(`${label} did not complete successfully.`);
    } else {
      operatorUpdate(`${label} started.`);
    }
    operatorState({
      status: event.status === 'FAIL' ? 'Problem found' : (event.status === 'BLOCKED' ? 'Testing blocked' : label),
      running: label,
      result: friendlyResult(event.status),
      nextAction: (event.status === 'FAIL' || event.status === 'BLOCKED') ? 'Wait for the report, then use the support archive for diagnosis.' : message,
      progress: event.status === 'PASS' ? Math.min(96, phaseProgress(event.name) + 8) : phaseProgress(event.name)
    });
  }
  if (event.type === 'command-output') {
    const text = String(event.text || '').trim();
    if (!text) return;
    for (const rawLine of text.split(/\r?\n/)) {
      if (!rawLine.startsWith('AUTOMATION_EVENT ')) continue;
      try {
        const payload = JSON.parse(rawLine.slice('AUTOMATION_EVENT '.length));
        if (payload.type === 'automation-step-start') {
          $('automationStepSummary').textContent = `Testing the application: ${payload.name}`;
          operatorState({ status: 'Testing the application', running: payload.name, result: 'In progress', nextAction: 'Please wait. Do not operate the automated Rush ID Maker window.' });
        }
        if (payload.type === 'automation-step-end') {
          $('automationStepSummary').textContent = `${friendlyResult(payload.status)}: ${payload.name}`;
        }
        if (payload.type === 'ai-photo-uat-case') {
          const ordinal = String(payload.id || '').match(/(\d+)$/)?.[1] || '?';
          $('automationStepSummary').textContent = `${payload.id}: ${payload.name} — ${friendlyResult(payload.status)}`;
          const numeric = Number(ordinal);
          const progress = Number.isFinite(numeric) ? 36 + Math.min(48, Math.round(((numeric + 1) / 7) * 48)) : undefined;
          operatorState({ status: 'Testing the seven AI photos', running: `${payload.id} · ${payload.name}`, result: payload.status === 'PASS' ? `${payload.observedStatus} matched expected ${payload.expectedStatus}` : 'A UAT case did not match', nextAction: payload.status === 'PASS' ? 'Please wait. The remaining representative photos will run automatically.' : 'Wait for the focused UAT report; do not promote this candidate.', progress });
          operatorUpdate(`${payload.id} ${payload.name}: ${payload.status}.`);
        }
        if (payload.type === 'automation-finish') {
          const total = Number(payload.passed || 0) + Number(payload.failed || 0) + Number(payload.blocked || 0);
          $('automationStepSummary').textContent = `${friendlyResult(payload.status)} · ${payload.passed || 0}/${total || 0} checks completed successfully`;
          operatorUpdate(`Automatic application testing finished: ${friendlyResult(payload.status)}.`);
        }
      } catch {}
    }
  }
  if (event.type === 'command-control') {
    operatorUpdate(event.reason === 'timeout' ? 'A test step took too long and was stopped.' : 'The active test is being canceled.');
  }
  if (event.type === 'command-end' && (event.status === 'FAIL' || event.status === 'CANCELED')) {
    operatorUpdate(event.status === 'FAIL' ? 'A verification step reported a problem. Details were saved in the evidence report.' : 'A verification step was canceled.');
  }
});

window.ldc.onDisplayScaleEvent((event) => {
  if (event.type === 'session') {
    latestSessionDir = event.dir;
    setText('sessionId', event.sessionId);
    setText('evidencePath', event.dir);
  }
  if (event.type !== 'scale-event') return;
  if (event.stage === 'PREFLIGHT') {
    setText('displayScaleStage', 'Checking available Windows scales');
    setText('displayScaleDetail', event.message);
    operatorState({ status: 'Preparing display test', running: 'Checking Windows display settings', result: 'In progress', nextAction: 'Please wait. No display scale has been changed yet.', progress: 7 });
  }
  if (event.stage === 'TARGET') {
    const progress = event.count ? Math.round(((Number(event.index || 1) - (event.status === 'PASS' ? 0 : 0.5)) / event.count) * 78) : 20;
    setText('displayScaleStage', event.targetPercent ? `Testing ${event.targetPercent}%` : 'Testing display scaling');
    setText('displayScaleDetail', event.message);
    if (event.targetPercent) setText('displayScaleCurrent', `${event.targetPercent}%`);
    operatorState({ status: event.status === 'PASS' ? `${event.targetPercent}% passed` : `Testing ${event.targetPercent}%`, running: `Display scale ${event.targetPercent}%`, result: event.status === 'PASS' ? 'Completed successfully' : 'In progress', nextAction: 'Please wait. The original Windows scale will be restored automatically.', progress: Math.max(10, Math.min(88, progress)) });
    if (event.status === 'PASS') operatorUpdate(`${event.targetPercent}% display checks passed.`);
  }
  if (event.stage === 'WINDOW_AUTOMATION') {
    const role = event.role === 'APP' ? 'Rush ID Maker' : 'LDC';
    setText('displayScaleStage', event.status === 'PASS' ? `${role} native window verified` : `Checking ${role} native window`);
    setText('displayScaleDetail', event.message);
    operatorState({
      status: event.status === 'PASS' ? `${role} window verified` : `Checking ${role}`,
      running: event.status === 'PASS' ? `Capturing ${role} through Windows Graphics Capture` : `Microsoft UI Automation verification`,
      result: event.status === 'PASS' ? 'Native window evidence ready' : (event.status === 'FAIL' ? 'Native window evidence failed' : 'In progress'),
      nextAction: event.status === 'PASS' ? 'Please wait. WGC evidence is captured without requiring foreground focus.' : 'Please wait while the exact application window is verified.'
    });
    if (event.status === 'PASS') operatorUpdate(`${role} native window verified at ${event.targetPercent}%.`);
    if (event.status === 'FAIL') operatorUpdate(`${role} native window evidence failed at ${event.targetPercent}%; this scale cannot pass.`);
  }
  if (event.stage === 'FOREGROUND') {
    const role = event.role === 'APP' ? 'Rush ID Maker' : 'LDC';
    setText('displayScaleStage', event.status === 'PASS' ? `${role} visible in front` : `Showing ${role} in front`);
    setText('displayScaleDetail', event.message);
    operatorState({
      status: event.status === 'PASS' ? `${role} foreground verified` : `Showing ${role}`,
      running: event.status === 'PASS' ? `Observe ${role} at ${event.targetPercent}%` : `Bringing ${role} to the foreground`,
      result: event.status === 'PASS' ? 'Visible foreground confirmed' : (event.status === 'FAIL' ? 'Foreground verification failed' : 'In progress'),
      nextAction: event.status === 'PASS' ? `Look at ${role} now. The test will continue automatically.` : 'Please do not click another window while foreground verification is running.'
    });
    if (event.status === 'PASS') operatorUpdate(`${role} is visibly in front at ${event.targetPercent}%.`);
    if (event.status === 'FAIL') operatorUpdate(`${role} could not be verified in front at ${event.targetPercent}%; this scale cannot pass.`);
  }
  if (event.stage === 'RESTORE') {
    setText('displayScaleStage', event.status === 'PASS' ? 'Original Windows scale restored' : 'Restoring original Windows scale');
    setText('displayScaleDetail', event.message);
    operatorState({ status: event.status === 'PASS' ? 'Original scale restored' : 'Restoring display setting', running: event.status === 'PASS' ? 'Nothing is running' : 'Restoring Windows display scale', result: event.status === 'PASS' ? 'Completed successfully' : 'In progress', nextAction: event.status === 'PASS' ? 'Review the captured scaling evidence.' : 'Please wait until restoration finishes.', progress: event.status === 'PASS' ? 98 : 92 });
    operatorUpdate(event.message);
  }
  if (event.stage === 'ERROR') {
    setText('displayScaleStage', 'Display scaling problem');
    setText('displayScaleDetail', event.message);
    operatorUpdate('A display-scaling step reported a problem. Restoration will still be attempted.');
  }
});
window.ldc.onDisplayScaleRunning(({ running }) => scalingBusy(Boolean(running)));

window.ldc.onGateRunning(({ running }) => busy(Boolean(running)));
window.ldc.onAutoLaunchResult((result) => {
  operatorUpdate(result.ok ? 'Rush ID Maker launch/focus requested by the single launcher.' : 'Rush ID Maker could not be opened. See the evidence report if the problem continues.');
});

$('refreshStatus').addEventListener('click', refresh);
$('verifyBaseline').addEventListener('click', async () => {
  busy(true); const result = await window.ldc.verifyBaseline(); busy(false);
  $('gateSummary').textContent = result.status === 'PASS' ? 'Protected source check completed successfully.' : 'Protected source check found a problem.';
  operatorState({ status: 'Protected source checked', running: 'Nothing is running', result: result.status === 'PASS' ? 'Completed successfully' : 'A problem was found', nextAction: result.status === 'PASS' ? 'You may continue with testing.' : 'Do not promote this candidate. Create a support report for diagnosis.' });
  operatorUpdate(result.status === 'PASS' ? 'Protected source check completed successfully.' : 'Protected source check found a problem.');
});
$('runAutomatic').addEventListener('click', () => runGate(false, true));
$('runAiUat').addEventListener('click', () => runAiPhotoUat());
$('runTargeted').addEventListener('click', () => runGate(false, false));
$('runFull').addEventListener('click', () => runGate(true, true));
$('cancelGate').addEventListener('click', async () => {
  if (!gateRunning) return;
  operatorState({ status: 'Canceling test', running: 'Stopping safely', result: 'In progress', nextAction: 'Please wait while the active test is stopped safely.' });
  operatorUpdate('Cancel requested. The active test is stopping safely.');
  const result = await window.ldc.cancelGate();
  if (!result.ok) operatorUpdate('The cancel request could not be completed.');
});
$('testScale100').addEventListener('click', () => runScaleTargets([100]));
$('testScale125').addEventListener('click', () => runScaleTargets([125]));
$('testScale150').addEventListener('click', () => runScaleTargets([150]));
$('testScaleAll').addEventListener('click', () => runScaleTargets([100,125,150]));
$('cancelScaleTest').addEventListener('click', async () => {
  if (!scaleRunning) return;
  setText('displayScaleStage', 'Canceling scaling test');
  setText('displayScaleDetail', 'Stopping safely and restoring the original Windows scale.');
  operatorUpdate('Cancel requested for display scaling. Original scale restoration remains mandatory.');
  await window.ldc.cancelDisplayScaling();
});
$('restoreScaleNow').addEventListener('click', async () => {
  setText('displayScaleStage', 'Restoring original Windows scale');
  setText('displayScaleDetail', 'Using the saved recovery record from the current or interrupted scaling session.');
  const result = await window.ldc.restoreDisplayScaling();
  await refreshDisplayScaling();
  setText('displayScaleResult', result.ok ? 'Original scale restored' : 'Restore failed');
  setText('displayScaleStage', result.ok ? 'Restore completed' : 'Restore needs attention');
  setText('displayScaleDetail', result.ok ? 'The saved original Windows scale has been restored or no recovery was required.' : (result.error || 'Open the evidence report and restore Windows scaling manually if necessary.'));
  operatorUpdate(result.ok ? 'Original display scaling recovery completed.' : 'Original display scaling recovery could not be verified.');
});

$('clearMonitor').addEventListener('click', () => {
  activityItems.length = 0;
  activityItems.push('Status history cleared. Technical evidence files were not changed.');
  renderActivity();
});
$('openEvidence').addEventListener('click', async () => {
  if (!latestSessionDir) return;
  await window.ldc.openPath(latestSessionDir);
  evidenceOpened = true;
  if (!gateRunning) $('reviewVisuals').disabled = !capturedVisualsAvailable;
  operatorUpdate('Evidence folder opened for local review.');
});
$('reviewVisuals').addEventListener('click', async () => {
  if (!latestSessionDir || gateRunning || !evidenceOpened) return;
  const confirmed = window.confirm('Confirm that you reviewed the captured screenshots/trace for private pixels. This attestation allows visual evidence into the support archive.');
  if (!confirmed) return;
  const result = await window.ldc.reviewVisuals(latestSessionDir);
  if (!result.ok) { operatorUpdate('Visual review could not be recorded. See the evidence report for details.'); return; }
  visualReviewApproved = true;
  setText('visualReviewStatus', `APPROVED · ${result.review.visualFileCount} visual file(s)`);
  $('supportArchive').disabled = false;
  operatorUpdate('Visual evidence review approved. The support archive can now be created.');
});

$('supportArchive').addEventListener('click', async () => {
  if (!latestSessionDir || gateRunning) return;
  operatorState({ status: 'Preparing support archive', running: 'Packaging reviewed evidence', result: 'In progress', nextAction: 'Please wait until the support archive is ready.' });
  operatorUpdate('Preparing the sanitized support archive.');
  const result = await window.ldc.createSupportArchive(latestSessionDir);
  if (!result.ok) {
    operatorUpdate('The support archive could not be created. The evidence report contains the technical reason.');
    setText('supportPath', 'BLOCKED — see evidence report');
    operatorState({ status: 'Support archive blocked', running: 'Nothing is running', result: 'A problem was found', nextAction: 'Open the evidence report and review the recorded issue.' });
    return;
  }
  setText('supportPath', result.outputPath);
  operatorState({ status: 'Support archive ready', running: 'Nothing is running', result: 'Completed successfully', nextAction: 'You may send the support ZIP and its checksum for review.' });
  operatorUpdate('Support archive created successfully.');
});
$('launchApp').addEventListener('click', async () => {
  if (launchRequestPending || gateRunning || scaleRunning) return;
  launchRequestPending = true;
  const button = $('launchApp');
  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = 'Launching…';
  operatorUpdate('Single-click Launch / Focus request sent.');
  try {
    const result = await window.ldc.launchApp();
    operatorUpdate(result.ok ? 'Rush ID Maker launch/focus requested.' : 'Rush ID Maker could not be opened.');
  } finally {
    setTimeout(() => {
      launchRequestPending = false;
      button.textContent = originalLabel;
      button.disabled = gateRunning;
    }, 900);
  }
});

const SAFE_KEYS = new Set(['Escape','Tab','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown',' ']);
function safeControlId(target) {
  const el = target?.closest?.('button,input,select,summary,a,[role]') || target;
  if (!el || !el.tagName) return 'unknown';
  return el.id || el.getAttribute('aria-label') || el.getAttribute('role') || el.tagName.toLowerCase();
}
document.addEventListener('click', (event) => {
  if (!gateRunning) return;
  window.ldc.recordInteraction({ type: 'control-activation', control: safeControlId(event.target), x: Math.round(event.clientX), y: Math.round(event.clientY) });
}, true);
document.addEventListener('focusin', (event) => {
  if (!gateRunning) return;
  window.ldc.recordInteraction({ type: 'focus-change', control: safeControlId(event.target) });
}, true);
document.addEventListener('keydown', (event) => {
  if (!gateRunning) return;
  window.ldc.recordInteraction({ type: 'keyboard', control: safeControlId(event.target), key: SAFE_KEYS.has(event.key) ? event.key : '<PRINTABLE-KEY-REDACTED>' });
}, true);

refresh().catch(() => {
  operatorState({ status: 'Status unavailable', running: 'Nothing is running', result: 'A problem was found', nextAction: 'Restart the LDC. If the problem continues, create a support report.' });
  operatorUpdate('LDC status could not be loaded. Technical details were retained in the background.');
});
