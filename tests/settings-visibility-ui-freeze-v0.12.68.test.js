const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const modeCss = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
const uiCss = fs.readFileSync(path.join(root, 'src', 'ui.css'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const v67 = fs.readFileSync(path.join(root, 'tests', 'final-ui-freeze-validation-v0.12.67.test.js'), 'utf8');

const versionParts = String(pkg.version).split('.').map(Number);
assert(versionParts[0] === 0 && versionParts[1] === 12 && versionParts[2] >= 68, 'v0.12.68-or-newer package version expected');
assert.match(renderer, /getAppReleaseInfo\(\)/);
assert.match(renderer, /label\.textContent = releaseTitle \? `v\$\{version\} — \$\{releaseTitle\}` : `v\$\{version\}`/);

// Privacy/data management is a global application setting, not workflow-mode-specific advanced content.
assert.match(html, /<details class="settingsDisclosure privacyDetails settingsSection">[\s\S]*Privacy &amp; data management/);
assert.doesNotMatch(html, /class="advancedDetails privacyDetails settingsSection"/);
assert.match(uiCss, /\.settingsDrawerCard \.settingsDisclosure/);
assert.match(modeCss, /body\[data-workflow-mode="rush"\] \.advancedDetails:not\(\.diagnosticsDetails\)\{display:none\}/);

// Administrator and Privacy sections remain separate, ordered and accessible in the Settings dialog.
const adminStart = html.indexOf('class="settingsSection settingsAdminSection"');
const privacyStart = html.indexOf('<b>Privacy &amp; data management</b>');
assert(adminStart >= 0 && privacyStart > adminStart, 'Administrator access must remain before Privacy & data management');
assert.match(html, /id="settingsDrawer"[^>]*role="dialog"[^>]*aria-modal="true"/);
assert.match(html, /id="privacyStatus"[^>]*role="status"[^>]*aria-live="polite"/);

// Preserve the accepted keyboard/focus, diagnostics and production print/reprint freeze contracts.
assert.match(html, /<body class="monitorCollapsed">/);
assert.match(html, /id="monitorBody" hidden/);
assert.match(uiCss, /button:focus-visible,[\s\S]*summary:focus-visible/);
assert.match(renderer, /event\.key === 'Escape'/);
assert.match(renderer, /event\.key === 'Tab'/);
assert.match(renderer, /if \(nav\) nav\.hidden = layout\.sheets\.length <= 1;/);
assert.match(renderer, /const dpi = 300;[\s\S]{0,160}width: 6 \* dpi, height: 4 \* dpi/);
assert.match(renderer, /Reprint routed to Step 3 for framing review/);

// Historical v0.12.67 contract must not pin the current package exactly.
assert.match(v67, /v0\.12\.67-or-newer package version expected/);
assert.doesNotMatch(v67, /assert\.strictEqual\(pkg\.version, '0\.12\.67'\)/);

console.log('PASS: v0.12.68 keeps Privacy & data management visible in all workflow modes and preserves UI-freeze production contracts');
