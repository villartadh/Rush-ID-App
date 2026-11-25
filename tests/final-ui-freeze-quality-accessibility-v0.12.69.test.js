const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src', 'ui.css'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const v68 = fs.readFileSync(path.join(root, 'tests', 'settings-visibility-ui-freeze-v0.12.68.test.js'), 'utf8');
const release69 = fs.readFileSync(path.join(root, 'docs', 'history', 'release-notes', 'RELEASE-NOTES-v0.12.69.md'), 'utf8');

const versionParts = String(pkg.version).split('.').map(Number);
assert(versionParts[0] === 0 && versionParts[1] === 12 && versionParts[2] >= 69, 'v0.12.69-or-newer package version expected');
assert.match(release69, /Final UI Freeze|Quality Confirmation|Accessibility/i);
assert.match(renderer, /getAppReleaseInfo\(\)/);
assert.match(renderer, /label\.textContent = releaseTitle \? `v\$\{version\} — \$\{releaseTitle\}` : `v\$\{version\}`/);

// Historical v0.12.68 contract must remain forward-compatible.
assert.match(v68, /v0\.12\.68-or-newer package version expected/);
assert.doesNotMatch(v68, /assert\.strictEqual\(pkg\.version, '0\.12\.68'\)/);

// CHECK is confirmable, ADJUST remains blocked, PASS proceeds normally.
assert.match(html, /id="qualityCheckModal"[^>]*role="dialog"[^>]*aria-modal="true"[^>]*aria-labelledby="qualityCheckModalTitle"[^>]*aria-describedby="qualityCheckModalDescription"/);
assert.match(html, /id="qualityCheckReturn"[^>]*class="primary"[^>]*>Return to framing<\/button>/);
assert.match(html, /id="qualityCheckContinue"[^>]*class="secondaryAction"[^>]*>Continue anyway<\/button>/);
assert.match(renderer, /function confirmFramingQualityCheck\(\)/);
assert.match(renderer, /quality\.status !== "CHECK"\) return Promise\.resolve\(true\)/);
assert.match(renderer, /if \(state\.framingQuality\?\.status === "CHECK"\) \{[\s\S]*await confirmFramingQualityCheck\(\)/);
assert.match(renderer, /Quality CHECK confirmation opened/);
assert.match(renderer, /Quality CHECK override accepted/);
assert.match(renderer, /Quality CHECK continuation canceled/);
assert.match(renderer, /event\.key === "Escape"/);
assert.match(renderer, /event\.key !== "Tab"/);
assert.match(renderer, /\$\("autoFrame"\)\?\.focus\(\)/);
assert.match(renderer, /state\.framingQuality\?\.status === "ADJUST"/);
assert.match(css, /\.qualityCheckModalIssues/);
assert.match(css, /\.qualityConfirmActions/);

// Accessibility acceptance evidence: Settings focus lifecycle is preserved and logged.
assert.match(renderer, /Settings dialog opened/);
assert.match(renderer, /Settings dialog closed and focus restored/);
assert.match(renderer, /previousSettingsFocus\?\.focus\?\.\(\)/);
assert.match(renderer, /event\.shiftKey && document\.activeElement === first/);
assert.match(renderer, /document\.activeElement === last/);
assert.match(css, /button:focus-visible,[\s\S]*summary:focus-visible/);

// Scaling acceptance evidence: runtime viewport + DPR telemetry and responsive checkpoints.
assert.match(renderer, /function uiViewportCheckpoint\(width\)/);
assert.match(renderer, /devicePixelRatio: Number\(\(window\.devicePixelRatio \|\| 1\)\.toFixed\(2\)\)/);
assert.match(renderer, /checkpoint: uiViewportCheckpoint\(window\.innerWidth\)/);
assert.match(renderer, /logEvent\("INFO", "UI_VIEWPORT", "UI viewport checkpoint", payload\)/);
assert.match(renderer, /logUiViewport\("startup"\)/);
assert.match(renderer, /logUiViewport\("resize"\)/);
assert.match(css, /@media \(max-width: 1280px\)/);
assert.match(css, /@media \(max-width: 1120px\)/);
assert.match(css, /@media \(max-width: 760px\)/);

// Preserve accepted UI and production contracts.
assert.match(html, /<body class="monitorCollapsed">/);
assert.match(html, /<details class="settingsDisclosure privacyDetails settingsSection">/);
assert.match(renderer, /if \(nav\) nav\.hidden = layout\.sheets\.length <= 1;/);
assert.match(renderer, /const dpi = 300;[\s\S]{0,160}width: 6 \* dpi, height: 4 \* dpi/);
assert.match(renderer, /Reprint routed to Step 3 for framing review/);

console.log('PASS: v0.12.69 adds non-blocking CHECK confirmation, accessibility evidence, viewport/DPR telemetry, and preserves frozen production contracts');
