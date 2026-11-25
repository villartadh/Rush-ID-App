const assert = require("assert");
const { planFaceSafeCrop } = require("../src/photo/face-safe-crop");

const crop = planFaceSafeCrop(
  2542, 2542,
  2, 2,
  { x: 0.30, y: 0.15, width: 0.35, height: 0.35 }
);

assert.ok(crop.width > 0);
assert.ok(crop.height > 0);
assert.ok(Math.abs(crop.width / crop.height - 1) < 1e-8);
assert.ok(crop.x >= 0 && crop.y >= 0);
assert.ok(crop.x + crop.width <= 2542 + 1e-8);
assert.ok(crop.y + crop.height <= 2542 + 1e-8);

console.log("PASS: face-safe crop tests");

const portraitCrop = planFaceSafeCrop(
  1147, 1371,
  2, 2,
  { x: 0.35, y: 0.22, width: 0.30, height: 0.30 },
  { headroom: 0.18, facePadding: 0.08 }
);

assert.ok(Number.isFinite(portraitCrop.x));
assert.ok(Number.isFinite(portraitCrop.y));
assert.ok(Number.isFinite(portraitCrop.width));
assert.ok(Number.isFinite(portraitCrop.height));
assert.ok(Math.abs(portraitCrop.width / portraitCrop.height - 1) < 1e-8);
assert.ok(portraitCrop.x >= 0 && portraitCrop.y >= 0);
assert.ok(portraitCrop.x + portraitCrop.width <= 1147 + 1e-8);
assert.ok(portraitCrop.y + portraitCrop.height <= 1371 + 1e-8);

console.log("PASS: portrait face-safe crop regression");
