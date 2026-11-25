const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');

assert(renderer.includes('function drawPhotoCover(canvas, image, slot, { showGuides = state.showGuides } = {})'),
  'Photo rendering must accept an explicit guide-visibility option.');
assert(renderer.includes('function drawFramingGuides(canvas, crop, { visible = state.showGuides } = {})'),
  'Guide rendering must support explicit visibility without mutating global state.');
assert(renderer.includes('drawPhotoCover(canvas, state.processedImage || state.sourceImage, placement, { showGuides: false });'),
  'Step 3 4×6 sheet preview must render clean photo tiles without framing guides.');
assert(renderer.includes('drawPhotoCover(tile, state.processedImage || state.sourceImage, placement, { showGuides: false });'),
  'Production/Step 4 print raster must explicitly render without framing guides.');
assert(!/function drawPrintSheetCanvas[\s\S]*?state\.showGuides\s*=\s*false[\s\S]*?return canvas;/.test(renderer),
  'Print raster rendering must not temporarily mutate global Step 3 guide state.');
assert(renderer.includes('drawPhotoCover(canvas, image, { w: dims.width, h: dims.height, layoutRotated: false });'),
  'Photo Framing & Adjustments must continue to use the normal guide-aware rendering path.');
assert(html.includes('Face and framing guides remain available in Photo Framing &amp; Adjustments and are not included in the sheet preview or print raster.'),
  'The Step 3 sheet-preview note must explain guide separation.');

console.log('PASS: v0.12.52 clean 4×6 sheet preview keeps guides only in Photo Framing & Adjustments');
