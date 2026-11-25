const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { analyzeFace } = require('../src/photo/face-analysis');
const { planAutoFrameTransform } = require('../src/photo/auto-frame');

const root = path.resolve(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const preload = fs.readFileSync(path.join(root, 'src', 'preload.js'), 'utf8');
const service = fs.readFileSync(path.join(root, 'src', 'services', 'RendererComputeService.js'), 'utf8');

const squareFace = {
  x: 0.33018545602298593,
  y: 0.17432367409089483,
  width: 0.30330546206174536,
  height: 0.38127321296906375,
  landmarks: {
    rightEye: { x: 0.41273319721221924, y: 0.30088311433792114 },
    leftEye: { x: 0.5471596121788025, y: 0.30574628710746765 },
    nose: { x: 0.473550409078598, y: 0.3847939074039459 },
    rightMouth: { x: 0.4082399606704712, y: 0.4374229311943054 },
    leftMouth: { x: 0.5334640741348267, y: 0.4433107078075409 }
  }
};
const squareAnalysis = analyzeFace(squareFace);
const square = planAutoFrameTransform({
  sourceWidth: 1263,
  sourceHeight: 1245,
  targetWidth: 487,
  targetHeight: 487,
  targetWidthIn: 2,
  targetHeightIn: 2,
  targetDpi: 300,
  face: squareFace,
  eyeLineY: squareAnalysis.eyeLineY,
  targetEyeLine: 0.40,
  faceAnalysis: squareAnalysis,
  maxZoom: 5
});

assert.strictEqual(square.strategy, 'joint-eye-line-head-scale-search-v0.12.59');
assert.strictEqual(square.quality.status, 'PASS', 'Known square source should Auto Frame to PASS when a valid joint solution exists.');
assert(square.zoom > 1.15 && square.zoom < 1.25, `Known square source should tighten crop near 1.20×, got ${square.zoom}`);
assert(Math.abs(square.quality.eyeLine - 0.40) < 0.002, `Eye line should converge to target, got ${square.quality.eyeLine}`);
assert(square.quality.faceHeightRatio >= square.rules.headRatioMin && square.quality.faceHeightRatio <= square.rules.headRatioMax, 'Joint solution must keep head scale in the accepted range.');
assert(square.quality.contained, 'Joint solution must keep the face contained.');
assert(square.quality.resolutionOk, 'Joint solution must retain 300-DPI crop resolution for 2×2 output.');

const portraitFace = {
  x: 0.32559701641851024,
  y: 0.2269634355340536,
  width: 0.3673369483315851,
  height: 0.4255752173937819,
  landmarks: {
    rightEye: { x: 0.41339051723480225, y: 0.3394896388053894 },
    leftEye: { x: 0.6061031222343445, y: 0.34575697779655457 },
    nose: { x: 0.5091952681541443, y: 0.44856682419776917 },
    rightMouth: { x: 0.4142382740974426, y: 0.5155169367790222 },
    leftMouth: { x: 0.5892223119735718, y: 0.5212298035621643 }
  }
};
const portraitAnalysis = analyzeFace(portraitFace);
const portrait = planAutoFrameTransform({
  sourceWidth: 1147,
  sourceHeight: 1371,
  targetWidth: 431,
  targetHeight: 431,
  targetWidthIn: 2,
  targetHeightIn: 2,
  targetDpi: 300,
  face: portraitFace,
  eyeLineY: portraitAnalysis.eyeLineY,
  targetEyeLine: 0.40,
  faceAnalysis: portraitAnalysis,
  maxZoom: 5
});
assert.strictEqual(portrait.quality.status, 'PASS');
assert(Math.abs(portrait.quality.eyeLine - 0.40) < 0.002, 'Already-feasible portrait source should retain an exact eye-line solution.');
assert(Math.abs(portrait.zoom - 1) < 0.01, `Already-feasible portrait source should not be needlessly enlarged, got ${portrait.zoom}`);

assert(service.includes('const { planAutoFrameTransform } = require("../photo/auto-frame.js");'), 'Trusted compute service must own the Auto Frame optimizer.');
assert(service.includes('case "planAutoFrameTransform": return planAutoFrameTransform(...values);'), 'Trusted compute service must expose the Auto Frame optimizer operation.');
assert(preload.includes('syncCompute("planAutoFrameTransform"'), 'Sandboxed preload must expose Auto Frame only through trusted compute IPC.');
assert(renderer.includes('planAutoFrameTransform({'), 'Step 3 Auto Frame must call the joint optimizer.');
assert(renderer.includes('state.editor.zoom = Number(automatic.zoom) || 1;'), 'Auto Frame must apply optimizer zoom.');
assert(renderer.includes('state.editor.offsetY = Number(automatic.offsetY) || 0;'), 'Auto Frame must apply optimizer vertical position.');
assert(renderer.includes('"Auto Frame joint optimization selected"'), 'Diagnostic Monitor must record optimizer selection telemetry.');

console.log('PASS: v0.12.59 Auto Frame jointly optimizes eye line and head scale while preserving safe framing constraints');
