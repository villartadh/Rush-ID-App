class LayoutService {
  constructor({ engine } = {}) { this.engine = engine; }

  pack(items, options = {}) {
    if (!this.engine || typeof this.engine.pack !== 'function') throw new Error('Layout engine is unavailable.');
    if (!Array.isArray(items)) throw new TypeError('Package items must be an array.');
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw new TypeError('Layout options must be an object.');

    const normalizedItems = items.map((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        throw new TypeError(`Package item ${index + 1} must be an object.`);
      }
      const width = Number(item.width);
      const height = Number(item.height);
      const quantity = Number(item.quantity);
      if (!Number.isFinite(width) || width <= 0) throw new RangeError(`Package item ${index + 1} needs a width greater than zero.`);
      if (!Number.isFinite(height) || height <= 0) throw new RangeError(`Package item ${index + 1} needs a height greater than zero.`);
      if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new RangeError(`Package item ${index + 1} needs a positive whole-number quantity.`);

      const orientationMode = ['auto', 'portrait', 'landscape'].includes(item.orientationMode)
        ? item.orientationMode
        : 'auto';
      return { ...item, width, height, quantity, orientationMode };
    });

    const margin = Number(options.margin ?? 0.05);
    const gap = Number(options.gap ?? 0.05);
    if (!Number.isFinite(margin) || margin < 0) throw new RangeError('Layout margin must be a non-negative number.');
    if (!Number.isFinite(gap) || gap < 0) throw new RangeError('Layout gap must be a non-negative number.');

    return this.engine.pack(normalizedItems, {
      margin,
      gap,
      autoRotate: options.autoRotate !== false
    });
  }
}
module.exports = { LayoutService };
