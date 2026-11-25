const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { analyzeFace } = require('../src/photo/face-analysis');
const { getFramingZoomLimits } = require('../src/photo/framing-transform');

const root = path.resolve(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');

// YuNet can label eyes anatomically, producing reversed X ordering in image
// coordinates. An upright face must normalize near zero, not +/-180 degrees.
const reversedEyes = analyzeFace({
  x: 0.33, y: 0.17, width: 0.30, height: 0.38,
  landmarks: {
    leftEye: { x: 0.5471596, y: 0.3057463 },
    rightEye: { x: 0.4127332, y: 0.3008831 },
    nose: { x: 0.47355, y: 0.38479 },
    leftMouth: { x: 0.53346, y: 0.44331 },
    rightMouth: { x: 0.40824, y: 0.43742 }
  }
});
assert.ok(Math.abs(reversedEyes.eyeRollDeg) < 5, `upright reversed-eye ordering should normalize near zero, got ${reversedEyes.eyeRollDeg}`);

// Face-safe limits may recommend a tighter crop, but rendering must never force
// a persistent zoom above 1 merely by opening/rerendering Step 3.
const limits = getFramingZoomLimits({
  sourceWidth: 1263, sourceHeight: 1245, targetWidth: 2, targetHeight: 2,
  face: { x: 0.330185456, y: 0.174323674, width: 0.303305462, height: 0.381273213 },
  eyeLineY: 0.303314701,
  maxZoom: 5
});
assert.strictEqual(limits.min, 1, 'face-safe rendering must not auto-enlarge the persistent editor zoom');
assert.ok(limits.max >= 1 && limits.max < 5, 'unsafe maximum zoom should still be constrained');

// Step 3 rendering is pure with respect to the persistent framing transform.
const renderWorkspace = renderer.match(/function renderFramingWorkspace\(\) \{[\s\S]*?\n\}/)?.[0] || '';
assert(renderWorkspace.includes('const framingBeforeRender = getFramingSnapshot()'));
assert(renderWorkspace.includes('Pure render attempted to mutate framing state; mutation rejected'));
assert(!renderWorkspace.includes('constrainCurrentFramingTransform();'), 'Step 3 render must not mutate the transform through constraint application');

// Zoom changes no longer recenter pan as an unrelated side effect.
assert(!/state\.editor\.zoom = next; \}, \{ recenter: true \}/.test(renderer), 'zoom controls must preserve pan position');

// Auto Frame must use normalized eye-roll and a tolerance dead-zone.
assert(renderer.includes('Math.abs(detectedRoll) > rollTolerance'));
assert(renderer.includes('state.editor.rotation = correction;'));

// Reprint must rehydrate and route to Step 3, not directly to Step 4/print.
assert(renderer.includes("logEvent('INFO', 'REPRINT', 'Reprint requested'"));
assert(renderer.includes("logEvent('INFO','REPRINT','Reprint routed to Step 3 for framing review'"));
assert(renderer.includes('workflow.completed=new Set([1,2]);'));
assert(renderer.includes('workflow.current=3;'));
assert(renderer.includes('enterWorkflowStep(3, { allowLocked: true });'));
assert(!renderer.includes('workflow.completed=new Set([1,2,3,4]); workflow.current=4;'), 'reprint must not bypass Step 3 review');

// Reprint restores face/framing state and Step 4 preview must report readiness.
assert(renderer.includes('state.faceAnalysis=proc.faceAnalysis|| (state.faceGuide ? analyzeFace(state.faceGuide) : null);'));
assert(renderer.includes("'Step 4 package preview generation started'"));
assert(renderer.includes("'Step 4 package preview ready'"));
assert(renderer.includes("'Step 4 package preview not ready'"));
assert(renderer.includes('Saved photo assets are unavailable. Reprint cannot continue.'));
assert(renderer.includes('The restored package has no printable 4×6 sheet.'));

console.log('PASS: v0.12.47 framing stability, eye-roll, reprint routing and Step 4 preview contracts');
