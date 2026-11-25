const EPS = 1e-8;
const { buildFramingRules } = require('./framing-rules');
const { analyzeFace } = require('./face-analysis');

function evaluateFramingQuality(
  sourceWidth,
  sourceHeight,
  crop,
  face,
  eyeLineY = null,
  targetEyeLine = 0.40,
  targetWidthIn = 2,
  targetHeightIn = 2,
  targetDpi = 300,
  options = {}
) {
  if (!(sourceWidth > 0 && sourceHeight > 0)) throw new Error('Source dimensions are required.');
  if (!crop || !(crop.width > 0 && crop.height > 0)) throw new Error('A valid crop is required.');

  const rules = buildFramingRules(options.rules || null, {
    targetEyeLine,
    dpi: targetDpi,
    ...(options.ruleOverrides || {})
  });
  const analysis = options.faceAnalysis || analyzeFace(face);
  const cropX = Number(crop.x), cropY = Number(crop.y), cropW = Number(crop.width), cropH = Number(crop.height);
  const faceX = Number(face?.x) * sourceWidth, faceY = Number(face?.y) * sourceHeight;
  const faceW = Number(face?.width) * sourceWidth, faceH = Number(face?.height) * sourceHeight;
  const faceValid = [faceX, faceY, faceW, faceH].every(Number.isFinite) && faceW > 0 && faceH > 0;
  const contained = faceValid && faceX >= cropX - EPS && faceY >= cropY - EPS && faceX + faceW <= cropX + cropW + EPS && faceY + faceH <= cropY + cropH + EPS;
  const topRoom = faceValid ? (faceY - cropY) / cropH : 0;
  const faceCenterX = faceValid ? (faceX + faceW / 2 - cropX) / cropW : 0.5;
  const actualEye = Number.isFinite(Number(eyeLineY)) ? (Number(eyeLineY) * sourceHeight - cropY) / cropH : null;
  const eyeTarget = rules.targetEyeLine;
  const eyeError = actualEye == null ? null : Math.abs(actualEye - eyeTarget);
  const faceHeightRatio = faceValid ? faceH / cropH : 0;
  const faceSizeOk = faceValid && faceHeightRatio >= rules.headRatioMin && faceHeightRatio <= rules.headRatioMax;
  const centerOk = faceValid && Math.abs(faceCenterX - 0.5) <= rules.centerTolerance;
  const headroomOk = faceValid && topRoom >= rules.headroomMin && topRoom <= rules.headroomMax;
  const eyeOk = actualEye == null || eyeError <= rules.eyeTolerance;
  const rollDeg = Number.isFinite(Number(analysis?.eyeRollDeg)) ? Number(analysis.eyeRollDeg) : null;
  const rollOk = rollDeg == null || Math.abs(rollDeg) <= rules.maxRollDeg;
  const requiredW = Math.max(1, Number(targetWidthIn) * rules.dpi);
  const requiredH = Math.max(1, Number(targetHeightIn) * rules.dpi);
  const resolutionOk = cropW >= requiredW && cropH >= requiredH;
  const landmarksOk = analysis?.landmarksComplete === true;

  let score = 0;
  if (contained) score += 25;
  if (eyeOk) score += 20;
  if (headroomOk) score += 15;
  if (centerOk) score += 10;
  if (faceSizeOk) score += 15;
  if (resolutionOk) score += 10;
  if (rollOk) score += 5;

  const issues = [];
  if (!faceValid) issues.push('Face data is unavailable.');
  else if (!contained) issues.push('Face is outside the crop.');
  if (actualEye == null) issues.push('Eye line was not detected; face geometry is being used.');
  else if (!eyeOk) issues.push(`Eye line is ${actualEye.toFixed(3)}; target is ${eyeTarget.toFixed(3)}.`);
  if (!headroomOk && faceValid) issues.push(`Headroom is ${topRoom.toFixed(3)}; preferred range is ${rules.headroomMin.toFixed(2)}–${rules.headroomMax.toFixed(2)}.`);
  if (!centerOk && faceValid) issues.push('Face is horizontally off-center.');
  if (!faceSizeOk && faceValid) issues.push(`Face height is ${(faceHeightRatio * 100).toFixed(1)}%; preferred range is ${(rules.headRatioMin * 100).toFixed(0)}–${(rules.headRatioMax * 100).toFixed(0)}%.`);
  if (!resolutionOk) issues.push(`Crop resolution is below the ${rules.dpi} DPI target for this template.`);
  if (!rollOk) issues.push(`Eye-line roll is ${rollDeg.toFixed(1)}°; straighten the photo before printing.`);
  if (analysis?.available && !landmarksOk) issues.push('Some facial landmarks are unavailable; geometry checks are less precise.');

  const status = !contained || score < 70 ? 'ADJUST' : score < 85 || issues.length ? 'CHECK' : 'PASS';
  return {
    score,
    status,
    rules,
    contained,
    faceDetected: !!analysis?.available,
    landmarksComplete: landmarksOk,
    eyeLine: actualEye,
    targetEyeLine: eyeTarget,
    eyeError,
    eyeRollDeg: rollDeg,
    rollOk,
    headroom: topRoom,
    faceCenterX,
    faceHeightRatio,
    cropPixels: { width: cropW, height: cropH },
    requiredPixels: { width: requiredW, height: requiredH },
    resolutionOk,
    issues
  };
}

module.exports = { evaluateFramingQuality };
