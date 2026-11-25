class PrintJob {
  constructor(data = {}) {
    this.id = String(data.id || '').trim();
    this.printerName = String(data.printerName || '').trim();
    this.paper = data.paper || null;
    this.pages = Array.isArray(data.pages) ? data.pages.slice() : [];
    this.copies = Math.max(1, Math.trunc(Number(data.copies || 1)));
    this.status = data.status || 'draft';
  }

  pageCount() { return this.pages.length * this.copies; }
  markSubmitted() { this.status = 'submitted'; return this; }
  markFailed() { this.status = 'failed'; return this; }
}
module.exports = { PrintJob };
