const EPS = 1e-8;

function finite(value) {
  return Number.isFinite(Number(value));
}

function point(value) {
  if (!value || !finite(value.x) || !finite(value.y)) return null;
  return { x: Number(value.x), y: Number(value.y) };
}

function analyzeFace(face = null) {
  const box = face && finite(face.x) && finite(face.y) && finite(face.width) && finite(face.height)
    ? { x: Number(face.x), y: Number(face.y), width: Number(face.width), height: Number(face.height) }
    : null;
  const landmarks = face?.landmarks || {};
  const leftEye = point(landmarks.leftEye);
  const rightEye = point(landmarks.rightEye);
  const nose = point(landmarks.nose);
  const leftMouth = point(landmarks.leftMouth);
  const rightMouth = point(landmarks.rightMouth);
  const eyes = leftEye && rightEye ? { left: leftEye, right: rightEye } : null;
  const eyeCenter = eyes ? { x: (leftEye.x + rightEye.x) / 2, y: (leftEye.y + rightEye.y) / 2 } : null;
  const eyeDx = eyes ? rightEye.x - leftEye.x : null;
  const eyeDy = eyes ? rightEye.y - leftEye.y : null;
  const eyeDistance = eyes ? Math.hypot(eyeDx, eyeDy) : null;
  let eyeRollDeg = eyes ? Math.atan2(eyeDy, eyeDx) * 180 / Math.PI : null;
  // YuNet eye labels are anatomical (subject-left / subject-right), so their
  // X ordering can be reversed in image coordinates. Eye-line roll is an
  // undirected line angle: normalize it modulo 180 degrees to [-90, 90].
  // Without this normalization an upright face can incorrectly report about
  // +/-180 degrees and trigger a false rotation correction.
  if (eyeRollDeg != null) {
    while (eyeRollDeg > 90) eyeRollDeg -= 180;
    while (eyeRollDeg < -90) eyeRollDeg += 180;
  }
  const mouthCenter = leftMouth && rightMouth ? { x: (leftMouth.x + rightMouth.x) / 2, y: (leftMouth.y + rightMouth.y) / 2 } : null;

  let landmarkCount = 0;
  for (const value of [leftEye, rightEye, nose, leftMouth, rightMouth]) if (value) landmarkCount++;

  return {
    available: !!box,
    box,
    score: finite(face?.score) ? Number(face.score) : null,
    landmarks: { leftEye, rightEye, nose, leftMouth, rightMouth },
    eyes,
    eyeCenter,
    eyeLineY: eyeCenter?.y ?? null,
    eyeDistance,
    eyeRollDeg,
    mouthCenter,
    landmarkCount,
    landmarksComplete: landmarkCount >= 3,
    area: box ? Math.max(0, box.width * box.height) : 0,
    source: 'local-face-detector'
  };
}

module.exports = { analyzeFace, finite, point, EPS };
