/**
 * Visual framing guide geometry.
 * Face and eye coordinates are normalized to the source image [0,1].
 * Crop coordinates are source pixels.
 */
function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value)));
}

function faceToCrop(face, crop, canvasWidth, canvasHeight, sourceWidth, sourceHeight) {
  if (!face || !crop || !(crop.width > 0) || !(crop.height > 0) || !(sourceWidth > 0) || !(sourceHeight > 0)) return null;
  const fx = face.x * sourceWidth;
  const fy = face.y * sourceHeight;
  const fw = face.width * sourceWidth;
  const fh = face.height * sourceHeight;
  const x = (fx - crop.x) / crop.width;
  const y = (fy - crop.y) / crop.height;
  const w = fw / crop.width;
  const h = fh / crop.height;
  return {
    x: x * canvasWidth,
    y: y * canvasHeight,
    width: w * canvasWidth,
    height: h * canvasHeight,
    visibleX: Math.max(0, x),
    visibleY: Math.max(0, y),
    visibleW: Math.max(0, Math.min(1, x + w) - Math.max(0, x)),
    visibleH: Math.max(0, Math.min(1, y + h) - Math.max(0, y))
  };
}

function eyeLineToCanvas(eyeLineY, crop, canvasHeight, sourceHeight) {
  if (!Number.isFinite(Number(eyeLineY)) || !crop || !(crop.height > 0) || !(sourceHeight > 0)) return null;
  const sourceY = Number(eyeLineY) * sourceHeight;
  const normalized = (sourceY - crop.y) / crop.height;
  return clamp01(normalized) * canvasHeight;
}

function targetEyeLineToCanvas(targetEyeLine, canvasHeight) {
  if (!Number.isFinite(Number(targetEyeLine))) return null;
  return clamp01(targetEyeLine) * canvasHeight;
}

function centerLineToCanvas(canvasWidth) {
  return canvasWidth / 2;
}

function headroomLineToCanvas(face, crop, canvasHeight, sourceHeight, ratio = 0.18) {
  if (!face || !crop || !(crop.height > 0) || !(sourceHeight > 0)) return null;
  const faceTop = (face.y * sourceHeight - crop.y) / crop.height;
  const line = faceTop - Math.max(0, Number(ratio) || 0);
  return clamp01(line) * canvasHeight;
}

function buildGuideGeometry({ face, eyeLineY, targetEyeLine, crop, width, height, sourceWidth, sourceHeight, headroom = 0.18 }) {
  return {
    face: faceToCrop(face, crop, width, height, sourceWidth, sourceHeight),
    detectedEyeY: eyeLineToCanvas(eyeLineY, crop, height, sourceHeight),
    targetEyeY: targetEyeLineToCanvas(targetEyeLine, height),
    centerX: centerLineToCanvas(width),
    headroomY: headroomLineToCanvas(face, crop, height, sourceHeight, headroom)
  };
}

module.exports = {
  faceToCrop,
  eyeLineToCanvas,
  targetEyeLineToCanvas,
  centerLineToCanvas,
  headroomLineToCanvas,
  buildGuideGeometry
};
