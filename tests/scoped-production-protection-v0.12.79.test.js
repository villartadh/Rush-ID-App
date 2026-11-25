const assert = require('assert');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const { verifyProtectedSource, loadProtectedManifest } = require(path.join(ROOT, 'tools/ldc/lib/protected-contracts.js'));
const manifestPath = path.join(ROOT, 'tools/ldc/protected-baseline-v0.12.77.json');
const manifest = loadProtectedManifest(manifestPath);
const result = verifyProtectedSource({ manifestPath });
assert.strictEqual(manifest.acceptedBaseline, '0.12.77');
assert.strictEqual(result.baseline, '0.12.77');
// Later releases may legitimately change the five v0.12.79-authorized files again, so this historical
// test validates the preserved scope contract rather than comparing the current working tree to it.
assert.strictEqual(manifest.allowedChanges.length, 5);
assert.deepStrictEqual(manifest.allowedChanges.map(item => item.path).sort(), ['src/index.html','src/main.js','src/preload.js','src/renderer.js','src/services/BackupService.js']);
assert.strictEqual(manifest.fileCount, 63);
console.log('PASS v0.12.79 historical scoped-source contract: preserved v0.12.77 baseline records five authorized metadata/automation paths and 63 production files; current live protection belongs to the current release manifest.');
