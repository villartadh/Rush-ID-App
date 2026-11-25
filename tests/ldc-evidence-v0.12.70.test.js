const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { SessionStore, sanitizeInteraction } = require('../tools/ldc/lib/session-store');
const { createSupportArchive, scanText } = require('../tools/ldc/lib/support-archive');
const { createStoredZip } = require('../tools/ldc/lib/zip-store');

const safe = sanitizeInteraction({
  type: 'keydown',
  key: 'A',
  value: 'customer secret',
  clipboard: 'copied private text',
  nested: { token: 'abc123', action: 'focus-change' }
});
assert.strictEqual(safe.key, '<PRINTABLE-KEY-REDACTED>');
assert.strictEqual(safe.value, '<REDACTED>');
assert.strictEqual(safe.clipboard, '<REDACTED>');
assert.strictEqual(safe.nested.token, '<REDACTED>');
assert.strictEqual(safe.nested.action, 'focus-change');
assert.strictEqual(sanitizeInteraction({ key: 'Escape' }).key, 'Escape');
assert.strictEqual(sanitizeInteraction({ key: 'Tab' }).key, 'Tab');

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-id-ldc-evidence-'));
try {
  const sessions = path.join(temp, 'sessions');
  const store = new SessionStore(sessions, { release: '0.12.70', baseline: '0.12.69', sessionId: 'LDC-TEST' });
  const recorded = store.recordInteraction({ type: 'input', key: 'Z', value: 'private', control: 'customerName' });
  assert.strictEqual(recorded.key, '<PRINTABLE-KEY-REDACTED>');
  assert.strictEqual(recorded.value, '<REDACTED>');
  fs.writeFileSync(path.join(store.dir, 'gate-report.json'), JSON.stringify({ overallStatus: 'PENDING HUMAN' }), 'utf8');
  fs.writeFileSync(path.join(store.dir, 'gate-report.md'), '# Test\n', 'utf8');
  store.setSource('gateReport', { status: 'captured', file: 'gate-report.json' });
  store.finish('PENDING HUMAN');
  const result = createSupportArchive(store.dir, path.join(temp, 'support'));
  assert(fs.existsSync(result.outputPath));
  assert(fs.existsSync(`${result.outputPath}.sha256.txt`));
  assert.strictEqual(fs.readFileSync(result.outputPath).subarray(0, 2).toString('ascii'), 'PK');
  assert.strictEqual(result.privacyStatus, 'PASS');

  assert(scanText('safe.log', Buffer.from('token=<REDACTED>')).length === 0);
  assert(scanText('bad.log', Buffer.from('password=supersecret')).length > 0);

  const manualZip = path.join(temp, 'manual.zip');
  createStoredZip(manualZip, [{ name: 'a.txt', data: Buffer.from('abc') }]);
  assert.strictEqual(fs.readFileSync(manualZip).subarray(0, 2).toString('ascii'), 'PK');
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

console.log('PASS: v0.12.70 evidence sessions redact printable/typed data, settle before support export, privacy-scan text, hash the archive, and emit a valid ZIP container');
