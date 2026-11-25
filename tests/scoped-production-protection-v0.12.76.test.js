const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'history', 'source-manifests', 'protected-baseline-v0.12.75-for-v0.12.76.json'), 'utf8'));
assert.strictEqual(manifest.acceptedBaseline, '0.12.75');
assert.strictEqual(manifest.acceptedProductionBehaviorBaseline, '0.12.69');
assert.strictEqual(manifest.allowedChanges.length, 6);
assert.deepStrictEqual(manifest.allowedChanges.map((item) => item.path).sort(), [
  'src/application/RushIdApplication.js',
  'src/index.html',
  'src/main.js',
  'src/preload.js',
  'src/renderer.js',
  'src/services/BackupService.js'
].sort());
console.log('PASS: v0.12.76 historical source-scope record preserves exactly six authorized backup-readiness paths from accepted v0.12.75');
