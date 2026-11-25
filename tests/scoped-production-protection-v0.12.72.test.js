const assert = require('assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.resolve(__dirname, '..');
const { loadProtectedManifest } = require('../tools/ldc/lib/protected-contracts');
const manifestPath = path.join(root, 'tools', 'ldc', 'protected-baseline-v0.12.71.json');
const manifest = loadProtectedManifest(manifestPath);
assert.strictEqual(manifest.acceptedBaseline, '0.12.71');
assert.strictEqual(manifest.acceptedProductionBehaviorBaseline, '0.12.69');
assert.deepStrictEqual(manifest.allowedChanges.map((item) => item.path).sort(), [
  'src/application.js',
  'src/main.js',
  'src/services/PrivacyOperationsService.js'
].sort());
assert(fs.existsSync(manifestPath));
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
for (const rel of ['src/renderer.js','src/preload.js','src/index.html','src/styles.css','src/ui.css','src/layout/layout-engine.js','src/printing/print-engine.js']) {
  const baseline = manifest.files.find((item) => item.path === rel);
  assert(baseline, `v0.12.71 historical manifest missing ${rel}`);
  assert.match(baseline.sha256, /^[a-f0-9]{64}$/, `${rel} historical hash must remain recorded`);
}
for (const rel of ['src/styles.css','src/printing/print-engine.js']) {
  const baseline = manifest.files.find((item) => item.path === rel);
  assert.strictEqual(hash(path.join(root, rel)), baseline.sha256, `${rel} remains outside later backup/UI scope and must preserve the frozen contract`);
}
console.log('PASS: v0.12.72 historical privacy/admin scope and then-frozen UI/layout/print hashes remain recorded; still-protected base-style/print files remain byte-identical while later explicitly scoped layout changes may advance');
