const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { PackagePreset, normalizePackagePreset } = require('../src/domain/PackagePreset.js');

const sample = {
  id: 'preset-1',
  name: 'School IDs',
  items: [
    { width: 2, height: 2, quantity: 4, orientationMode: 'auto', templateId: 'two-inch', templateName: '2 × 2 in' },
    { width: 1, height: 1, quantity: 4, orientationMode: 'auto', templateId: 'one-inch', templateName: '1 × 1 in' }
  ],
  margin: 0,
  gap: 0,
  spacingMode: 'borderless',
  rotate: 'smart'
};

const preset = new PackagePreset(sample);
assert.strictEqual(preset.name, 'School IDs');
assert.strictEqual(preset.totalCopies, 8);
assert.strictEqual(preset.spacingMode, 'borderless');
assert.strictEqual(preset.rotate, 'smart');
assert.deepStrictEqual(normalizePackagePreset(sample), preset.toJSON());

assert.throws(() => new PackagePreset({ ...sample, name: '' }), /name is required/);
assert.throws(() => new PackagePreset({ ...sample, items: [] }), /1 to 20 package items/);
assert.throws(() => new PackagePreset({ ...sample, items: [{ width: 7, height: 2, quantity: 1 }] }), /invalid width/);
assert.throws(() => new PackagePreset({ ...sample, items: [{ width: 2, height: 2, quantity: 0 }] }), /invalid quantity/);

const renderer = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.html'), 'utf8');
const preload = fs.readFileSync(path.join(__dirname, '..', 'src', 'preload.js'), 'utf8');
assert.match(renderer, /PACKAGE_PRESETS_KEY/);
assert.match(renderer, /savePackagePreset/);
assert.match(renderer, /loadPackagePreset/);
assert.match(renderer, /deletePackagePreset/);
assert.match(html, /packagePresetSelect/);
assert.match(html, /savePackagePreset/);
assert.match(html, /loadPackagePreset/);
assert.match(preload, /normalizePackagePreset/);

console.log('PASS: v0.12.24 package preset contracts');
