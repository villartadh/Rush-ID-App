class Package {
  constructor(data = {}) {
    this.id = String(data.id || '').trim();
    this.name = String(data.name || 'Custom Package').trim();
    this.items = Array.isArray(data.items) ? data.items.map(item => ({
      widthIn: Number(item.widthIn || 0), heightIn: Number(item.heightIn || 0), quantity: Math.max(0, Math.trunc(Number(item.quantity || 0)))
    })) : [];
    this.marginIn = Number(data.marginIn || 0);
    this.gapIn = Number(data.gapIn || 0);
    this.rotationMode = ['smart', 'yes', 'no'].includes(data.rotationMode) ? data.rotationMode : 'smart';
  }

  totalCopies() { return this.items.reduce((sum, item) => sum + item.quantity, 0); }
}
module.exports = { Package };
