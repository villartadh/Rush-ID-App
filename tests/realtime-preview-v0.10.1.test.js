const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
function assert(condition, message) { if (!condition) throw new Error(message); }
assert(!!pkg.version, 'package version must be present');
assert(html.includes('id="livePreviewCanvas"'), 'live preview canvas missing');
assert(html.includes('Photo preview &amp; cutout'), 'live preview heading missing');
assert(html.includes('id="livePreviewGuides"'), 'live preview guides toggle missing');
assert(renderer.includes('function renderLivePreview()'), 'renderLivePreview function missing');
assert(renderer.includes('getLivePreviewDimensions'), 'live preview dimensions helper missing');
assert(renderer.includes('renderLivePreview();'), 'live preview must be refreshed by renderer');
assert(renderer.includes('drawMatteTouchupCanvas();'), 'live preview canvas renderer missing');
console.log('PASS: realtime preview contract');
