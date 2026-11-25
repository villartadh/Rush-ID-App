const legacy = require('../printing/print-engine.js');

class PrintEngine {
  constructor(options = {}) { this.defaultPaper = options.defaultPaper || legacy.DEFAULT_PAPER; }
  normalizePaper(paper) { return legacy.normalizePaper(paper || this.defaultPaper); }
  normalizeProfile(profile) { return legacy.normalizePrintProfile(profile); }
  validate(job) { return legacy.validatePrintJob(job); }
  buildHtml(job) { return legacy.buildPrintHtml(job); }
  inchesToMicrons(value) { return legacy.inchesToMicrons(value); }
}

module.exports = { PrintEngine };
