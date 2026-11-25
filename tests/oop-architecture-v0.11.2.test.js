const assert = require('assert');
const { Customer } = require('../src/domain/Customer.js');
const { Job } = require('../src/domain/Job.js');
const { Package } = require('../src/domain/Package.js');
const { PrintJob } = require('../src/domain/PrintJob.js');
const { PrintEngine } = require('../src/engines/PrintEngine.js');
const { CustomerService } = require('../src/services/CustomerService.js');
const { RushIdApplication } = require('../src/application.js');

(async () => {
const customer = new Customer({ name: 'Test Customer', mobile: '0917' });
assert.strictEqual(customer.displayName, 'Test Customer');
const job = new Job({ customer });
job.setPackage(new Package({ items: [{ widthIn: 2, heightIn: 2, quantity: 4 }] }));
assert.strictEqual(job.package.totalCopies(), 4);
job.addPrintJob(new PrintJob({ printerName: 'Epson L11050', pages: ['data:image/png;base64,AA'] }));
assert.strictEqual(job.printJobs[0].pageCount(), 1);
assert.strictEqual(new CustomerService().normalize({ name: ' A ' }).name, 'A');
const engine = new PrintEngine();
assert.strictEqual(engine.normalizePaper().id, '4x6');
assert.strictEqual(engine.inchesToMicrons(6), 152400);
assert.strictEqual(typeof job.toSnapshot, 'function');
const calls = [];
const application = new RushIdApplication({
  app: { getPath: () => require('os').tmpdir() },
  historyStore: { save: value => { calls.push(['history.save', value]); return { ok: true }; } },
  photoVault: { read: (...args) => { calls.push(['vault.read', ...args]); return { ok: true }; } },
  privacyStore: { get: () => ({ ok: true }) },
  adminStore: { requireAdmin: token => ({ ok: token === 'session' }) },
  photoProcessor: {
    detectFace: value => ({ ok: true, value }),
    removeBackground: (value, options) => ({ ok: true, value, options })
  }
});
assert.deepStrictEqual(application.history.save({ jobId: 'job-1' }), { ok: true });
assert.deepStrictEqual(await application.photos.read('job-1', 'source'), { ok: true });
assert.deepStrictEqual(application.privacy.get(), { ok: true });
assert.deepStrictEqual(application.admin.requireAdmin('session'), { ok: true });
assert.deepStrictEqual(await application.photoProcessing.detectFace(Buffer.from('photo')), { ok: true, value: Buffer.from('photo') });
assert.deepStrictEqual(await application.photoProcessing.removeBackground('pixels', { mode: 'white' }), { ok: true, value: 'pixels', options: { mode: 'white' } });
assert.deepStrictEqual(calls, [['history.save', { jobId: 'job-1' }], ['vault.read', 'job-1', 'source']]);
assert.strictEqual(typeof application.layout.pack, 'function');
console.log('PASS: v0.12.0 OOP migration contracts');
})().catch(error => { console.error(error); process.exitCode = 1; });
