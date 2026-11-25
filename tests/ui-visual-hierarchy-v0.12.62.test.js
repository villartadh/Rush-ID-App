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
assert(Number.isFinite(patchVersion) && patchVersion >= 62, 'v0.12.62 visual hierarchy must persist in later 0.12.x releases');

// The right rail must be task-first: current step before static job metadata.
const rail = html.slice(html.indexOf('<aside class="workflowSide'), html.indexOf('</aside>', html.indexOf('<aside class="workflowSide')) + 8);
assert(rail.indexOf('class="currentActionPanel sidePrimaryPanel"') >= 0, 'Task-first current-step panel is required');
assert(rail.indexOf('class="currentActionPanel sidePrimaryPanel"') < rail.indexOf('class="sideJobSummary"'), 'Current step must appear before job metadata');
assert(rail.includes('id="workflowStepHint"'), 'Current-step guidance text is required');
assert(rail.includes('class="sideIdentityList"'), 'Compact job identity rows are required');
assert(rail.includes('class="sidePackageFacts"'), 'Step-aware package facts are required');
assert(rail.includes('id="operatorUpdates"'), 'Technical/operator details must remain collapsible');

// Preserve the independent Step 1 disclosures introduced in v0.12.61.
const detailsStart = html.indexOf('id="additionalJobDetails"');
const historyStart = html.indexOf('id="customerHistory"');
assert(detailsStart >= 0 && historyStart > detailsStart, 'Additional details and History & reprint must remain independent');
assert(html.includes('History &amp; reprint'));

// Navigation/action hierarchy must distinguish backward/test actions from production actions.
for (const id of ['step2Back', 'step3Back', 'step4Back', 'testPrint']) {
  assert(new RegExp(`id="${id}"[^>]*class="[^"]*secondaryAction`).test(html), `${id} should use secondary action styling`);
}
assert(/id="printJob"[^>]*class="[^"]*primary/.test(html), 'Production Print remains primary');
assert(/id="autoFrame"[^>]*class="[^"]*primary/.test(html), 'Auto Frame remains the recommended Step 3 action');

// CSS contracts for hierarchy, progressive disclosure, and responsive right rail.
assert.match(css, /\.sidePrimaryPanel\s*\{/);
assert.match(css, /body\[data-workflow-step="1"\] \.sidePackageFacts,[\s\S]*body\[data-workflow-step="2"\] \.sidePackageFacts\s*\{ display: none; \}/);
assert.match(css, /\.sideIdentityRow\s*\{/);
assert.match(css, /\.packageFact\s*\{/);
assert.match(css, /\.framingCanvasControls #autoFrame/);
assert.match(css, /button\.secondaryAction/);
assert.match(css, /@media \(max-width: 1120px\)[\s\S]*\.workflowSide\s*\{[\s\S]*grid-template-columns/);

// Step guidance is controlled centrally and does not alter workflow semantics.
assert.match(renderer, /const stepHints = \{/);
assert.match(renderer, /workflowStepHint/);
assert.match(renderer, /1: "Choose the source photo/);
assert.match(renderer, /4: "Verify the final 4×6 output/);

console.log('PASS: v0.12.62 task-first right rail, action hierarchy, progressive disclosure and operator-efficiency UI contract');
