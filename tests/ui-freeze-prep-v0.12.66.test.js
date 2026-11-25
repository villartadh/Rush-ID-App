const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src', 'ui.css'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');

const versionParts = String(pkg.version).split('.').map(Number);
assert(versionParts[0] === 0 && versionParts[1] === 12 && versionParts[2] >= 66, 'v0.12.66-or-newer package version expected');

const v65Historical = fs.readFileSync(path.join(root, 'tests', 'historical-regression-contract-v0.12.65.test.js'), 'utf8');
assert.match(v65Historical, /v0\.12\.65-or-newer package version expected/);
assert.doesNotMatch(v65Historical, /assert\.strictEqual\(pkg\.version, '0\.12\.65'\)/);
assert.doesNotMatch(v65Historical, /readFileSync\(path\.join\(root, 'TESTING\.md'\)/);

// Preserve the accepted v0.12.64/v0.12.65 diagnostic behavior.
assert.match(html, /<body class="monitorCollapsed">/);
assert.match(html, /id="toggleDiagnostics"[^>]*aria-expanded="false"[^>]*>(?:Expand|Show status)<\/button>/);
assert.match(html, /id="monitorBody" hidden>/);

// Step 4 should prioritize the actual output raster and collapse calibration tools.
const step4 = html.slice(html.indexOf('data-step="4"'), html.indexOf('</section>', html.indexOf('data-step="4"')) + 10);
assert.match(html, /class="printWorkspace"/);
assert.match(html, /class="printPreviewPanel"/);
assert.match(html, /id="printReadinessPanel" class="printStatusPanel"/);
assert.match(html, /id="printerTools" class="printerTools"/);
assert.doesNotMatch(html, /id="printerTools"[^>]*open/);
assert.match(html, /id="testPrint"[^>]*class="secondaryAction"/);
assert.match(html, /id="printJob"[^>]*class="primary bigPrintButton"/);
assert.match(css, /\.printWorkspace\s*\{\s*grid-template-columns:\s*minmax\(0, 1fr\)/);
assert.match(css, /#printReadinessPanel\.printStatusPanel/);
assert.match(css, /\.printerTools\s*>\s*summary/);

// Single-sheet and empty previews should not show meaningless navigation.
assert.match(html, /id="printPreviewNav" class="printPreviewNav" hidden/);
assert.match(renderer, /if \(nav\) nav\.hidden = true;/);
assert.match(renderer, /if \(nav\) nav\.hidden = layout\.sheets\.length <= 1;/);
assert.doesNotMatch(renderer, /label\.textContent = '0 \/ 0'/);

// Step 4 guidance should not duplicate photo/sheet counts already visible in the side rail.
assert.match(renderer, /Ready to print\. Confirm 4×6 paper and Actual Size \/ 100% in the Windows print dialog\./);
assert.match(renderer, /Final 4×6 raster ready for \$\{getLayout\(\)\.totalPhotos\} photo\(s\) across \$\{getLayout\(\)\.sheets\.length\} sheet\(s\)\./);

// Settings hierarchy must separate administrator access from retention policy.
const adminStart = html.indexOf('class="settingsSection settingsAdminSection"');
const privacyStart = html.indexOf('<b>Privacy &amp; data management</b>');
assert(adminStart >= 0 && privacyStart > adminStart, 'Administrator access must be separate and before privacy/retention');
assert.match(html, /id="adminAccessTitle">Administrator access</);
assert.match(html, /Privacy &amp; data management/);
assert.match(html, /id="adminSecurityMessage"[^>]*role="status"[^>]*aria-live="polite"/);
assert.match(html, /id="privacyStatus"[^>]*role="status"[^>]*aria-live="polite"/);

// Accessibility / scaled-window contracts.
assert.match(css, /button:focus-visible,[\s\S]*summary:focus-visible/);
assert.match(css, /outline:\s*3px solid rgba\(18, 103, 121, \.32\)/);
assert.match(css, /@media \(max-width: 1280px\)/);
assert.match(css, /button, select, input\[type="text"\], input\[type="password"\]\s*\{\s*min-height:\s*38px/);

console.log('PASS: v0.12.66 print hierarchy, settings separation, scaled-window and keyboard-focus UI freeze preparation');
