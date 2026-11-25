const fs = require('fs');
const path = require('path');
const pkg = require('../package.json');
const py = fs.readFileSync(path.join(__dirname, '..', 'tools', 'face-detector.py'), 'utf8');
const ps = fs.readFileSync(path.join(__dirname, '..', 'tools', 'install-face-engine.ps1'), 'utf8');
const notices = fs.readFileSync(path.join(__dirname, '..', 'THIRD_PARTY_NOTICES.md'), 'utf8');

if (!pkg.version) throw new Error(`Expected package version metadata, got ${pkg.version}`);
for (const token of [
  'FaceDetectorYN.create',
  'face_detection_yunet_2023mar.onnx',
  'yunet-local-0.9.17',
  'yunet-nms-v0.9.17',
  'selectedFaceIndex',
  'detectorEngine',
  'rightEye',
  'leftEye',
  'score',
  'OpenCV FaceDetectorYN',
  'max_side = 1600',
  'INTER_AREA',
  '0.60, 0.30, 5000',
  'inferenceScale',
  'inferenceSize'
]) {
  if (!py.includes(token)) throw new Error(`YuNet detector contract missing: ${token}`);
}
for (const token of [
  'face_detection_yunet_2023mar.onnx',
  '8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4',
  'pollen-robotics/face_detection_yunet_2023mar'
]) {
  if (!ps.includes(token)) throw new Error(`YuNet installer contract missing: ${token}`);
  if (!notices.includes(token)) throw new Error(`YuNet notice missing: ${token}`);
}
if (!py.includes('run_haar_fallback')) throw new Error('Haar fallback provider missing.');
console.log('PASS: v0.9.17 YuNet face detector contract');
