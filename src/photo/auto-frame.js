const { buildFramingRules } = require('./framing-rules');
const {
  calculateFramingCrop,
  constrainFramingPan,
  getFramingZoomLimits
} = require('./framing-transform');
const { evaluateFramingQuality } = require('./framing-quality');

const EPS = 1e-8;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value)));
}

function finiteOr(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function normalizedFace(face) {
  if (!face) return null;
  const x = Number(face.x);
  const y = Number(face.y);
  const width = Number(face.width);
  const height = Number(face.height);
  if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;
  return { x, y, width, height };
}

function distanceOutside(value, min, max) {
  if (!Number.isFinite(value)) return 1;
  if (value < min) return min - value;
  if (value > max) return value - max;
  return 0;
}

function geometricPenalty(quality, rules) {
  const eyeError = Number.isFinite(quality.eyeError) ? quality.eyeError : rules.eyeTolerance;
  const headRatio = finiteOr(quality.faceHeightRatio, 0);
  const headTargetError = Math.abs(headRatio - rules.targetHeadRatio);
  const headRangeViolation = distanceOutside(headRatio, rules.headRatioMin, rules.headRatioMax);
  const headroom = finiteOr(quality.headroom, 0);
  const headroomViolation = distanceOutside(headroom, rules.headroomMin, rules.headroomMax);
  const centerError = Math.abs(finiteOr(quality.faceCenterX, 0.5) - 0.5);
  const centerViolation = Math.max(0, centerError - rules.centerTolerance);

  // Keep hard safety properties dominant. Once a candidate is safe, prefer the
  // eye-line target, then a comfortable head scale near targetHeadRatio.
  let penalty = 0;
  if (!quality.contained) penalty += 100000;
  if (!quality.resolutionOk) penalty += 50000;
  penalty += headRangeViolation * 25000;
  penalty += headroomViolation * 12000;
  penalty += centerViolation * 12000;
  penalty += (eyeError / Math.max(EPS, rules.eyeTolerance)) * 400;
  penalty += (headTargetError / Math.max(EPS, rules.headRatioMax - rules.headRatioMin)) * 60;
  penalty += (centerError / Math.max(EPS, rules.centerTolerance)) * 10;

  return penalty;
}

function desiredOffsetForCrop({ neutral, sourceWidth, sourceHeight, face, eyeLineY, rules }) {
  const cropW = neutral.crop.width;
  const cropH = neutral.crop.height;
  const baseCropX = neutral.center.x - cropW / 2;
  const baseCropY = neutral.center.y - cropH / 2;
  const faceCenterX = (face.x + face.width / 2) * sourceWidth;
  const desiredX = faceCenterX - cropW / 2;

  const eyeY = Number.isFinite(Number(eyeLineY))
    ? Number(eyeLineY) * sourceHeight
    : (face.y + face.height * 0.42) * sourceHeight;
  const desiredY = eyeY - cropH * rules.targetEyeLine;

  const offsetX = neutral.travel.x > EPS
    ? 2 * (desiredX - baseCropX) / neutral.travel.x
    : 0;
  const offsetY = neutral.travel.y > EPS
    ? 2 * (desiredY - baseCropY) / neutral.travel.y
    : 0;

  return {
    offsetX: clamp(offsetX, -1, 1),
    offsetY: clamp(offsetY, -1, 1),
    desiredCrop: { x: desiredX, y: desiredY },
    eyeY
  };
}

function candidateForZoom({
  sourceWidth,
  sourceHeight,
  targetWidth,
  targetHeight,
  targetWidthIn,
  targetHeightIn,
  targetDpi,
  face,
  eyeLineY,
  rules,
  faceAnalysis,
  maxZoom,
  zoom
}) {
  const neutral = calculateFramingCrop({
    sourceWidth,
    sourceHeight,
    targetWidth,
    targetHeight,
    face,
    eyeLineY,
    targetEyeLine: rules.targetEyeLine,
    faceSafe: true,
    zoom,
    offsetX: 0,
    offsetY: 0,
    rules,
    maxZoom
  });

  const desired = desiredOffsetForCrop({ neutral, sourceWidth, sourceHeight, face, eyeLineY, rules });
  const constrained = constrainFramingPan({
    sourceWidth,
    sourceHeight,
    targetWidth,
    targetHeight,
    face,
    eyeLineY,
    targetEyeLine: rules.targetEyeLine,
    faceSafe: true,
    zoom: neutral.zoom,
    offsetX: desired.offsetX,
    offsetY: desired.offsetY,
    rules,
    maxZoom
  });

  const finalFraming = calculateFramingCrop({
    sourceWidth,
    sourceHeight,
    targetWidth,
    targetHeight,
    face,
    eyeLineY,
    targetEyeLine: rules.targetEyeLine,
    faceSafe: true,
    zoom: neutral.zoom,
    offsetX: constrained.offsetX,
    offsetY: constrained.offsetY,
    rules,
    maxZoom
  });

  const quality = evaluateFramingQuality(
    sourceWidth,
    sourceHeight,
    finalFraming.crop,
    face,
    eyeLineY,
    rules.targetEyeLine,
    targetWidthIn,
    targetHeightIn,
    targetDpi,
    { rules, faceAnalysis }
  );

  return {
    zoom: finalFraming.zoom,
    offsetX: constrained.offsetX,
    offsetY: constrained.offsetY,
    crop: finalFraming.crop,
    quality,
    penalty: geometricPenalty(quality, rules),
    constrained: Boolean(constrained.changed),
    desiredCrop: desired.desiredCrop
  };
}

function uniqueSorted(values, min, max) {
  const rounded = new Map();
  for (const raw of values) {
    const value = clamp(raw, min, max);
    if (!Number.isFinite(value)) continue;
    const key = value.toFixed(8);
    rounded.set(key, value);
  }
  return [...rounded.values()].sort((a, b) => a - b);
}

/**
 * Find an operator-safe automatic framing transform that jointly optimizes the
 * detected eye-line and head scale. The search uses the same production crop,
 * face-safe pan constraints, framing rules, and quality evaluator as Step 3.
 *
 * The function is deterministic and side-effect free so it can run behind the
 * trusted renderer-compute IPC boundary and be regression-tested directly.
 */
function planAutoFrameTransform(options = {}) {
  const sourceWidth = finiteOr(options.sourceWidth, 0);
  const sourceHeight = finiteOr(options.sourceHeight, 0);
  const targetWidth = finiteOr(options.targetWidth, 0);
  const targetHeight = finiteOr(options.targetHeight, 0);
  const targetWidthIn = Math.max(EPS, finiteOr(options.targetWidthIn, 2));
  const targetHeightIn = Math.max(EPS, finiteOr(options.targetHeightIn, 2));
  const targetDpi = Math.max(72, finiteOr(options.targetDpi, 300));
  const face = normalizedFace(options.face);
  const maxZoom = Math.max(1, finiteOr(options.maxZoom, 5));

  if (!(sourceWidth > 0 && sourceHeight > 0)) throw new Error('Source image dimensions are required.');
  if (!(targetWidth > 0 && targetHeight > 0)) throw new Error('Target dimensions are required.');
  if (!face) throw new Error('A valid detected/manual face is required.');

  const rules = buildFramingRules(options.rules || null, {
    targetEyeLine: finiteOr(options.targetEyeLine, options.rules?.targetEyeLine ?? 0.40),
    dpi: targetDpi
  });

  const zoomLimits = getFramingZoomLimits({
    sourceWidth,
    sourceHeight,
    targetWidth,
    targetHeight,
    face,
    eyeLineY: options.eyeLineY,
    targetEyeLine: rules.targetEyeLine,
    rules,
    maxZoom
  });

  const minZoom = finiteOr(zoomLimits.min, 1);
  const maxSafeZoom = Math.max(minZoom, finiteOr(zoomLimits.max, maxZoom));
  const sampleCount = Math.max(48, Math.min(480, Math.round(finiteOr(options.sampleCount, 240))));
  const zooms = [minZoom, maxSafeZoom, finiteOr(zoomLimits.recommendedMin, minZoom)];

  for (let i = 0; i <= sampleCount; i++) {
    zooms.push(minZoom + (maxSafeZoom - minZoom) * (i / sampleCount));
  }

  // Add the exact zoom where an eye-line target can land at the source's top
  // edge. This captures the common near-square source case without depending
  // solely on sampling density.
  const plannedHeight = Number(zoomLimits.planned?.height);
  const eyeY = Number.isFinite(Number(options.eyeLineY)) ? Number(options.eyeLineY) * sourceHeight : null;
  if (plannedHeight > EPS && eyeY != null && eyeY > EPS) {
    zooms.push(rules.targetEyeLine * plannedHeight / eyeY);
  }

  const candidates = uniqueSorted(zooms, minZoom, maxSafeZoom).map(zoom => candidateForZoom({
    sourceWidth,
    sourceHeight,
    targetWidth,
    targetHeight,
    targetWidthIn,
    targetHeightIn,
    targetDpi,
    face,
    eyeLineY: options.eyeLineY,
    rules,
    faceAnalysis: options.faceAnalysis || null,
    maxZoom,
    zoom
  }));

  candidates.sort((a, b) => {
    if (Math.abs(a.penalty - b.penalty) > 1e-9) return a.penalty - b.penalty;
    const aEye = Number.isFinite(a.quality.eyeError) ? a.quality.eyeError : Infinity;
    const bEye = Number.isFinite(b.quality.eyeError) ? b.quality.eyeError : Infinity;
    if (Math.abs(aEye - bEye) > 1e-9) return aEye - bEye;
    const aHead = Math.abs(a.quality.faceHeightRatio - rules.targetHeadRatio);
    const bHead = Math.abs(b.quality.faceHeightRatio - rules.targetHeadRatio);
    if (Math.abs(aHead - bHead) > 1e-9) return aHead - bHead;
    return a.zoom - b.zoom;
  });

  const best = candidates[0];
  if (!best) throw new Error('Unable to calculate an automatic framing candidate.');

  return {
    zoom: best.zoom,
    offsetX: best.offsetX,
    offsetY: best.offsetY,
    crop: best.crop,
    quality: best.quality,
    rules,
    zoomLimits: {
      min: zoomLimits.min,
      max: zoomLimits.max,
      recommendedMin: zoomLimits.recommendedMin,
      constrained: zoomLimits.constrained
    },
    candidatesEvaluated: candidates.length,
    strategy: 'joint-eye-line-head-scale-search-v0.12.59'
  };
}

module.exports = { planAutoFrameTransform, geometricPenalty };
