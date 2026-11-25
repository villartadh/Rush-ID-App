const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
function assert(condition, message) { if (!condition) throw new Error(message); }
assert(!!pkg.version, 'package version must be present');
assert(!html.includes('id="orientationPreviewCanvas"'), 'Realtime Orientation Preview must be removed from Step 3.');
assert(!html.includes('Realtime Orientation Preview'), 'Realtime Orientation Preview heading must be removed.');
assert(!renderer.includes('function renderOrientationPreview()'), 'Orientation preview renderer must be removed.');
assert(html.includes('id="framingCanvas"'), 'Package & Frame canvas must remain the authoritative preview.');
console.log('PASS: orientation preview removal contract');
