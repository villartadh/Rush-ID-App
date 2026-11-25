const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const html = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8');
if (html.indexOf('diagnostics/monitor.js') > html.indexOf('src="renderer.js"')) throw new Error('Diagnostic monitor must load before renderer.');
if (renderer.indexOf('\npopulateTemplates();') < renderer.indexOf('const workflow =')) throw new Error('UI startup must follow workflow initialization.');
if (!/ResizeObserver/.test(renderer)) throw new Error('Responsive stage resize handling is missing.');
if (!/calc\(100vh - 210px\)/.test(styles)) throw new Error('Responsive stage height rule is missing.');
if (!/@media \(max-width:1250px\)/.test(styles) || !/@media \(max-width:900px\)/.test(styles)) throw new Error('Responsive breakpoints are missing.');
if (!pkg.version) throw new Error(`Expected package version metadata, got ${pkg.version}`);
console.log('PASS: renderer startup + responsive UI tests');
