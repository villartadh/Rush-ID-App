const KEY = 'rush-id-maker.custom-id-templates.v1';
const LIMIT = 100;
const ALLOWED_UNITS = new Set(['in', 'cm', 'mm']);

function toInches(value, unit) {
  const n = Number(value);
  if (!(n > 0) || !Number.isFinite(n)) throw new RangeError('Template dimensions must be positive numbers.');
  if (unit === 'cm') return n / 2.54;
  if (unit === 'mm') return n / 25.4;
  return n;
}

function normalize(data = {}) {
  const name = String(data.name || '').trim();
  const unit = String(data.unit || 'in').trim().toLowerCase();
  const category = String(data.category || 'Custom').trim() || 'Custom';
  if (!name) throw new TypeError('Template name is required.');
  if (!ALLOWED_UNITS.has(unit)) throw new TypeError('Unsupported template unit.');
  const storedWidth = Number(data.sourceWidth);
  const storedHeight = Number(data.sourceHeight);
  const canonicalWidthIn = Number(data.widthIn);
  const canonicalHeightIn = Number(data.heightIn);
  const hasSourceDimensions = Number.isFinite(storedWidth) && storedWidth > 0 && Number.isFinite(storedHeight) && storedHeight > 0;
  const hasCanonicalInches = Number.isFinite(canonicalWidthIn) && canonicalWidthIn > 0 && Number.isFinite(canonicalHeightIn) && canonicalHeightIn > 0;
  const widthValue = data.width != null ? Number(data.width) : (hasSourceDimensions ? storedWidth : (hasCanonicalInches ? (unit === 'cm' ? canonicalWidthIn * 2.54 : unit === 'mm' ? canonicalWidthIn * 25.4 : canonicalWidthIn) : NaN));
  const heightValue = data.height != null ? Number(data.height) : (hasSourceDimensions ? storedHeight : (hasCanonicalInches ? (unit === 'cm' ? canonicalHeightIn * 2.54 : unit === 'mm' ? canonicalHeightIn * 25.4 : canonicalHeightIn) : NaN));
  if (!(widthValue > 0) || !(heightValue > 0)) throw new RangeError('Template width and height must be greater than zero.');
  if (widthValue > 100 || heightValue > 100) throw new RangeError('Template dimensions cannot exceed 100 units.');
  const widthIn = data.width == null && data.height == null && hasCanonicalInches ? canonicalWidthIn : toInches(widthValue, unit);
  const heightIn = data.width == null && data.height == null && hasCanonicalInches ? canonicalHeightIn : toInches(heightValue, unit);
  const orientation = Math.abs(widthIn - heightIn) < 1e-10 ? 'square' : (widthIn < heightIn ? 'portrait' : 'landscape');
  return {
    id: String(data.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`).trim(),
    name, widthIn, heightIn, description: String(data.description || `Custom ${widthValue} × ${heightValue} ${unit}`).trim(),
    category, unit, orientation, tags: ['custom', category.toLowerCase(), `${widthValue}x${heightValue}`], advisory: false,
    custom: true, sourceWidth: widthValue, sourceHeight: heightValue
  };
}

function read() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, LIMIT).map(normalize);
  } catch { return []; }
}
function write(items) {
  if (typeof localStorage === 'undefined') return false;
  localStorage.setItem(KEY, JSON.stringify(items.slice(0, LIMIT)));
  return true;
}
function save(data) {
  const item = normalize(data);
  const items = read();
  const existing = items.findIndex(x => x.id === item.id || x.name.toLowerCase() === item.name.toLowerCase());
  if (existing >= 0) { item.id = items[existing].id; items[existing] = item; }
  else items.unshift(item);
  write(items);
  return item;
}
function remove(id) {
  const items = read();
  const next = items.filter(x => x.id !== String(id));
  write(next);
  return next.length !== items.length;
}
module.exports = { KEY, LIMIT, ALLOWED_UNITS, normalize, read, write, save, remove, toInches };
