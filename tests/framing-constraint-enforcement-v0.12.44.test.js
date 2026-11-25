const assert = require('assert');
const { getFramingZoomLimits, calculateFramingCrop, constrainFramingPan } = require('../src/photo/framing-transform');
const { buildFramingRules } = require('../src/photo/framing-rules');

const sourceWidth = 3000;
const sourceHeight = 4000;
const targetWidth = 2;
const targetHeight = 2;
const face = { x: 0.35, y: 0.18, width: 0.30, height: 0.30 };
const eyeLineY = 0.285;
const rules = buildFramingRules();

const limits = getFramingZoomLimits({ sourceWidth, sourceHeight, targetWidth, targetHeight, face, eyeLineY, rules, maxZoom: 5 });
assert.strictEqual(limits.min, 1);
assert.ok(limits.max < 5, 'Face-safe zoom must have a template-derived maximum.');
assert.ok(limits.max > 1, 'Normal portrait geometry should still allow useful manual zoom.');

const requestedExtreme = calculateFramingCrop({
  sourceWidth, sourceHeight, targetWidth, targetHeight, face, eyeLineY,
  faceSafe: true, zoom: 5, offsetX: 1, offsetY: 1, rules, maxZoom: 5
});
assert.ok(requestedExtreme.zoom <= limits.max + 1e-8, 'Requested zoom must be clamped to the safe maximum.');

const constrained = constrainFramingPan({
  sourceWidth, sourceHeight, targetWidth, targetHeight, face, eyeLineY,
  faceSafe: true, zoom: 5, offsetX: 1, offsetY: 1, rules, maxZoom: 5
});
assert.ok(constrained.changed, 'Extreme pan must be constrained.');
assert.ok(constrained.offsetX < 1 && constrained.offsetY < 1);

const crop = calculateFramingCrop({
  sourceWidth, sourceHeight, targetWidth, targetHeight, face, eyeLineY,
  faceSafe: true, zoom: requestedExtreme.zoom,
  offsetX: constrained.offsetX, offsetY: constrained.offsetY, rules, maxZoom: 5
}).crop;
const faceX = face.x * sourceWidth;
const faceY = face.y * sourceHeight;
const faceW = face.width * sourceWidth;
const faceH = face.height * sourceHeight;
const headroom = (faceY - crop.y) / crop.height;
const centerX = (faceX + faceW / 2 - crop.x) / crop.width;
assert.ok(faceX >= crop.x - 1e-8 && faceX + faceW <= crop.x + crop.width + 1e-8, 'Face must remain inside the constrained crop.');
assert.ok(headroom >= rules.headroomMin - 1e-8 && headroom <= rules.headroomMax + 1e-8, 'Headroom must remain within template rules.');
assert.ok(Math.abs(centerX - 0.5) <= rules.centerTolerance + 1e-8, 'Face must remain within horizontal centering tolerance.');

console.log('PASS: v0.12.44 framing constraint enforcement');
