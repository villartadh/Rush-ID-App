const assert = require('assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.resolve(__dirname, '..');
const { loadProtectedManifest } = require('../tools/ldc/lib/protected-contracts');
const hash = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const historicalManifestPath = path.join(root, 'tools', 'ldc', 'protected-baseline-v0.12.73.json');
const manifest = loadProtectedManifest(historicalManifestPath);
assert.strictEqual(manifest.acceptedBaseline, '0.12.73');
assert.strictEqual(manifest.acceptedProductionBehaviorBaseline, '0.12.69');
const relocations = [
  ['src/admin-store.js','src/infrastructure/persistence/admin-store.js'],
  ['src/job-history-store.js','src/infrastructure/persistence/job-history-store.js'],
  ['src/photo-vault-store.js','src/infrastructure/persistence/photo-vault-store.js'],
  ['src/privacy-store.js','src/infrastructure/persistence/privacy-store.js']
];
for (const [oldRel,newRel] of relocations) {
  const baseline = manifest.files.find((x) => x.path === oldRel);
  assert(baseline, `baseline missing ${oldRel}`);
  assert.strictEqual(hash(path.join(root,newRel)), baseline.sha256, `${newRel} must be a byte-preserving relocation`);
  const shim = fs.readFileSync(path.join(root,oldRel),'utf8');
  assert(shim.includes(newRel.replace(/^src\//,'./')), `${oldRel} must remain a compatibility shim`);
}
for (const rel of ['src/styles.css','src/printing/print-engine.js']) {
  const baseline = manifest.files.find((x) => x.path === rel);
  assert(baseline, `baseline missing ${rel}`);
  assert.strictEqual(hash(path.join(root, rel)), baseline.sha256, `${rel} must remain byte-for-byte unchanged from v0.12.73`);
}
assert(fs.existsSync(path.join(root,'src','application','RushIdApplication.js')));
assert(fs.existsSync(path.join(root,'src','README.md')));
assert(fs.existsSync(path.join(root,'docs','architecture','REPOSITORY-STRUCTURE-v0.12.74.md')));
for (const pattern of [/^RELEASE-NOTES-v0\.12\.(?:[0-6]\d|7[0-3])\.md$/, /^APP-BRIEF-v0\.12\.(?:70|71|72|73)\.md$/, /^UI-ACCEPTANCE-CHECKLIST-v0\.12\.(?:6[1-9]|7[0-3])\.md$/]) {
  assert(!fs.readdirSync(root).some((name) => pattern.test(name)), `historical release records must not remain mixed in repository root: ${pattern}`);
}
console.log('PASS: v0.12.74 source hierarchy is organized with byte-preserving persistence moves, compatibility shims, archived history, and its historical layout hash remains recorded while still-frozen base-style/print files remain unchanged');
