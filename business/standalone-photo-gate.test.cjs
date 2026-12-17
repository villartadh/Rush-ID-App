'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const {runnerForExe,gateForExe} = require('./standalone-photo-gate.cjs');
const input = name => fs.readFileSync(path.join(__dirname,'..','tools',name),'utf8');
const original = input('ldc/automation/playwright-electron-runner.js');

test('standalone adapter launches only the exact distributed app and checks its identity', () => {
  const s = runnerForExe(original);
  new vm.Script(s);
  assert(!s.includes("require.resolve('electron',"));
  assert(!s.includes('args: [ROOT]'));
  assert(s.includes("path.join(distribution, 'Rush ID Maker.exe')"));
  assert(s.includes('identity.packaged') && s.includes('identity.root') && s.includes('identity.exe'));
  assert(s.includes('env.PATH =') && s.includes('cwd: distribution'));
});

test('standalone runner preserves calibration and adds separate reviewed-sheet proof', () => {
  const s = runnerForExe(original);
  assert(s.includes('return renderPrintTestPage();'));
  assert(s.includes("getMenuItemById('rush-save-sheet')"));
  assert(s.includes("compressed.equals(chunks(sourceRaster,'IDAT'))"));
  assert(s.includes("chunks(saved,'pHYs')"));
  assert(s.includes('const sheetProof = await runPrintPdfRegression(step, reviewedSheet)'));
  assert(s.includes('raster.pages[0] !== preview.src'));
  assert(s.includes("path.join(packagedApp, 'src', 'engines', 'PrintEngine.js')"));
  assert(s.includes('sheetProof.pdf.imageXObjectCount < 1'));
  assert(s.includes('validatePrintPdfEvidence({ rasterDataUrl, pdfBuffer })'));
});

test('gate adapters preserve original assertions and use the packaged model', () => {
  for (const kind of ['runtime','ai']) {
    const source = input('hosted-windows-' + kind + '-gate.cjs');
    const adapted = gateForExe(kind, source);
    new vm.Script(adapted);
    for (const line of source.split('\n').filter(l => l.trim().startsWith('assert'))) {
      assert(adapted.includes(line));
    }
    if (kind === 'ai') assert(adapted.includes('resources/app/.face-engine/models/face_detection_yunet'));
    else assert(adapted.includes('report.artifacts.step4Sheet.status'));
  }
});

test('adapter fails closed on missing or ambiguous launch markers', () => {
  assert.throws(() => runnerForExe(original.replace('args: [ROOT],','')), /Unexpected standalone/);
  assert.throws(() => runnerForExe(original+'\nargs: [ROOT],'), /Unexpected standalone/);
  assert.throws(() => gateForExe('ai',''), /Unexpected standalone/);
  assert.throws(() => gateForExe('runtime',''), /Unexpected standalone/);
});
