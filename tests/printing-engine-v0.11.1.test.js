const assert = require('assert');
const fs = require('fs');
const path = require('path');
const {
  DEFAULT_PAPER,
  inchesToMicrons,
  normalizePrintProfile,
  validatePrintJob,
  buildPrintHtml
} = require('../src/printing/print-engine.js');
const { TARGET_PRINTER, isTargetPrinter } = require('../src/printing/printer-target.js');

assert.strictEqual(inchesToMicrons(6), 152400);
assert.strictEqual(inchesToMicrons(4), 101600);
assert.strictEqual(TARGET_PRINTER.model, 'Epson L11050');
assert.strictEqual(TARGET_PRINTER.primaryPaper.id, '4x6');
assert.strictEqual(isTargetPrinter({ name:'EPSON L11050 Series' }), true);
assert.strictEqual(isTargetPrinter({ name:'Epson L121' }), false);
assert.deepStrictEqual(DEFAULT_PAPER, { id:'4x6', name:'4 × 6 in', widthIn:6, heightIn:4 });

const profile = normalizePrintProfile({
  id:'test', printerName:'Epson L11050', dpi:600, borderless:true,
  calibration:{scaleX:1.002, scaleY:.998, offsetXIn:.01, offsetYIn:-.02}
});
assert.strictEqual(profile.dpi, 600);
assert.strictEqual(profile.borderless, true);
assert.strictEqual(profile.paper.widthIn, 6);
assert.strictEqual(profile.paper.heightIn, 4);
assert.strictEqual(profile.scaleX, 1.002);
assert.strictEqual(profile.offsetYIn, -.02);
const reloadedProfile = normalizePrintProfile(profile);
assert.strictEqual(reloadedProfile.scaleX, 1.002);
assert.strictEqual(reloadedProfile.scaleY, .998);
assert.strictEqual(reloadedProfile.offsetXIn, .01);
assert.strictEqual(reloadedProfile.offsetYIn, -.02);

const valid = validatePrintJob({ profile, copies:2, jobId:'JOB-1', imageData:'data:image/png;base64,AAAA' });
assert.strictEqual(valid.ok, true);
assert.strictEqual(valid.copies, 2);
assert.strictEqual(validatePrintJob({ profile, copies:0, imageData:'data:image/png;base64,AAAA' }).ok, false);
assert.strictEqual(validatePrintJob({ profile, copies:1, imageData:'not-an-image' }).code, 'IMAGE_REQUIRED');
assert.strictEqual(validatePrintJob({ profile:{...profile, printerName:''}, copies:1, imageData:'data:image/png;base64,AAAA' }).code, 'PRINTER_REQUIRED');

const html = buildPrintHtml({ pages:['data:image/png;base64,AAAA','data:image/png;base64,BBBB'], copies:2, calibration:{scaleX:1.001,scaleY:.999,offsetXIn:.01,offsetYIn:-.01} });
assert.match(html, /@page\{size:6in 4in;margin:0\}/);
assert.match(html, /width:6.006in/);
assert.match(html, /height:3.996in/);
assert.match(html, /left:0.01in/);
assert.match(html, /top:-0.01in/);
assert.strictEqual((html.match(/class="page"/g) || []).length, 4);

const mainSource = fs.readFileSync(path.join(__dirname,'..','src','main.js'),'utf8');
assert.match(mainSource, /printers-list/);
assert.match(mainSource, /printer-target/);
assert.match(mainSource, /isTargetPrinter/);
const printingServiceSource = fs.readFileSync(path.join(__dirname,'..','src','services','PrintingService.js'),'utf8');
assert.match(printingServiceSource, /webContents\.print/);
const preload = fs.readFileSync(path.join(__dirname,'..','src','preload.js'),'utf8');
assert.match(preload, /getPrinters/);
assert.match(preload, /printJob/);
const indexHtml = fs.readFileSync(path.join(__dirname,'..','src','index.html'),'utf8');
['testPrint','printJob'].forEach(id => assert.match(indexHtml, new RegExp(`id=\"${id}\"`)));
['printerSelect','refreshPrinters','printCopies','printDpi','printQuality','printBorderless','printScaleX','printScaleY','printOffsetX','printOffsetY','savePrinterProfile','loadPrinterProfile'].forEach(id => assert.doesNotMatch(indexHtml, new RegExp(`id=\"${id}\"`)));
const renderer = fs.readFileSync(path.join(__dirname,'..','src','renderer.js'),'utf8');
assert.match(renderer, /renderPrintRaster/);
assert.match(renderer, /printJob/);
console.log('PASS: v0.11.2 printing engine contracts');
const os = require('os');
const { createPrinterProfileStore } = require('../src/printing/printer-profile-store.js');
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-print-profile-'));
const store = createPrinterProfileStore({ app: { getPath: () => tempRoot }, log: () => {} });
const saved = store.save({ printerName:'Epson L11050', dpi:600, borderless:true, calibration:{scaleX:1.003,scaleY:.997,offsetXIn:.02,offsetYIn:-.01} });
assert.strictEqual(saved.ok, true);
const listed = store.list();
assert.strictEqual(listed.length, 1);
assert.strictEqual(listed[0].printerName, 'Epson L11050');
assert.strictEqual(listed[0].scaleX, 1.003);
assert.strictEqual(listed[0].scaleY, .997);
assert.strictEqual(listed[0].offsetXIn, .02);
assert.strictEqual(listed[0].offsetYIn, -.01);
store.remove(saved.profile.id);
assert.strictEqual(store.list().length, 0);
fs.rmSync(tempRoot, { recursive:true, force:true });
console.log('PASS: printer profile persistence contract');
