const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src', 'ui.css'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const pkg = require(path.join(root, 'package.json'));
const { runPreflight, EXPECTED } = require('../tools/pilot-preflight-v0.12.63.js');

const patchVersion = Number(String(pkg.version).split('.')[2]);
assert.strictEqual(String(pkg.version).split('.').slice(0, 2).join('.'), '0.12');
assert(Number.isFinite(patchVersion) && patchVersion >= 63, 'v0.12.63 Step 2/package UX must persist in later 0.12.x releases');
assert.strictEqual(EXPECTED.appVersion, '0.12.63');

// Execute the actual renderer action-state resolver in isolation so the exact
// Keep Original / Remove Background state matrix is covered by regression tests.
const fnMatch = renderer.match(/function getStep2PrimaryActionState\(\) \{[\s\S]*?\n\}/);
assert(fnMatch, 'Centralized Step 2 action-state resolver is required');
const context = {
  state: { backgroundChoice: 'keep', sourceImage: {}, backgroundBusy: false, processedImage: null, reviewAnalysisCompleted: false },
  workflow: { processing: false }
};
vm.createContext(context);
vm.runInContext(`${fnMatch[0]}; this.resolve = getStep2PrimaryActionState;`, context);
const resolve = () => context.resolve();
assert.deepStrictEqual(JSON.parse(JSON.stringify(resolve())), { label: 'Analyze Photo', disabled: false });
context.state.reviewAnalysisCompleted = true;
assert.deepStrictEqual(JSON.parse(JSON.stringify(resolve())), { label: 'Analyze Again', disabled: false });
context.state.backgroundChoice = 'remove';
assert.deepStrictEqual(JSON.parse(JSON.stringify(resolve())), { label: 'Remove Background', disabled: false });
context.state.processedImage = {};
assert.deepStrictEqual(JSON.parse(JSON.stringify(resolve())), { label: 'Reprocess Cutout', disabled: false });
context.state.backgroundBusy = true;
assert.deepStrictEqual(JSON.parse(JSON.stringify(resolve())), { label: 'Updating cutout…', disabled: true });
context.state.backgroundBusy = false;
context.workflow.processing = true;
assert.deepStrictEqual(JSON.parse(JSON.stringify(resolve())), { label: 'Processing locally…', disabled: true });
context.workflow.processing = false;
context.state.backgroundChoice = 'keep';
context.state.processedImage = null;
assert.deepStrictEqual(JSON.parse(JSON.stringify(resolve())), { label: 'Analyze Again', disabled: false });
context.state.sourceImage = null;
context.state.reviewAnalysisCompleted = false;
assert.deepStrictEqual(JSON.parse(JSON.stringify(resolve())), { label: 'Analyze Photo', disabled: true });

assert.match(renderer, /function syncStep2PrimaryAction\(\)/);
assert.match(renderer, /state\.reviewAnalysisCompleted = true;/);
assert.match(renderer, /syncBackgroundProcessingChoice\(\)[\s\S]{0,900}syncStep2PrimaryAction\(\);/);
assert.doesNotMatch(renderer, /\$\("autoProcess"\)\.textContent\s*=/, 'Step 2 primary CTA label must not be overwritten outside the central sync');
assert.doesNotMatch(renderer, /actionButton\.textContent\s*=/, 'Background-processing completion must not independently overwrite the Step 2 CTA');

// Frame & Package information architecture and compact builder.
assert(html.includes('Frame &amp; Package'), 'Step 3 navigation must describe framing and packaging');
assert(html.includes('id="packageBuilderTitle">Build the package</h3>'));
assert(html.includes('id="packageSummary" class="packageSummary empty"'));
assert(html.includes('id="jobPackageBreakdown"'));
assert(!html.includes('No package items yet.'), 'Stale package empty-state text must be removed');
assert.match(renderer, /uniqueSizes\.size > 1 \? "Mixed sizes"/);
assert.match(renderer, /function renderPackageSummary\(layout\)/);
assert.match(renderer, /Package not configured/);
assert.match(renderer, /packageBreakdownText\(\)/);
assert.match(css, /\.packageBuilderPanel\s*\{/);
assert.match(css, /\.packageItemRow\s*\{/);
assert.match(css, /\.packageMixStatus\s*\{/);

// Operator-first framing quality summary keeps telemetry available on demand.
assert.match(renderer, /Ready to print/);
assert.match(renderer, /Technical details/);
assert.match(css, /\.qualityQuickChecks\s*\{/);
assert.match(css, /\.qualityTechnical\s*\{/);

console.log('PASS: v0.12.63 Step 2 CTA state integrity, compact package workflow, mixed-package summary and quality progressive disclosure');
