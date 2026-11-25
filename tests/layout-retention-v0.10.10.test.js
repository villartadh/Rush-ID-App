const fs = require('fs');
const path = require('path');
const renderer = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.html'), 'utf8');
const pkg = require('../package.json');
function assert(c,m){if(!c)throw new Error(m)}
assert(!!pkg.version, 'package version must be present');
assert(renderer.includes('LAST_LAYOUT_PREFS_KEY'), 'layout preference storage missing');
assert(renderer.includes('persistLayoutSnapshot();'), 'layout changes must persist the current snapshot');
assert(renderer.includes('Number.isFinite(savedMargin)'), 'reprint must restore a saved zero-valued margin safely');
assert(renderer.includes('Number.isFinite(savedGap)'), 'reprint must restore a saved zero-valued gap safely');
assert(renderer.includes('state.currentSheet = Number.isInteger(pkg.currentSheet)'), 'reprint must restore the last preview sheet');
assert(renderer.includes('proc.showGuides === true'), 'reprint must restore AI guide visibility');
assert(html.includes('id="livePreviewGuides" type="checkbox"> AI Guides'), 'AI Guides must be explicitly toggleable and default off');
console.log('PASS: v0.10.18 layout retention + AI guide toggle contract');
