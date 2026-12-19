'use strict';
// Run the existing versioned gates from a disposable external harness. Never add
// automation, test data, or test-only entry points to the distributed executable.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function once(source, marker, replacement) {
  if (source.split(marker).length !== 2) throw Error('Unexpected standalone harness input: ' + marker);
  return source.replace(marker, () => replacement);
}

function runnerForExe(source) {
  const changes = [
    ["const CURRENT_RELEASE =", `const distribution = path.resolve(process.env.RUSH_TEST_DISTRIBUTION);
const packagedApp = path.join(distribution, 'resources', 'app');
const CURRENT_RELEASE =`],
    ["path.join(ROOT, 'src', 'engines', 'PrintEngine.js')", "path.join(packagedApp, 'src', 'engines', 'PrintEngine.js')"],
    ["require(require.resolve('electron', { paths: [ROOT] }))", "path.join(distribution, 'Rush ID Maker.exe')"],
    ["'<PROJECT_ELECTRON>'", "'<STANDALONE_EXE>'"],
    ["delete env.ELECTRON_RUN_AS_NODE;", `for (const key of Object.keys(env)) {
      if (/^(path|python.*|node.*|electron.*|rush_test_.*)$/i.test(key)) delete env[key];
    }
    env.PATH = [path.join(process.env.SystemRoot, 'System32'), process.env.SystemRoot].join(path.delimiter);`],
    ["args: [ROOT],", "args: [],"],
    ["cwd: ROOT,", "cwd: distribution,"],
    ["context = electronApp.context();", `const identity = await electronApp.evaluate(({app}) =>
      ({exe:process.execPath, root:app.getAppPath(), version:app.getVersion(), packaged:app.isPackaged}));
    if (!identity.packaged || identity.version !== '0.14.0' || identity.version !== plan.release ||
        path.resolve(identity.exe) !== electronExecutable || path.resolve(identity.root) !== packagedApp)
      throw Error('Unexpected packaged executable identity');
    context = electronApp.context();`],
    // Exercise the actual reviewed sheet in addition to the original calibration proof.
    ["async function runPrintPdfRegression(step) {", "async function runPrintPdfRegression(step, sheet = null) {"],
    ["path.join(automationDir, 'print-pdf')", "path.join(automationDir, sheet ? 'step4-sheet' : 'print-pdf')"],
    ["const rasterDataUrl = await page.evaluate(", "const rasterDataUrl = sheet || await page.evaluate("],
    ["report.artifacts.printPdf = {", "report.artifacts[sheet ? 'step4Sheet' : 'printPdf'] = {"],
    ["const validated = await page.evaluate(async ({ sourceJobId", `const reviewedSheet = await page.evaluate(() => {
        const preview = document.getElementById('printPreviewImage');
        if (document.body.dataset.workflowStep !== '4' || !preview || preview.hidden ||
            !preview.complete || preview.naturalWidth !== 1800 || preview.naturalHeight !== 1200)
          throw Error('Step 4 sheet unavailable');
        const raster = renderPrintRaster();
        if (raster.dpi !== 300 || !raster.pages.length || raster.pages[0] !== preview.src)
          throw Error('Reviewed sheet differs from production print raster');
        return raster.pages[0];
      });
      // Exercise the packaged menu callback. Only the two OS dialogs are
      // automated here. The main process writes a real file for the synthetic job.
      const savedPath = path.join(automationDir, 'operator-sheet.png');
      await electronApp.evaluate(async ({ BrowserWindow, Menu, dialog }, filePath) => {
        const item = Menu.getApplicationMenu().getMenuItemById('rush-save-sheet');
        const photo = BrowserWindow.getAllWindows().find(win => win.webContents.getURL().endsWith('/src/index.html'));
        if (!photo || !item) throw Error('Missing photo window or PNG export action');
        const message = dialog.showMessageBox, save = dialog.showSaveDialog;
        let timer;
        try {
          await new Promise((resolve, reject) => {
            let warned = false, picked = false;
            timer = setTimeout(() => reject(Error('PNG export did not finish')), 12000);
            dialog.showMessageBox = async (owner, options) => {
              if (owner !== photo) reject(Error('Incorrect export owner'));
              if (options.type === 'warning') {
                if (options.defaultId !== 1 || !options.detail.includes('outside the encrypted vault'))
                  reject(Error('Missing private copy warning'));
                warned = true;
              } else if (warned && picked && options.message.includes('Sheet saved')) resolve(true);
              else reject(Error('Export interrupted: ' + options.message));
              return {response:0};
            };
            dialog.showSaveDialog = async (owner, options) => {
              if (owner !== photo || !warned || options.defaultPath !== 'Rush-ID-4x6-sheet-1.png')
                reject(Error('Unexpected PNG prompt'));
              picked = true;
              return { canceled:false, filePath };
            };
            item.click({}, photo);
          });
        } finally {
          clearTimeout(timer);
          dialog.showMessageBox = message;
          dialog.showSaveDialog = save;
        }
      }, savedPath);
      const expectedSheets = await page.evaluate(() => getLayout().sheets.length);
      const [workspace] = await Promise.all([
        electronApp.waitForEvent('window',{timeout:15000}),
        electronApp.evaluate(({Menu})=>Menu.getApplicationMenu().getMenuItemById('rush-business-workspace').click())
      ]);
      try {
        const waitStatus = text => workspace.waitForFunction(
          msg=>document.getElementById('status').textContent.includes(msg),text,{timeout:12000});
        await waitStatus('Administrator access required');
        await workspace.fill('#pin','123456');
        await workspace.fill('#confirm','123456');
        await workspace.click('#unlock');
        await waitStatus('PIN configured');
        await workspace.fill('#pin','123456');
        await workspace.click('#unlock');
        await waitStatus('workspace unlocked');
        await workspace.fill('#serviceId','sheet-test');
        await workspace.fill('#serviceName','Synthetic sheet');
        await workspace.fill('#price','10');
        await workspace.check('#active');
        await workspace.click('#saveService');
        await waitStatus('Service saved');
        await workspace.fill('#orderId','sheet-order-1');
        await workspace.fill('#quantity',expectedSheets===1?'2':'1');
        await workspace.click('#useSheets');
        await waitStatus('Imported ');
        if (await workspace.inputValue('#quantity')!==String(expectedSheets) ||
            await workspace.textContent('#orderSummary')) throw Error('Unexpected draft handoff');
        await workspace.click('#createOrder');
        await waitStatus('Order created');
        if (await workspace.textContent('#ledgerOrder')!=='Order sheet-order-1')
          throw Error('Unexpected order after handoff');
        await workspace.click('#lock');
        await workspace.locator('#workspace').waitFor({state:'hidden'});
        if (await workspace.inputValue('#quantity')!=='1') throw Error('Draft remained after lock');
      } finally { await workspace.close(); }
      if (await page.evaluate(()=>document.getElementById('printPreviewImage').src)!==reviewedSheet)
        throw Error('Handoff changed the reviewed photo');
      const saved = fs.readFileSync(savedPath);
      const sourceRaster = decodePngDataUrl(reviewedSheet).buffer;
      const chunks = (png, kind) => {
        const data = [];
        for (let pos = 8; pos + 12 <= png.length;) {
          const size = png.readUInt32BE(pos);
          if (png.toString('ascii', pos+4, pos+8) === kind)
            data.push(png.subarray(pos+8, pos+8+size));
          pos += size+12;
        }
        return Buffer.concat(data);
      };
      const compressed = chunks(saved,'IDAT');
      if (!saved.subarray(0,8).equals(sourceRaster.subarray(0,8)) ||
          !chunks(saved,'IHDR').equals(chunks(sourceRaster,'IHDR')) ||
          !compressed.length || !compressed.equals(chunks(sourceRaster,'IDAT')) ||
          chunks(saved,'pHYs').toString('hex') !== '00002e2300002e2301')
        throw Error('Exported PNG differs from reviewed 300 DPI sheet');
      report.artifacts.operatorPng = { status:'PASS', sha256:sha256(savedPath), dpi:300 };
      const sheetProof = await runPrintPdfRegression(step, reviewedSheet);
      if (sheetProof.pdf.imageXObjectCount < 1 ||
          sha256(path.join(sessionDir, sheetProof.artifacts.pdf.path)) !== sheetProof.pdf.sha256)
        throw Error('Invalid on-disk Step 4 PDF');
      const validated = await page.evaluate(async ({ sourceJobId`],
  ];
  return changes.reduce((code, [from, to]) => once(code, from, to), source);
}

function gateForExe(kind, source) {
  if (kind === 'ai') {
    return once(source, "path.join(root,'.face-engine/models/face_detection_yunet_2023mar.onnx')",
      "path.join(process.env.RUSH_TEST_DISTRIBUTION,'resources/app/.face-engine/models/face_detection_yunet_2023mar.onnx')");
  }
  assert.equal(kind, 'runtime');
  const check = "assert.equal(report.artifacts.printPdf.pageCount,1);";
  return once(source, check, check + `
  assert.equal(report.environment.electronExecutable,'<STANDALONE_EXE>');
  assert.equal(report.steps.length,42);
  assert.equal(report.artifacts.step4Sheet.status,'PASS');
  assert.equal(report.artifacts.step4Sheet.pageCount,1);
  assert.equal(report.artifacts.operatorPng.status,'PASS');
  assert.equal(report.artifacts.operatorPng.dpi,300);
  assert.match(report.artifacts.operatorPng.sha256,/^[a-f0-9]{64}$/i);
  console.log('PASS: packaged Business menu saved the reviewed PNG with identical pixels at 300 DPI using automated dialogs.');
  assert.notEqual(report.artifacts.step4Sheet.raster.sha256,report.artifacts.printPdf.raster.sha256);
  console.log('PASS: packaged EXE reviewed Step 4 raster matches production output, 1800x1200 at 300 DPI, 4x6 PDF file verified.');`);
}

function run(distribution, pilot, expected) {
  assert.equal(process.platform, 'win32');
  assert.equal(process.env.GITHUB_ACTIONS, 'true');
  assert.match(expected, /^[a-f0-9]{40}$/);
  const meta = JSON.parse(fs.readFileSync(path.join(distribution, 'STANDALONE-MANIFEST.json')));
  const input = JSON.parse(fs.readFileSync(path.join(pilot, 'BUSINESS-PILOT-MANIFEST.json')));
  for (const m of [meta, input]) {
    assert.equal(m.sourceCommit, expected);
    assert.equal(m.version, '0.14.0');
    assert.equal(m.acceptedBaseline, 'aa83823d538a0181d9f05f205c6d2f6f6c5f8968');
  }
  const root = fs.mkdtempSync(path.join(__dirname, '..', 'standalone-harness-'));
  try {
    const automation = 'tools/ldc/automation/';
    const runner = automation + 'playwright-electron-runner.js';
    const read = p => fs.readFileSync(path.join(pilot, p), 'utf8');
    const write = (p, code) => fs.writeFileSync(path.join(root, p), code, {flag: 'wx'});
    fs.mkdirSync(path.join(root, automation), {recursive:true});
    for (const p of ['package.json', ...['stale-release-guard.js','print-pdf-proof.js',
      'plan-v0.14.0.json','plan-ai-uat-v0.14.0.json'].map(n => automation + n)]) {
      fs.copyFileSync(path.join(pilot,p), path.join(root,p));
    }
    const fixtures = 'tools/ldc/fixtures/ai-photo-uat';
    fs.cpSync(path.join(pilot, fixtures), path.join(root, fixtures), {recursive:true});
    write(runner, runnerForExe(read(runner)));
    for (const kind of ['runtime', 'ai']) {
      const gate = 'tools/hosted-windows-' + kind + '-pilot-gate.cjs';
      write(gate, gateForExe(kind,read(gate)));
      const result = spawnSync(process.execPath, [path.join(root,gate)], {
        cwd:root, env:{...process.env,RUSH_TEST_DISTRIBUTION:distribution}, stdio:'inherit',
        timeout:12*60*1000, windowsHide:true,
      });
      assert.ifError(result.error);
      assert.equal(result.status, 0, 'Standalone ' + kind + ' gate failed');
    }
  } finally {
    fs.rmSync(root, {recursive:true,force:true});
  }
}
if (require.main === module) run(path.resolve(process.argv[2]), path.resolve(process.argv[3]), process.argv[4]);
module.exports = {runnerForExe,gateForExe};
