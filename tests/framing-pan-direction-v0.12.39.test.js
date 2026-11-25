const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const pkg = require(path.join(root, 'package.json'));

assert(renderer.includes('if (event.button !== 0 || !state.framingPanMode || !state.sourceImage) return;'), 'Framing pan must use the primary/left mouse button only.');
assert(renderer.includes('const deltaX = event.clientX - state.framingPanStartX;'), 'Horizontal pointer delta must be measured directly.');
assert(renderer.includes('const deltaY = event.clientY - state.framingPanStartY;'), 'Vertical pointer delta must be measured directly.');
assert(renderer.includes('panOffsetDelta({'), 'Framing pan must use the dedicated transform module.');
assert(!renderer.includes('zoom - 1 + .25'), 'Pan sensitivity must not use the previous non-linear zoom-dependent formula.');
assert(renderer.includes('state.editor.offsetX = Math.max(-1, Math.min(1, state.framingPanOriginX + delta.x));'), 'Horizontal pan must remain bounded.');
assert(renderer.includes('state.editor.offsetY = Math.max(-1, Math.min(1, state.framingPanOriginY + delta.y));'), 'Vertical pan must remain bounded.');
assert(renderer.includes('canvas.setPointerCapture(event.pointerId);'), 'Pointer capture must keep dragging continuous.');
console.log('PASS: current framing pan direction, sensitivity, and two-axis drag contract');
