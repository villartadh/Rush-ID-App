const assert = require("assert");
const { calculateFramingCrop, panOffsetDelta } = require("../src/photo/framing-transform");

const base = calculateFramingCrop({
  sourceWidth: 3000,
  sourceHeight: 4000,
  targetWidth: 2,
  targetHeight: 2,
  zoom: 2,
  offsetX: 0,
  offsetY: 0
});
assert.strictEqual(base.crop.width, 1500);
assert.strictEqual(base.crop.height, 1500);
assert.ok(base.travel.x > 0 && base.travel.y > 0);

const delta = panOffsetDelta({
  deltaX: 10,
  deltaY: 15,
  viewportWidth: 600,
  viewportHeight: 600,
  cropWidth: base.crop.width,
  cropHeight: base.crop.height,
  travelX: base.travel.x,
  travelY: base.travel.y
});
assert.ok(delta.x < 0, "Dragging right must move the source crop window left so the photo follows the pointer.");
assert.ok(delta.y < 0, "Dragging down must move the source crop window up so the photo follows the pointer.");

const moved = calculateFramingCrop({
  sourceWidth: 3000,
  sourceHeight: 4000,
  targetWidth: 2,
  targetHeight: 2,
  zoom: 2,
  offsetX: delta.x,
  offsetY: delta.y
});
assert.ok(moved.crop.x < base.crop.x);
assert.ok(moved.crop.y < base.crop.y);

const guided = calculateFramingCrop({
  sourceWidth: 3000,
  sourceHeight: 4000,
  targetWidth: 2,
  targetHeight: 2,
  face: { x: 0.35, y: 0.20, width: 0.30, height: 0.30 },
  eyeLineY: 0.32,
  targetEyeLine: 0.40,
  faceSafe: true,
  zoom: 1
});
assert.ok(guided.planned);
assert.ok(guided.crop.width < 3000 && guided.crop.height < 4000, 'Guided auto frame should produce a tighter crop when face geometry allows it.');
assert.ok(guided.crop.x >= 0 && guided.crop.y >= 0);
assert.ok(guided.crop.x + guided.crop.width <= 3000 + 1e-8);
assert.ok(guided.crop.y + guided.crop.height <= 4000 + 1e-8);
console.log("PASS: framing transform and 1:1 pan mapping contract");
