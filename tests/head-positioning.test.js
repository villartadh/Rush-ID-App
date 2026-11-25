const assert = require('assert');
const { planHeadPositionedCrop } = require('../src/photo/head-positioning');

const crop = planHeadPositionedCrop(1147, 1371, 2, 2, { x: 0.35, y: 0.22, width: 0.30, height: 0.30 }, 0.39, { targetHeadRatio: 0.42 });
assert.ok(crop.width > 0 && crop.height > 0);
assert.ok(Math.abs(crop.width / crop.height - 1) < 1e-8);
assert.ok(crop.x >= 0 && crop.y >= 0);
assert.ok(crop.x + crop.width <= 1147 + 1e-8);
assert.ok(crop.y + crop.height <= 1371 + 1e-8);
assert.ok(crop.eyeLineY >= 0.2 && crop.eyeLineY <= 0.65);
assert.ok(crop.height < 1371, 'Auto framing should tighten the crop to the target head-size range when possible.');

const fallback = planHeadPositionedCrop(1000, 1400, 2, 3, { x: 0.40, y: 0.25, width: 0.2, height: 0.2 }, null);
assert.ok(Math.abs(fallback.width / fallback.height - (2 / 3)) < 1e-8);
console.log('PASS: head positioning tests');
