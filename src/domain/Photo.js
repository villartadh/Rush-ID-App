class Photo {
  constructor(data = {}) {
    this.id = String(data.id || '').trim();
    this.source = data.source || null;
    this.processed = data.processed || null;
    this.width = Number(data.width || 0);
    this.height = Number(data.height || 0);
    this.fileName = String(data.fileName || '').trim();
  }

  hasProcessedImage() { return typeof this.processed === 'string' && this.processed.length > 0; }
  get activeImage() { return this.processed || this.source; }
}
module.exports = { Photo };
