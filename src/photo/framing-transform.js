const { planHeadPositionedCrop } = require('./head-positioning');
const { buildFramingRules } = require('./framing-rules');

const EPS = 1e-8;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value)));
}

function normalizedFacePixels(face, sourceWidth, sourceHeight) {
  if (!face) return null;
  const x = Number(face.x) * sourceWidth;
  const y = Number(face.y) * sourceHeight;
  const width = Number(face.width) * sourceWidth;
  const height = Number(face.height) * sourceHeight;
  if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;
  return { x, y, width, height, right: x + width, bottom: y + height, centerX: x + width / 2 };
}

function getFramingZoomLimits({
  sourceWidth,
  sourceHeight,
  targetWidth,
  targetHeight,
  face = null,
  eyeLineY = null,
  targetEyeLine = 0.40,
  rules = null,
  maxZoom = 5
}) {
  const framingRules = buildFramingRules(rules || null, { targetEyeLine });
  const hardMax = Math.max(1, Number(maxZoom) || 5);
  const facePx = normalizedFacePixels(face, sourceWidth, sourceHeight);
  if (!facePx) return { min: 1, max: hardMax, constrained: false, baseFaceRatio: null, rules: framingRules };

  const planned = planHeadPositionedCrop(
    sourceWidth,
    sourceHeight,
    targetWidth,
    targetHeight,
    face,
    eyeLineY,
    {
      headroom: framingRules.headroomMin,
      facePadding: 0.08,
      targetEyeLine: framingRules.targetEyeLine,
      targetHeadRatio: framingRules.targetHeadRatio
    }
  );
  const baseFaceRatio = facePx.height / Math.max(EPS, planned.height);
  const recommendedMin = clamp(
    Math.max(1, framingRules.headRatioMin / Math.max(EPS, baseFaceRatio)),
    1,
    hardMax
  );
  const maxFromSize = framingRules.headRatioMax / Math.max(EPS, baseFaceRatio);
  // Never enlarge the operator's persistent framing state merely because the
  // template recommends a larger head. Too-small framing is a quality warning,
  // not a render-time mutation. Only the unsafe maximum is hard-clamped.
  const min = 1;
  const max = clamp(Math.min(hardMax, maxFromSize), min, hardMax);

  return { min, max, recommendedMin, constrained: true, baseFaceRatio, rules: framingRules, planned };
}

/**
 * Calculate the source-pixel crop used by the framing canvas and renderer.
 * offsetX/offsetY are normalized editor values in [-1, 1]. A positive pan
 * offset moves the crop window toward the positive source axis.
 */
function calculateFramingCrop({
  sourceWidth,
  sourceHeight,
  targetWidth,
  targetHeight,
  face = null,
  eyeLineY = null,
  targetEyeLine = 0.40,
  faceSafe = false,
  zoom = 1,
  offsetX = 0,
  offsetY = 0,
  headroom = 0.18,
  facePadding = 0.08,
  rules = null,
  maxZoom = 5
}) {
  if (!(sourceWidth > 0 && sourceHeight > 0)) throw new Error('Source image dimensions are required.');
  if (!(targetWidth > 0 && targetHeight > 0)) throw new Error('Target dimensions are required.');

  const targetRatio = targetWidth / targetHeight;
  const sourceRatio = sourceWidth / sourceHeight;
  const framingRules = buildFramingRules(rules || null, { targetEyeLine });
  const zoomLimits = faceSafe && face
    ? getFramingZoomLimits({ sourceWidth, sourceHeight, targetWidth, targetHeight, face, eyeLineY, targetEyeLine, rules: framingRules, maxZoom })
    : { min: 1, max: Math.max(1, Number(maxZoom) || 5), constrained: false, rules: framingRules };
  const safeZoom = clamp(zoom || 1, zoomLimits.min, zoomLimits.max);

  let baseW = sourceWidth;
  let baseH = sourceHeight;
  if (sourceRatio > targetRatio) baseW = sourceHeight * targetRatio;
  else baseH = sourceWidth / targetRatio;

  let cropW;
  let cropH;
  let centerX = sourceWidth / 2;
  let centerY = sourceHeight / 2;
  let travelX = Math.max(0, sourceWidth - baseW);
  let travelY = Math.max(0, sourceHeight - baseH);
  let planned = null;

  if (faceSafe && face) {
    planned = planHeadPositionedCrop(
      sourceWidth,
      sourceHeight,
      targetWidth,
      targetHeight,
      face,
      eyeLineY,
      {
        headroom: framingRules.headroomMin,
        facePadding,
        targetEyeLine: framingRules.targetEyeLine,
        targetHeadRatio: framingRules.targetHeadRatio
      }
    );
    cropW = Math.min(sourceWidth, planned.width / safeZoom);
    cropH = Math.min(sourceHeight, planned.height / safeZoom);
    if (cropW / cropH > targetRatio) cropW = cropH * targetRatio;
    else cropH = cropW / targetRatio;
    centerX = planned.x + planned.width / 2;
    centerY = planned.y + planned.height / 2;
    travelX = Math.max(0, planned.width - cropW);
    travelY = Math.max(0, planned.height - cropH);
  } else {
    cropW = baseW / safeZoom;
    cropH = baseH / safeZoom;
    travelX = Math.max(0, sourceWidth - cropW);
    travelY = Math.max(0, sourceHeight - cropH);
    centerX = sourceWidth / 2;
    centerY = sourceHeight / 2;
  }

  const panX = clamp(Number(offsetX) || 0, -1, 1);
  const panY = clamp(Number(offsetY) || 0, -1, 1);
  const cropX = clamp(centerX - cropW / 2 + panX * travelX / 2, 0, sourceWidth - cropW);
  const cropY = clamp(centerY - cropH / 2 + panY * travelY / 2, 0, sourceHeight - cropH);

  return {
    crop: { x: cropX, y: cropY, width: cropW, height: cropH },
    targetRatio,
    base: { width: baseW, height: baseH },
    center: { x: centerX, y: centerY },
    travel: { x: travelX, y: travelY },
    zoom: safeZoom,
    requestedZoom: Number(zoom) || 1,
    zoomLimits,
    rules: framingRules,
    planned
  };
}

function rangeIntersection(ranges) {
  let min = -Infinity;
  let max = Infinity;
  for (const range of ranges) {
    min = Math.max(min, range[0]);
    max = Math.min(max, range[1]);
  }
  return [min, max];
}

/**
 * Clamp normalized pan so the face remains inside the crop and within the
 * template's headroom/centering tolerances. The returned offsets remain in
 * the legacy [-1, 1] state model.
 */
function constrainFramingPan({
  sourceWidth,
  sourceHeight,
  targetWidth,
  targetHeight,
  face,
  eyeLineY = null,
  targetEyeLine = 0.40,
  faceSafe = false,
  zoom = 1,
  offsetX = 0,
  offsetY = 0,
  rules = null,
  maxZoom = 5
}) {
  if (!faceSafe || !face) return { offsetX: clamp(offsetX, -1, 1), offsetY: clamp(offsetY, -1, 1), changed: false };

  const framing = calculateFramingCrop({ sourceWidth, sourceHeight, targetWidth, targetHeight, face, eyeLineY, targetEyeLine, faceSafe, zoom, offsetX, offsetY, rules, maxZoom });
  const facePx = normalizedFacePixels(face, sourceWidth, sourceHeight);
  if (!facePx) return { offsetX: clamp(offsetX, -1, 1), offsetY: clamp(offsetY, -1, 1), changed: false, framing };

  const cropW = framing.crop.width;
  const cropH = framing.crop.height;
  const halfTravelX = Math.max(EPS, framing.travel.x / 2);
  const halfTravelY = Math.max(EPS, framing.travel.y / 2);
  const baseCropX = framing.center.x - cropW / 2;
  const baseCropY = framing.center.y - cropH / 2;
  const r = framing.rules;

  const xRanges = [
    [facePx.right - cropW, facePx.x],
    [facePx.centerX - cropW * (0.5 + r.centerTolerance), facePx.centerX - cropW * (0.5 - r.centerTolerance)]
  ];
  const [minX, maxX] = rangeIntersection(xRanges);
  const yRanges = [
    [facePx.bottom - cropH, facePx.y],
    [facePx.y - cropH * r.headroomMax, facePx.y - cropH * r.headroomMin]
  ];
  if (Number.isFinite(Number(eyeLineY))) {
    const eyeY = Number(eyeLineY) * sourceHeight;
    yRanges.push([eyeY - cropH * (r.targetEyeLine + r.eyeTolerance), eyeY - cropH * (r.targetEyeLine - r.eyeTolerance)]);
  }
  const [minY, maxY] = rangeIntersection(yRanges);

  const offsetXMin = (minX - baseCropX) / halfTravelX;
  const offsetXMax = (maxX - baseCropX) / halfTravelX;
  const offsetYMin = (minY - baseCropY) / halfTravelY;
  const offsetYMax = (maxY - baseCropY) / halfTravelY;

  const nextX = clamp(offsetX, clamp(offsetXMin, -1, 1), clamp(offsetXMax, -1, 1));
  const nextY = clamp(offsetY, clamp(offsetYMin, -1, 1), clamp(offsetYMax, -1, 1));

  return {
    offsetX: nextX,
    offsetY: nextY,
    changed: Math.abs(nextX - Number(offsetX || 0)) > EPS || Math.abs(nextY - Number(offsetY || 0)) > EPS,
    framing,
    allowedOffset: { x: [clamp(offsetXMin, -1, 1), clamp(offsetXMax, -1, 1)], y: [clamp(offsetYMin, -1, 1), clamp(offsetYMax, -1, 1)] }
  };
}

function panOffsetDelta({ deltaX = 0, deltaY = 0, viewportWidth, viewportHeight, cropWidth, cropHeight, travelX = 0, travelY = 0 }) {
  if (!(viewportWidth > 0) || !(viewportHeight > 0)) return { x: 0, y: 0 };
  const halfTravelX = Math.max(EPS, Number(travelX) / 2);
  const halfTravelY = Math.max(EPS, Number(travelY) / 2);
  const sourceDeltaX = -(Number(deltaX) || 0) * Number(cropWidth || 0) / viewportWidth;
  const sourceDeltaY = -(Number(deltaY) || 0) * Number(cropHeight || 0) / viewportHeight;
  return { x: sourceDeltaX / halfTravelX, y: sourceDeltaY / halfTravelY };
}

module.exports = { clamp, calculateFramingCrop, panOffsetDelta, getFramingZoomLimits, constrainFramingPan };
