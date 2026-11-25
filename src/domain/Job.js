const { Customer } = require('./Customer.js');
const { Package } = require('./Package.js');
const { PrintJob } = require('./PrintJob.js');

class Job {
  constructor(data = {}) {
    const now = new Date().toISOString();
    this.id = String(data.id || data.jobId || `JOB-${now.replace(/[-:TZ.]/g, '').slice(0, 14)}`);
    this.createdAt = data.createdAt || now;
    this.updatedAt = data.updatedAt || now;
    this.customer = data.customer instanceof Customer ? data.customer : new Customer(data.customer);
    this.photos = Array.isArray(data.photos) ? data.photos.slice() : [];
    this.package = data.package instanceof Package ? data.package : (data.package ? new Package(data.package) : null);
    this.printJobs = Array.isArray(data.printJobs) ? data.printJobs.map(p => p instanceof PrintJob ? p : new PrintJob(p)) : [];
  }

  setCustomer(customer) { this.customer = customer instanceof Customer ? customer : new Customer(customer); this.touch(); return this; }
  addPhoto(photo) { this.photos.push(photo); this.touch(); return this; }
  setPackage(pkg) { this.package = pkg instanceof Package ? pkg : new Package(pkg); this.touch(); return this; }
  addPrintJob(printJob) { this.printJobs.push(printJob instanceof PrintJob ? printJob : new PrintJob(printJob)); this.touch(); return this; }
  touch() { this.updatedAt = new Date().toISOString(); return this; }
  toSnapshot() { return JSON.parse(JSON.stringify(this)); }
}
module.exports = { Job };
