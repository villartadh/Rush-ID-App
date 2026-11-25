const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const html = read('tools/ldc/index.html');
const renderer = read('tools/ldc/renderer.js');
const css = read('tools/ldc/styles.css');
const gate = read('tools/ldc/lib/gate-runner.js');
for (const text of ['OPERATOR STATUS','Test status','Current status','What is running','Result','Progress','What you should do','Plain-language updates only']) {
  assert(html.includes(text), `missing operator-facing LDC text: ${text}`);
}
assert(html.includes('Technical logs, commands, paths, process details, hashes, and test internals are captured automatically in the background for the evidence report and support archive.'), 'LDC must explain that technical evidence is retained in the background');
assert(!html.includes('<pre id="monitor"'), 'raw technical console must not be present in ordinary LDC UI');
assert(!html.includes('Gate monitor'), 'old engineering-console heading must be removed');
assert(renderer.includes("SETUP: 'Checking test setup'"));
assert(renderer.includes("UI_AUTOMATION: 'Testing the application automatically'"));
assert(renderer.includes("PDF_PRINT: 'Checking PDF print output'"));
assert(renderer.includes("CLEANUP: 'Cleaning temporary test data'"));
assert(renderer.includes("REPORT: 'Preparing the test report'"));
assert(!renderer.includes('event.nodeExecutable'), 'normal renderer must not expose Node executable/process path');
assert(!renderer.includes("event.stream.toUpperCase()"), 'normal renderer must not echo raw command streams');
assert(!renderer.includes("text.split(/\\r?\\n/).slice(-3)"), 'normal renderer must not echo raw technical command tails');
assert(renderer.includes("rawLine.startsWith('AUTOMATION_EVENT ')"), 'safe structured automation progress may still be parsed for operator progress');
assert(gate.includes("fs.writeFileSync(logPath"), 'full technical command evidence must still be written in the background');
assert(gate.includes('sanitizeText(result.stdout, ROOT)') && gate.includes('sanitizeText(result.stderr, ROOT)'), 'background technical evidence must remain sanitized');
assert(css.includes('.operatorMonitorGrid'));
assert(css.includes('@media (max-width: 920px)'));
console.log('PASS v0.12.82 LDC operator status: plain-language progress is shown while sanitized technical command evidence remains background-only.');
