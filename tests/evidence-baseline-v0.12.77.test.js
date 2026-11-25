const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { runAutomaticGate } = require('../tools/ldc/lib/gate-runner');

const root = path.join(__dirname, '..');
const releaseNotes077 = fs.readFileSync(path.join(root, 'docs/releases/v0.12.77/legacy-records/RELEASE-NOTES-v0.12.77.md'), 'utf8');
const ldcGuide077 = fs.readFileSync(path.join(root, 'docs', 'releases', 'v0.12.77', 'legacy-records', 'LDC-v0.12.77.md'), 'utf8');

// Historical identity belongs to v0.12.77's immutable release records, not the mutable live gate.
assert.match(releaseNotes077, /accepted baseline `0\.12\.75`/i);
assert.match(ldcGuide077, /v0\.12\.75/i);

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-id-evidence-current-'));
  try {
    const result = await runAutomaticGate({
      sessionRoot: tmp,
      commandRunner: async () => ({ code: 0, stdout: 'PASS\n', stderr: '', timedOut: false, canceled: false })
    });
    const manifest = JSON.parse(fs.readFileSync(path.join(result.sessionDir, 'manifest.json'), 'utf8'));
    const gate = JSON.parse(fs.readFileSync(path.join(result.sessionDir, 'gate-report.json'), 'utf8'));
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

    // Current releases may advance both release and accepted baseline, but every evidence source must agree.
    assert.strictEqual(result.report.release, pkg.version);
    assert.strictEqual(manifest.release, result.report.release);
    assert.strictEqual(gate.release, result.report.release);
    assert.strictEqual(manifest.baseline, result.report.baseline);
    assert.strictEqual(gate.baseline, result.report.baseline);
    assert.strictEqual(result.report.protectedSource.baseline, result.report.baseline);
    console.log('PASS: v0.12.77 historical evidence records accepted baseline v0.12.75; current LDC evidence remains release/baseline-consistent as later candidates advance');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
})().catch((error) => { console.error(error); process.exit(1); });
