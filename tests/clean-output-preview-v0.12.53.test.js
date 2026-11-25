const assert = require('assert');
const fs = require('fs');
const path = require('path');

const renderer = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.html'), 'utf8');

const start = renderer.indexOf('function renderSheet(layout)');
const end = renderer.indexOf('function updateEditorLabels()', start);
assert(start >= 0 && end > start, 'renderSheet must remain present.');
const renderSheet = renderer.slice(start, end);

assert(!renderSheet.includes('className = "tag"'),
  '4×6 sheet preview must not place per-photo size tags on the sheet.');
assert(!renderSheet.includes('className = "rotation"'),
  '4×6 sheet preview must not place orientation labels on the sheet.');
assert(!renderSheet.includes('0° upright') && !renderSheet.includes('↻ layout'),
  '4×6 sheet preview must be free of per-photo orientation annotation text.');
assert(renderSheet.includes('drawPhotoCover(canvas, state.processedImage || state.sourceImage, placement, { showGuides: false });'),
  '4×6 sheet preview must remain framing-guide free.');
assert(renderSheet.includes('drawCutGuide(canvas.getContext("2d"), 0, 0, canvas.width, canvas.height, 2);'),
  '4×6 sheet preview must retain fine cut-edge outlines.');

assert(renderer.includes('itemDims'),
  'Package/editor UI must retain physical size information outside the sheet.');
assert(html.includes('Per-photo size/orientation annotations remain in the editing/package UI'),
  'Preview note must explain output-only sheet annotation behavior.');

const printStart = renderer.indexOf('function drawPrintSheetCanvas(');
const printEnd = renderer.indexOf('function renderPrintRaster()', printStart);
assert(printStart >= 0 && printEnd > printStart, 'Production print raster function must remain present.');
const printRaster = renderer.slice(printStart, printEnd);
assert(!printRaster.includes('fillText('), 'Production print raster must not add text annotations.');
assert(printRaster.includes('drawCutGuide(ctx, x, y, w, h'), 'Production print raster must retain cut-edge outlines.');

console.log('PASS: v0.12.53 output-only 4×6 preview removes per-photo annotations while preserving cut guides and editor metadata');
