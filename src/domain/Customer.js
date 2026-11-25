class Customer {
  constructor(data = {}) {
    this.id = String(data.id || '').trim();
    this.name = String(data.name || '').trim();
    this.mobile = String(data.mobile || '').trim();
    this.reference = String(data.reference || '').trim();
  }

  get displayName() { return this.name || 'Walk-in Customer'; }

  toJSON() { return { id: this.id, name: this.name, mobile: this.mobile, reference: this.reference }; }
}
module.exports = { Customer };
