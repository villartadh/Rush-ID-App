'use strict';
// Hosted Windows engineering smoke, not clean-OS/operator/physical acceptance.
// Playwright lives in the test checkout, never in the delivered package.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { _electron } = require('playwright-core');

async function main() {
  assert.equal(process.platform, 'win32');
  assert.equal(process.env.GITHUB_ACTIONS, 'true');
  const root = path.resolve(process.argv[2]);
  const exe = path.join(root, 'Rush ID Maker.exe');
  const appRoot = path.join(root, 'resources', 'app');
  const python = path.join(appRoot, '.face-engine', 'Scripts', 'python.exe');
  const modelDir = path.join(appRoot, '.face-engine', 'models');
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-standalone-smoke-'));
  const systemRoot = process.env.SystemRoot;
  assert(systemRoot);
  // Restrict the child process PATH, and remove Python/Node/Electron overrides.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
    !/^(path|python.*|node.*|electron.*|rush_id_.*)$/i.test(key)));
  Object.assign(env, {
    PATH: [path.join(systemRoot, 'System32'), systemRoot].join(path.delimiter),
    RUSH_ID_AUTOMATION_USER_DATA: path.join(sandbox, 'profile'),
    RUSH_ID_AUTOMATION_EVIDENCE_ROOT: sandbox,
  });
  let app, stage = 'bundled vision runtime';
  async function launch() {
    app = await _electron.launch({ executablePath: exe, args: [], cwd: root, env, timeout: 30000 });
    assert.equal(await app.evaluate(({ app }) => app.getVersion()), '0.14.0');
    assert.equal(path.resolve(await app.evaluate(({ app }) => app.getAppPath())), appRoot);
    assert.equal(path.resolve(await app.evaluate(({ app }) => app.getPath('userData'))), env.RUSH_ID_AUTOMATION_USER_DATA);
    const photo = await app.firstWindow({ timeout: 30000 });
    await photo.locator('#photoState').waitFor({ state: 'visible' });
    return photo;
  }
  async function openBusiness() {
    const pending = app.waitForEvent('window');
    await app.evaluate(({ Menu }) => {
      const menu = Menu.getApplicationMenu().getMenuItemById('rush-business-workspace');
      if (!menu) throw Error('Missing Business menu');
      menu.click();
    });
    const biz = await pending;
    await biz.locator('#unlock').waitFor({ state: 'visible' });
    await biz.waitForFunction(() => !document.getElementById('unlock').disabled);
    return biz;
  }
  async function unlock(biz) {
    await biz.locator('#pin').fill('123456');
    await biz.locator('#unlock').click();
    await biz.waitForFunction(() => document.getElementById('status').textContent.includes('workspace unlocked'));
  }
  try {
    const { checkRuntime } = require(path.join(appRoot, 'business', 'standalone-runtime.cjs'));
    assert.equal(checkRuntime(appRoot, (command, args, opts) =>
      spawnSync(command, args, { ...opts, env })), null, 'Packaged runtime preflight failed');
    console.log('PASS: packaged photo startup check with restricted PATH');
    // Load both exact offline models using the relocated interpreter.
    const probe = spawnSync(python, ['-c',
      "import sys,pathlib,cv2,numpy,onnxruntime as ort; m=pathlib.Path(sys.argv[1]); " +
      "assert cv2.FaceDetectorYN.create(str(m/'face_detection_yunet_2023mar.onnx'),'',(320,320)) is not None; " +
      "s=ort.InferenceSession(str(m/'modnet-photographic.onnx'),providers=['CPUExecutionProvider']); assert s.get_inputs(); " +
      "assert all(pathlib.Path(x.__file__).resolve().is_relative_to(pathlib.Path(sys.executable).resolve().parent) for x in (cv2,numpy,ort))",
      modelDir], { cwd: sandbox, env, timeout: 120000, windowsHide: true });
    assert.equal(probe.error, undefined);
    assert.equal(probe.status, 0, 'Bundled vision probe failed');
    console.log('PASS: relocated bundled Python imports and both model loads with restricted PATH');
    stage = 'native packaged EXE launch';
    const photo = await launch();
    const before = await photo.locator('#photoState').textContent();
    assert(await photo.evaluate(() => typeof window.RushBusiness === 'undefined'));
    stage = 'synthetic Business catalog';
    const biz = await openBusiness();
    assert.equal(await biz.evaluate(async () => (await window.RushBusiness.action('catalog',null,{})).code), 'ADMIN_REQUIRED');
    await biz.locator('#pin').fill('123456');
    await biz.locator('#confirm').fill('123456');
    await biz.locator('#unlock').click();
    await biz.waitForFunction(() => document.getElementById('status').textContent.includes('PIN configured.'));
    await unlock(biz);
    await biz.locator('#serviceId').fill('standalone-synthetic');
    await biz.locator('#serviceName').fill('Standalone synthetic ID');
    await biz.locator('#price').fill('100');
    await biz.locator('#saveService').click();
    await biz.waitForFunction(() => document.getElementById('status').textContent === 'Service saved.');
    assert.equal(await photo.locator('#photoState').textContent(), before);
    await app.close(); app = null;
    stage = 'process restart and retention';
    await launch();
    const reopened = await openBusiness();
    assert(await reopened.locator('#workspace').isHidden());
    await unlock(reopened);
    assert((await reopened.locator('#catalog').textContent()).includes('Standalone synthetic ID'));
    assert(fs.existsSync(path.join(env.RUSH_ID_AUTOMATION_USER_DATA,'business-workspace','business.sqlite')));
    await app.close(); app = null;
    console.log('PASS: packaged EXE launch, synthetic catalog workflow, photo isolation and retention across process restart.');
  } catch {
    throw Error('Standalone engineering smoke failed at stage: ' + stage);
  } finally {
    if (app) await app.close();
    fs.rmSync(sandbox, { recursive: true, force: true });
  }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
