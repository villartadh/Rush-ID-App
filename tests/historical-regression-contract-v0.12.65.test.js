const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const historicalTest = fs.readFileSync(path.join(root, 'tests', 'pilot-readiness-v0.12.60.test.js'), 'utf8');
const release60 = fs.readFileSync(path.join(root, 'docs', 'history', 'release-notes', 'RELEASE-NOTES-v0.12.60.md'), 'utf8');
const release65 = fs.readFileSync(path.join(root, 'docs', 'history', 'release-notes', 'RELEASE-NOTES-v0.12.65.md'), 'utf8');
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const v64Test = fs.readFileSync(path.join(root, 'tests', 'ui-state-sync-empty-console-v0.12.64.test.js'), 'utf8');

const parts = String(pkg.version).split('.').map(Number);
assert(parts[0] === 0 && parts[1] === 12 && parts[2] >= 65, 'v0.12.65-or-newer package version expected');
assert.match(release60, /^# Rush ID Maker v0\.12\.60 — Pilot Acceptance & Operational Hardening/m);
assert.doesNotMatch(historicalTest, /readFileSync\(path\.join\(root, 'TESTING\.md'\)/, 'v0.12.60 test must not depend on mutable current TESTING.md');
assert.match(historicalTest, /RELEASE-NOTES-v0\.12\.60\.md/);
assert.match(v64Test, /v0\.12\.64-or-newer package version expected/);
assert.doesNotMatch(v64Test, /assert\.strictEqual\(pkg\.version, '0\.12\.64'\)/);
assert.match(release65, /^# Rush ID Maker v0\.12\.65 — Regression Contract Hotfix/m);
assert.match(html, /<body class="monitorCollapsed">/);
assert.match(html, /id="toggleDiagnostics"[^>]*aria-expanded="false"[^>]*>(?:Expand|Show status)<\/button>/);

console.log('PASS: v0.12.65 historical regression contract hotfix preserves collapsed diagnostics and decouples v0.12.60 from mutable TESTING.md; later operator-friendly label is allowed.');
