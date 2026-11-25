const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const pkg = require(path.join(root, 'package.json'));
const { runPreflight, EXPECTED } = require('../tools/pilot-preflight-v0.12.64.js');

const patchVersion = Number(String(pkg.version).split('.')[2]);
assert.strictEqual(String(pkg.version).split('.').slice(0, 2).join('.'), '0.12');
assert(patchVersion >= 64, 'v0.12.64-or-newer package version expected');
assert.strictEqual(EXPECTED.appVersion, '0.12.64');
assert(fs.existsSync(path.join(root, 'tools', 'pilot-preflight-v0.12.64.js')), 'v0.12.64 preflight tool must remain available');

// Diagnostic Monitor must start collapsed but remain available and live.
assert.match(html, /<body class="monitorCollapsed">/);
assert.match(html, /id="toggleDiagnostics"[^>]*aria-expanded="false"[^>]*>Show status<\/button>/);
assert.match(html, /id="monitorBody" hidden>/);
assert.match(renderer, /syncStepAwareGuidance\(layout\)/);

// Review guidance must be step-scoped, not leaked from package state.
assert.match(renderer, /if \(step === 2\)/);
assert.match(renderer, /Original background retained\. Review the photo, then continue to Frame & Package\./);
assert.match(renderer, /Processed result ready\. Review the cutout, then continue to Frame & Package\./);
assert.match(renderer, /if \(step === 3\)[\s\S]{0,700}Add a package size or load a saved package preset\./);

// Empty package preview must not expose Sheet 0 / 0 of 0 as operator-facing state.
assert.match(html, /id="previewTitle">4×6 Print Preview<\/h3>/);
assert.match(html, /id="sheetNav" hidden/);
assert.doesNotMatch(html, /4×6 Print Preview — Sheet 0/);
assert.match(renderer, /const hasSheets = layout\.sheets\.length > 0;/);
assert.match(renderer, /\$\("sheetNav"\)\) \$\("sheetNav"\)\.hidden = !hasSheets;/);
assert.match(renderer, /: "4×6 Print Preview";/);

if (pkg.version === EXPECTED.appVersion) {
  assert.strictEqual(pkg.scripts['pilot:preflight'], 'node tools/pilot-preflight-v0.12.64.js');
  const preflight = runPreflight();
  assert.strictEqual(preflight.status, 'PASS');
  assert.strictEqual(preflight.failCount, 0);
}
console.log('PASS: v0.12.64 collapsed diagnostics, step-aware guidance and neutral empty 4×6 preview');
