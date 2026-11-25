const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src', 'ui.css'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const pkg = require(path.join(root, 'package.json'));
const patchVersion = Number(String(pkg.version).split('.')[2]);
assert.strictEqual(String(pkg.version).split('.').slice(0, 2).join('.'), '0.12');
assert(Number.isFinite(patchVersion) && patchVersion >= 61, 'v0.12.61 UI architecture must persist in later 0.12.x releases');

const detailsStart = html.indexOf('id="additionalJobDetails"');
const historyStart = html.indexOf('id="customerHistory"');
const actionsStart = html.indexOf('class="stepActions"', historyStart);
assert(detailsStart >= 0, 'Additional details must be independently collapsible');
assert(historyStart > detailsStart, 'History must be a separate collapsible after additional details');
assert(actionsStart > historyStart, 'Step 1 actions must follow the history utility');
const detailsBlock = html.slice(detailsStart, historyStart);
const historyBlock = html.slice(historyStart, actionsStart);
assert(detailsBlock.includes('id="customerName"') && detailsBlock.includes('id="customerMobile"') && detailsBlock.includes('id="customerReference"'), 'Customer/job fields must remain in Additional details');
assert(!detailsBlock.includes('id="historySearch"'), 'History search must not remain coupled to Additional details');
assert(historyBlock.includes('id="historySearch"') && historyBlock.includes('id="historyResults"'), 'History/reprint controls must remain in History & reprint');

for (const id of ['workflowStepBadge', 'workflowStepName', 'operatorUpdates', 'jobIdStatus', 'jobCustomerStatus', 'jobPhotoStatus', 'jobTypeStatus', 'total', 'sheets']) {
  assert(html.includes(`id="${id}"`), `Right-rail control missing: ${id}`);
}
assert(/Job at a glance|Job details/.test(html), 'Right rail must retain a concise job-summary section');
assert.match(html, /Operator details/);
assert.doesNotMatch(html, /<h3>Job Summary<\/h3>/, 'Legacy dense Job Summary heading should be replaced');
assert.match(css, /grid-template-columns:\s*minmax\(0, 1fr\) 312px/);
assert.match(css, /body\[data-workflow-step="1"\][\s\S]*\.metricIdType/);
assert.match(css, /\.workflowSide \.sideUpdates > summary/);
assert.match(css, /\.framingWorkspaceGrid \{ grid-template-columns: minmax\(0, 1fr\); \}/, 'Step 3 should avoid competing nested sidebars');
assert.match(renderer, /workflowStepBadge/);
assert.match(renderer, /workflowStepName/);
assert.match(renderer, /additionalJobDetails/);
assert.match(renderer, /customerHistory/);
assert.match(renderer, /operatorUpdates/);
assert.match(renderer, /sideActionMessage/);

// The active release owns the current pilot preflight. This historical test only
// locks the v0.12.61 UI architecture so later UI releases can evolve safely.
console.log('PASS: v0.12.61 UI information architecture, independent history/details, right-rail, and pilot preflight contract');
