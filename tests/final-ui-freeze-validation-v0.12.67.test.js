const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src', 'ui.css'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const v66 = fs.readFileSync(path.join(root, 'tests', 'ui-freeze-prep-v0.12.66.test.js'), 'utf8');

const versionParts = String(pkg.version).split('.').map(Number);
assert(versionParts[0] === 0 && versionParts[1] === 12 && versionParts[2] >= 67, 'v0.12.67-or-newer package version expected');
assert.match(renderer, /getAppReleaseInfo\(\)/);
assert.match(renderer, /label\.textContent = releaseTitle \? `v\$\{version\} — \$\{releaseTitle\}` : `v\$\{version\}`/);
assert.doesNotMatch(renderer, /Step 2 State & Package UX/);

// v0.12.66 becomes an immutable historical contract rather than an exact-current-version test.
assert.match(v66, /v0\.12\.66-or-newer package version expected/);
assert.doesNotMatch(v66, /assert\.strictEqual\(pkg\.version, '0\.12\.66'\)/);

// Settings dialog semantics and keyboard lifecycle.
assert.match(html, /id="settingsOpen"[^>]*aria-expanded="false"/);
assert.match(html, /id="settingsDrawer"[^>]*role="dialog"[^>]*aria-modal="true"[^>]*aria-labelledby="settingsTitle"[^>]*aria-describedby="settingsDescription"/);
assert.match(html, /id="settingsDescription">Manage local data, administrator access, and diagnostics\.<\/p>/);
assert.match(renderer, /previousSettingsFocus = document\.activeElement/);
assert.match(renderer, /\$\('settingsClose'\)\?\.focus\(\)/);
assert.match(renderer, /previousSettingsFocus\?\.focus\?\.\(\)/);
assert.match(renderer, /event\.key === 'Escape'/);
assert.match(renderer, /event\.key === 'Tab'/);
assert.match(renderer, /event\.shiftKey && document\.activeElement === first/);
assert.match(renderer, /document\.activeElement === last/);

// Current step and visible keyboard focus remain accessible.
assert.match(renderer, /setAttribute\("aria-current", workflow\.current === n \? "step" : "false"\)/);
assert.match(css, /button:focus-visible,[\s\S]*summary:focus-visible/);
assert.match(css, /outline:\s*3px solid rgba\(18, 103, 121, \.32\)/);

// Effective-width checkpoints used by Windows 100/125/150% scaling.
assert.match(css, /@media \(max-width: 1280px\)/);
assert.match(css, /@media \(max-width: 1120px\)/);
assert.match(css, /@media \(max-width: 760px\)/);
assert.match(css, /@media \(max-width: 1120px\)[\s\S]*\.workflowSide/);

// Preserve UI-freeze production-facing contracts.
assert.match(html, /<body class="monitorCollapsed">/);
assert.match(html, /id="monitorBody" hidden/);
assert.match(html, /id="printerTools" class="printerTools"/);
assert.match(html, /id="printJob"[^>]*class="primary bigPrintButton"/);
assert.match(renderer, /if \(nav\) nav\.hidden = layout\.sheets\.length <= 1;/);
assert.match(renderer, /const dpi = 300;[\s\S]{0,160}width: 6 \* dpi, height: 4 \* dpi/);
assert.match(renderer, /Reprint routed to Step 3 for framing review/);

console.log('PASS: v0.12.67 final UI freeze identity, Settings keyboard lifecycle, responsive scaling and frozen print/reprint contracts');
