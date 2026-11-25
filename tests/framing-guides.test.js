const assert = require('assert');
const {
  faceToCrop,
  eyeLineToCanvas,
  targetEyeLineToCanvas,
  centerLineToCanvas,
  headroomLineToCanvas,
  buildGuideGeometry
} = require('../src/photo/framing-guides');

const crop = { x: 200, y: 100, width: 600, height: 900 };
const face = { x: 0.35, y: 0.25, width: 0.18, height: 0.27 };
const box = faceToCrop(face, crop, 600, 900, 1000, 1000);
assert(Math.abs(box.x - 150) < 1e-6);
assert(Math.abs(box.y - 150) < 1e-6);
assert(Math.abs(box.width - 180) < 1e-6);
assert(Math.abs(box.height - 270) < 1e-6);
assert(Math.abs(eyeLineToCanvas(0.45, crop, 900, 1000) - 350) < 1e-6);
assert(Math.abs(targetEyeLineToCanvas(0.40, 900) - 360) < 1e-6);
assert.strictEqual(centerLineToCanvas(600), 300);
assert(headroomLineToCanvas(face, crop, 900, 1000, 0.18) >= 0);
const g = buildGuideGeometry({ face, eyeLineY: 0.45, targetEyeLine: 0.40, crop, width: 600, height: 900, sourceWidth: 1000, sourceHeight: 1000 });
assert(g.face && Number.isFinite(g.detectedEyeY) && Number.isFinite(g.targetEyeY));
console.log('PASS: framing guide geometry tests');
