const assert = require('assert');
const { analyzePhotoQuality, analyzeFaceRegion } = require('../src/photo/photo-quality-inspector');

function rgbaSample(width, height, pixelFn) {
  const data = new Array(width * height * 4);
  let k = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const value = pixelFn(x, y);
    const rgb = Array.isArray(value) ? value : [value, value, value];
    data[k++] = rgb[0]; data[k++] = rgb[1]; data[k++] = rgb[2]; data[k++] = 255;
  }
  return { width, height, data };
}

const face = {
  available: true,
  score: 0.96,
  box: { x: 0.20, y: 0.12, width: 0.60, height: 0.58 },
  eyes: { left: { x: 0.42, y: 0.40 }, right: { x: 0.58, y: 0.40 } },
  landmarksComplete: true
};
const framingQuality = { status: 'PASS' };
const common = { sourceWidth: 1200, sourceHeight: 1200, requiredWidth: 600, requiredHeight: 600, faceAnalysis: face, framingQuality };

const good = rgbaSample(64, 64, (x, y) => ((x + y) % 2 ? [190, 185, 180] : [45, 50, 55]));
const goodResult = analyzePhotoQuality({ ...common, sample: good });
assert.strictEqual(goodResult.status, 'READY', 'normal sharp portrait fixture must remain READY');
assert.strictEqual(goodResult.checks.find(c => c.id === 'lighting').status, 'PASS');

// Real-photo UAT finding AI-UAT-001: blur can keep a wide tonal range while
// losing local high-frequency facial detail. The normalized detail signal must
// prevent the previous false READY 100/100 outcome.
const blurred = rgbaSample(64, 64, (x) => {
  const v = 35 + (190 * x / 63);
  return [v, v, v];
});
const blurResult = analyzePhotoQuality({ ...common, sample: blurred });
assert.strictEqual(blurResult.status, 'REVIEW');
assert.strictEqual(blurResult.checks.find(c => c.id === 'sharpness').status, 'REVIEW');
assert(blurResult.metrics.normalizedDetail < blurResult.rules.minNormalizedDetail);
assert(blurResult.issues.some(x => /soft or blurred/i.test(x)));

// AI-UAT-002: underexposure remains a required review.
const dark = rgbaSample(64, 64, (x, y) => ((x + y) % 2 ? [46, 46, 46] : [6, 6, 6]));
const darkResult = analyzePhotoQuality({ ...common, sample: dark });
assert.strictEqual(darkResult.status, 'REVIEW');
assert.strictEqual(darkResult.checks.find(c => c.id === 'exposure').status, 'REVIEW');

// AI-UAT-003: facial highlight loss can be severe even when the whole-frame
// average and whole-frame clipping remain inside the legacy limits.
const overexposedFace = rgbaSample(64, 64, (x, y) => {
  const insideFace = x >= 16 && x < 48 && y >= 13 && y < 43;
  if (insideFace) return ((x + y) % 2 ? [244, 238, 232] : [238, 232, 226]);
  return ((x + y) % 2 ? [175, 175, 175] : [45, 45, 45]);
});
const overResult = analyzePhotoQuality({ ...common, sample: overexposedFace });
assert(overResult.metrics.meanLuma < overResult.rules.exposureMax, 'fixture must stay below legacy global mean ceiling');
assert(overResult.metrics.highlightClipRatio < overResult.rules.maxClipRatio, 'fixture must stay below legacy global clipping ceiling');
assert.strictEqual(overResult.status, 'REVIEW');
assert.strictEqual(overResult.checks.find(c => c.id === 'exposure').status, 'REVIEW');
assert(overResult.issues.some(x => /Facial highlights appear overexposed/i.test(x)));

// AI-UAT-004: insufficient source pixels remain a review independent of visual sharpness.
const lowResolution = analyzePhotoQuality({ ...common, sourceWidth: 420, sourceHeight: 520, sample: good });
assert.strictEqual(lowResolution.status, 'REVIEW');
assert.strictEqual(lowResolution.checks.find(c => c.id === 'resolution').status, 'REVIEW');

// AI-UAT-005: clear eyewear must not be treated as a defect by itself. Dark
// high-frequency lines around the eye band simulate frame edges while retaining
// visible facial detail and balanced exposure.
const glasses = rgbaSample(64, 64, (x, y) => {
  const frameBand = y >= 23 && y <= 28 && ((x >= 20 && x <= 30) || (x >= 34 && x <= 44));
  if (frameBand && (y === 23 || y === 28 || x === 20 || x === 30 || x === 34 || x === 44)) return [35, 35, 35];
  return ((x + y) % 2 ? [190, 185, 180] : [45, 50, 55]);
});
const glassesResult = analyzePhotoQuality({ ...common, sample: glasses });
assert.strictEqual(glassesResult.status, 'READY');

// AI-UAT-006: simultaneous warm/cool side light across a face must be surfaced.
const mixedLighting = rgbaSample(64, 64, (x, y) => {
  const insideFace = x >= 16 && x < 48 && y >= 13 && y < 43;
  if (!insideFace) return ((x + y) % 2 ? [150, 150, 150] : [35, 35, 35]);
  const texture = (x + y) % 2 ? 12 : -12;
  if (x < 32) return [220 + texture, 150 + texture, 72 + texture];
  return [86 + texture, 120 + texture, 178 + texture];
});
const mixedResult = analyzePhotoQuality({ ...common, sample: mixedLighting });
assert.strictEqual(mixedResult.status, 'REVIEW');
assert.strictEqual(mixedResult.checks.find(c => c.id === 'lighting').status, 'REVIEW');
assert(mixedResult.metrics.face.temperatureSideDelta > mixedResult.rules.maxLightingTemperatureDelta);
assert(mixedResult.metrics.face.lumaSideDelta > mixedResult.rules.minLightingLumaDelta);
assert(mixedResult.issues.some(x => /Warm\/cool lighting is uneven/i.test(x)));

// Rim lighting: strong opposing peripheral colors can be diluted by normal
// central facial tones; a single warm rim or ordinary luminance shadow is not
// sufficient. The original threshold stays intact.
function rimSample(mode) {
  return rgbaSample(64, 64, (x, y) => {
    const t = (x + y) % 2 ? 14 : -14;
    const neutral = [135 + t, 120 + t, 105 + t];
    const warm = [225 + t, 140 + t, 55 + t];
    const cool = [65 + t, 105 + t, 185 + t];
    if (x >= 8 && x < 16) return mode === 'reverse' ? cool : mode === 'shadow' ? [75+t,65+t,55+t] : warm;
    if (x >= 48 && x < 56) return mode === 'reverse' ? warm : mode === 'paired' ? cool : neutral;
    return neutral;
  });
}
for (const mode of ['paired', 'reverse']) {
  const q = analyzePhotoQuality({ ...common, sample: rimSample(mode) });
  assert(q.metrics.face.temperatureSideDelta < q.rules.maxLightingTemperatureDelta, 'whole-face average misses edge-only signal');
  assert(q.metrics.face.rimOpposition >= q.rules.minOpposingRimCoverage);
  assert.strictEqual(q.checks.find(c => c.id === 'lighting').status, 'REVIEW');
  assert(q.issues.some(x => /Warm\/cool lighting is uneven/i.test(x)));
}
for (const mode of ['single', 'shadow']) {
  const q = analyzePhotoQuality({ ...common, sample: rimSample(mode) });
  assert.strictEqual(q.checks.find(c => c.id === 'lighting').status, 'PASS');
}
assert.strictEqual(analyzeFaceRegion(rimSample('paired'), null, 1200, 1200).rimOppositionAvailable, false);

// Face-region mapping accepts the detector's normalized-coordinate contract.
const faceStats = analyzeFaceRegion(good, face, 1200, 1200);
assert.strictEqual(faceStats.available, true);
assert.strictEqual(faceStats.regionSource, 'face-box');
assert(faceStats.region.width > 10 && faceStats.region.height > 10);

console.log('PASS AIQUAL-134-001: real-photo UAT hardening prevents false READY for blur, facial overexposure, and mixed lighting while preserving reference, low-resolution, dark, and clear-eyewear behavior.');
