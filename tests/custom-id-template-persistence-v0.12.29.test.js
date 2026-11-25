const assert = require('assert');
const fs = require('fs');
const path = require('path');

const store = require('../src/domain/CustomIDTemplateStore.js');
const renderer = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer.js'), 'utf8');

const backing = new Map();
global.localStorage = {
  getItem(key) { return backing.has(key) ? backing.get(key) : null; },
  setItem(key, value) { backing.set(key, String(value)); }
};

const created = store.save({
  name: 'Shop 1 Template',
  width: 40,
  height: 50,
  unit: 'mm',
  category: 'Shop'
});
assert(created.custom);
assert.strictEqual(created.unit, 'mm');
assert(Math.abs(created.widthIn - (40 / 25.4)) < 1e-10);
assert(Math.abs(created.heightIn - (50 / 25.4)) < 1e-10);

// This is the exact persisted shape written by v0.12.28.
const raw = JSON.parse(backing.get(store.KEY));
assert.strictEqual(raw.length, 1);
assert.strictEqual(raw[0].width, undefined);
assert.strictEqual(raw[0].height, undefined);
assert(raw[0].widthIn > 0 && raw[0].heightIn > 0);

const restored = store.read();
assert.strictEqual(restored.length, 1, 'A saved custom template must survive a read round-trip.');
assert.strictEqual(restored[0].id, created.id);
assert.strictEqual(restored[0].name, 'Shop 1 Template');
assert(Math.abs(restored[0].widthIn - created.widthIn) < 1e-10);
assert(Math.abs(restored[0].heightIn - created.heightIn) < 1e-10);

assert(renderer.includes('Accept both the editable input shape (width/height) and the canonical'));
assert(renderer.includes('sourceWidth'));
console.log('PASS: v0.12.29 custom template persistence round-trip contract');
