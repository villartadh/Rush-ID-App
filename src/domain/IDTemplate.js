class IDTemplate {
  constructor(data = {}) {
    this.id = String(data.id || '').trim();
    this.name = String(data.name || 'Custom').trim();
    this.widthIn = Number(data.widthIn || 0);
    this.heightIn = Number(data.heightIn || 0);
    this.description = String(data.description || '').trim();
    this.category = String(data.category || 'Other').trim() || 'Other';
    this.unit = String(data.unit || 'in').trim() || 'in';
    this.orientation = ['portrait', 'landscape', 'square'].includes(data.orientation) ? data.orientation : (this.widthIn === this.heightIn ? 'square' : (this.widthIn < this.heightIn ? 'portrait' : 'landscape'));
    this.tags = Array.isArray(data.tags) ? data.tags.map(tag => String(tag).trim()).filter(Boolean).slice(0, 20) : [];
    this.advisory = data.advisory === true;
    this.framing = data.framing && typeof data.framing === 'object' ? { ...data.framing } : null;
    this.background = data.background || { mode: 'white', color: '#ffffff' };
    if (!this.id) throw new TypeError('ID template id is required.');
    if (!(this.widthIn > 0) || !(this.heightIn > 0)) throw new RangeError(`ID template ${this.id} must have positive dimensions.`);
  }

  get areaIn2() { return this.widthIn * this.heightIn; }

  get isSquare() { return Math.abs(this.widthIn - this.heightIn) < 1e-10; }

  get displayDimensions() { return `${this.widthIn.toFixed(3)} × ${this.heightIn.toFixed(3)} in`; }

  toJSON() {
    return { id: this.id, name: this.name, widthIn: this.widthIn, heightIn: this.heightIn, description: this.description, category: this.category, unit: this.unit, orientation: this.orientation, tags: [...this.tags], advisory: this.advisory, ...(this.framing ? { framing: { ...this.framing } } : {}) };
  }
}
module.exports = { IDTemplate };
