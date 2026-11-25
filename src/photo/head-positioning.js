const EPS = 1e-8;

/**
 * Plans an ID-photo crop using a detected face and optional eye-line.
 * All face/eye coordinates are normalized to the source image.
 * targetEyeLine is the desired vertical position of the eye center in the output crop.
 */
function planHeadPositionedCrop(sourceWidth, sourceHeight, targetWidth, targetHeight, face, eyeLineY = null, options = {}) {
  if (!(sourceWidth > 0 && sourceHeight > 0)) throw new Error("Source image dimensions are required.");
  if (!(targetWidth > 0 && targetHeight > 0)) throw new Error("Target dimensions are required.");

  const targetRatio = targetWidth / targetHeight;
  const sourceRatio = sourceWidth / sourceHeight;
  const headroom = Math.max(0, Math.min(0.5, Number(options.headroom ?? 0.18)));
  const facePadding = Math.max(0, Number(options.facePadding ?? 0.08));
  const targetEyeLine = Math.max(0.2, Math.min(0.65, Number(options.targetEyeLine ?? 0.40)));
  const targetHeadRatio = Math.max(0.20, Math.min(0.70, Number(options.targetHeadRatio ?? 0.42)));

  const fx = Math.max(0, Math.min(1, Number(face?.x ?? 0.25)));
  const fy = Math.max(0, Math.min(1, Number(face?.y ?? 0.2)));
  const fw = Math.max(EPS, Math.min(1 - fx, Number(face?.width ?? 0.5)));
  const fh = Math.max(EPS, Math.min(1 - fy, Number(face?.height ?? 0.5)));

  let cropW;
  let cropH;
  if (sourceRatio > targetRatio) {
    cropH = sourceHeight;
    cropW = cropH * targetRatio;
  } else {
    cropW = sourceWidth;
    cropH = cropW / targetRatio;
  }

  const faceHeightPx = fh * sourceHeight;
  const targetCropH = faceHeightPx / targetHeadRatio;
  if (targetCropH > 0 && targetCropH < cropH) {
    cropH = targetCropH;
    cropW = cropH * targetRatio;
  }
  const minFaceW = fw * sourceWidth * (1 + facePadding * 2);
  const minFaceH = fh * sourceHeight * (1 + facePadding * 2);
  if (cropW < minFaceW) { cropW = minFaceW; cropH = cropW / targetRatio; }
  if (cropH < minFaceH) { cropH = minFaceH; cropW = cropH * targetRatio; }

  cropW = Math.min(cropW, sourceWidth);
  cropH = Math.min(cropH, sourceHeight);

  const faceCenterX = (fx + fw / 2) * sourceWidth;
  const faceTop = fy * sourceHeight;
  const faceBottom = (fy + fh) * sourceHeight;

  // Prefer the eye line when available. Otherwise use the upper face region.
  const eyeY = Number.isFinite(Number(eyeLineY))
    ? Number(eyeLineY) * sourceHeight
    : faceTop + faceHeightPx * 0.42;

  let x = faceCenterX - cropW / 2;
  let y = eyeY - cropH * targetEyeLine;

  // Keep enough space above the head/face according to headroom.
  const minimumTop = faceTop - cropH * headroom;
  y = Math.min(y, minimumTop);

  // Keep the entire face inside the crop.
  y = Math.min(y, faceTop);
  y = Math.max(y, faceBottom - cropH);

  x = Math.max(0, Math.min(sourceWidth - cropW, x));
  y = Math.max(0, Math.min(sourceHeight - cropH, y));

  const actualEyeLine = (eyeY - y) / cropH;

  return {
    x,
    y,
    width: cropW,
    height: cropH,
    targetRatio,
    eyeLineY: Number.isFinite(actualEyeLine) ? actualEyeLine : targetEyeLine,
    targetEyeLine
  };
}

module.exports = { planHeadPositionedCrop };
