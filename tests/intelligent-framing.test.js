const assert = require('assert');
const { evaluateFramingQuality } = require('../src/photo/framing-quality');
const { analyzeFace } = require('../src/photo/face-analysis');
const { buildFramingRules } = require('../src/photo/framing-rules');

const face = {
  x: 0.35, y: 0.18, width: 0.30, height: 0.30,
  score: 0.96,
  landmarks: {
    leftEye: { x: 0.42, y: 0.285 },
    rightEye: { x: 0.58, y: 0.285 },
    nose: { x: 0.50, y: 0.45 },
    leftMouth: { x: 0.46, y: 0.52 },
    rightMouth: { x: 0.54, y: 0.52 }
  }
};
const analysis = analyzeFace(face);
const rules = buildFramingRules();
const crop = { x: 0, y: 0, width: 1000, height: 1000 };
const q = evaluateFramingQuality(1000, 1400, crop, face, analysis.eyeLineY, rules.targetEyeLine, 2, 2, 300, { rules, faceAnalysis: analysis });
assert.strictEqual(q.faceDetected, true);
assert.strictEqual(q.landmarksComplete, true);
assert.strictEqual(q.rollOk, true);
assert.strictEqual(q.resolutionOk, true);
assert.ok(q.score >= 85);

const rolled = { ...face, landmarks: { ...face.landmarks, rightEye: { x: 0.58, y: 0.34 } } };
const rolledAnalysis = analyzeFace(rolled);
const q2 = evaluateFramingQuality(1000, 1400, crop, rolled, rolledAnalysis.eyeLineY, rules.targetEyeLine, 2, 2, 300, { rules, faceAnalysis: rolledAnalysis });
assert.strictEqual(q2.rollOk, false);
assert.ok(q2.issues.some(item => item.includes('roll')));
console.log('PASS: intelligent framing quality regression');
