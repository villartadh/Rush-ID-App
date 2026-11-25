const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { verifyProtectedSource } = require('../tools/ldc/lib/protected-contracts');

const root = path.join(__dirname, '..');
const guide077 = fs.readFileSync(path.join(root, 'docs', 'releases', 'v0.12.77', 'legacy-records', 'LDC-v0.12.77.md'), 'utf8');
const notes077 = fs.readFileSync(path.join(root, 'docs/releases/v0.12.77/legacy-records/RELEASE-NOTES-v0.12.77.md'), 'utf8');

// v0.12.77's historical source scope is preserved in immutable release records.
assert.match(guide077, /only seven authorized backup\/hotfix paths may differ from v0\.12\.75/i);
assert.match(notes077, /accepted v0\.12\.75/i);

// Later candidates may advance the live baseline. Keep the still-frozen layout/print/framing/base-style behavior protected;
// diagnostic-surface files such as src/ui.css may change only under a later release's explicit authorized scope.
const result = verifyProtectedSource();
assert.strictEqual(result.status, 'PASS', JSON.stringify(result.results.filter((item) => item.status === 'FAIL'), null, 2));
assert.strictEqual(result.failureCount, 0);
for (const rel of ['src/printing/print-engine.js','src/photo/auto-frame.js','src/styles.css']) {
  const item = result.results.find((entry) => entry.path === rel);
  assert(item && item.reason === 'unchanged', `${rel} must remain protected in the current accepted-baseline comparison`);
}
const layout = result.results.find((entry) => entry.path === 'src/layout/layout-engine.js');
assert(layout && ['unchanged','authorized-change'].includes(layout.reason), 'Layout Engine must remain unchanged unless a later release explicitly authorizes it');
if (layout.reason === 'authorized-change') assert(result.authorizedChanges.includes('src/layout/layout-engine.js'), 'Any live Layout Engine difference must be explicitly authorized by the current protected-baseline manifest');
console.log('PASS: v0.12.77 historical seven-path hotfix scope is preserved; current print/framing/base-style contracts remain unchanged and any later Layout Engine change must be explicitly authorized by the live accepted-baseline protection');
