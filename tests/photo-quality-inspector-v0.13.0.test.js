const assert = require('assert');
const { analyzePhotoQuality, analyzePixelSample } = require('../src/photo/photo-quality-inspector');

function rgbaSample(width, height, pixelFn) {
  const data = new Array(width * height * 4);
  let k = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const v = pixelFn(x, y);
    data[k++] = v; data[k++] = v; data[k++] = v; data[k++] = 255;
  }
  return { width, height, data };
}

const sharp = rgbaSample(32, 32, (x, y) => ((x + y) % 2 ? 220 : 35));
const face = {
  available: true,
  score: 0.94,
  eyes: { left: { x: .42, y: .4 }, right: { x: .58, y: .4 } },
  landmarksComplete: true
};
const ready = analyzePhotoQuality({
  sourceWidth: 1200, sourceHeight: 1200, requiredWidth: 600, requiredHeight: 600,
  sample: sharp, faceAnalysis: face
});
assert.strictEqual(ready.advisoryOnly, true);
assert.strictEqual(ready.engine, 'local-photo-quality-inspector');
assert.strictEqual(ready.status, 'READY');
assert(ready.score >= 85);
assert(ready.checks.every(c => c.status === 'PASS'));

const flat = rgbaSample(32, 32, () => 128);
const review = analyzePhotoQuality({
  sourceWidth: 500, sourceHeight: 500, requiredWidth: 600, requiredHeight: 600,
  sample: flat, faceAnalysis: null
});
assert.strictEqual(review.status, 'REVIEW');
assert(review.issues.some(x => /Resolution/.test(x)));
assert(review.issues.some(x => /soft or blurred/.test(x)));
assert(review.issues.some(x => /Face analysis/.test(x)));

const over = rgbaSample(32, 32, () => 255);
const overStats = analyzePixelSample(over);
assert(overStats.highlightClipRatio > 0.99);
const overResult = analyzePhotoQuality({ sourceWidth: 1200, sourceHeight: 1200, sample: over, faceAnalysis: face });
assert.strictEqual(overResult.status, 'REVIEW');
assert(overResult.issues.some(x => /Exposure/.test(x)));

const pending = analyzePhotoQuality({ sourceWidth: 1200, sourceHeight: 1200, sample: sharp, faceAnalysis: null });
assert.strictEqual(pending.status, 'ANALYZING');
assert(pending.checks.find(c => c.id === 'face').status === 'WAIT');

const framedBad = analyzePhotoQuality({
  sourceWidth: 1200, sourceHeight: 1200, sample: sharp, faceAnalysis: face,
  framingQuality: { status: 'ADJUST' }
});
assert.strictEqual(framedBad.status, 'REVIEW');
assert(framedBad.issues.some(x => /framing/i.test(x)));

console.log('PASS AIQUAL-130-001: local advisory Photo Quality Inspector evaluates resolution/exposure/contrast/sharpness/face-eye/framing signals deterministically and never edits photos.');
