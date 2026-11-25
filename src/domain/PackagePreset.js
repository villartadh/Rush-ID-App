const SPACING_MODES = new Set(['borderless', 'manual']);
const ROTATION_MODES = new Set(['smart', 'yes', 'no']);

class PackagePreset {
  constructor(data = {}) {
    this.id = String(data.id || '').trim();
    this.name = String(data.name || '').trim();
    if (!this.name) throw new TypeError('Package preset name is required.');
    if (this.name.length > 60) throw new RangeError('Package preset name must be 60 characters or fewer.');

    if (!Array.isArray(data.items) || data.items.length < 1 || data.items.length > 20) {
      throw new RangeError('A package preset must contain 1 to 20 package items.');
    }

    this.items = data.items.map((item, index) => {
      const width = Number(item?.width ?? item?.widthIn);
      const height = Number(item?.height ?? item?.heightIn);
      const quantity = Math.trunc(Number(item?.quantity));
      if (!Number.isFinite(width) || width <= 0 || width > 6) throw new RangeError(`Package item ${index + 1} has an invalid width.`);
      if (!Number.isFinite(height) || height <= 0 || height > 4) throw new RangeError(`Package item ${index + 1} has an invalid height.`);
      if (!Number.isSafeInteger(quantity) || quantity <= 0 || quantity > 100) throw new RangeError(`Package item ${index + 1} has an invalid quantity.`);
      const orientationMode = ['auto', 'portrait', 'landscape'].includes(item?.orientationMode) ? item.orientationMode : 'auto';
      return {
        width,
        height,
        quantity,
        orientationMode,
        templateId: String(item?.templateId || 'custom'),
        templateName: String(item?.templateName || 'Custom')
      };
    });

    this.margin = this.#nonNegative(data.margin, 0.05);
    this.gap = this.#nonNegative(data.gap, 0.05);
    this.spacingMode = SPACING_MODES.has(data.spacingMode) ? data.spacingMode : (this.margin === 0 && this.gap === 0 ? 'borderless' : 'manual');
    this.rotate = ROTATION_MODES.has(data.rotate) ? data.rotate : 'smart';
  }

  get totalCopies() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      items: this.items.map(item => ({ ...item })),
      margin: this.margin,
      gap: this.gap,
      spacingMode: this.spacingMode,
      rotate: this.rotate
    };
  }

  #nonNegative(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
  }
}

function normalizePackagePreset(data) {
  return new PackagePreset(data).toJSON();
}

if (typeof module !== 'undefined') module.exports = { PackagePreset, normalizePackagePreset };
