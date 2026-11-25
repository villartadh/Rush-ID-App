const { createPrinterProfileStore } = require('../printing/printer-profile-store.js');

class PrinterProfileRepository {
  constructor(dependencies) { this.store = createPrinterProfileStore(dependencies); }
  list() { return this.store.list(); }
  save(profile) { return this.store.save(profile); }
  remove(id) { return this.store.remove(id); }
  info() { return this.store.info(); }
}
module.exports = { PrinterProfileRepository };
