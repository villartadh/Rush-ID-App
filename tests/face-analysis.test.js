const assert = require('assert');
const { analyzeFace } = require('../src/photo/face-analysis');

const analysis = analyzeFace({
  x: 0.30, y: 0.20, width: 0.30, height: 0.32, score: 0.91,
  landmarks: {
    leftEye: { x: 0.37, y: 0.34 },
    rightEye: { x: 0.53, y: 0.35 },
    nose: { x: 0.45, y: 0.44 },
    leftMouth: { x: 0.40, y: 0.50 },
    rightMouth: { x: 0.50, y: 0.50 }
  }
});
assert.strictEqual(analysis.available, true);
assert.strictEqual(analysis.landmarkCount, 5);
assert.ok(Math.abs(analysis.eyeLineY - 0.345) < 1e-10);
assert.ok(analysis.eyeRollDeg > 0 && analysis.eyeRollDeg < 10);
assert.ok(analysis.landmarksComplete);
console.log('PASS: face analysis landmark contract');
