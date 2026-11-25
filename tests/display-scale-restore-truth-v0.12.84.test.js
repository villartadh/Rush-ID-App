const assert = require('assert');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const controller = require(path.join(ROOT,'tools/ldc/lib/display-scale-controller.js'));
const runner = require('fs').readFileSync(path.join(ROOT,'tools/ldc/lib/display-scaling-runner.js'),'utf8');

function screenAt(scaleFactorRef) {
  return {
    getPrimaryDisplay() {
      const sf = scaleFactorRef.value;
      return {
        id: 1,
        scaleFactor: sf,
        bounds: {x:0,y:0,width:1920,height:1080},
        workArea: {x:0,y:0,width:1920,height:1032},
        size: {width:1920,height:1080},
        workAreaSize: {width:1920,height:1032}
      };
    }
  };
}

(async () => {
  const same = { value: 1 };
  let calls = 0;
  const already = await controller.restoreScale(screenAt(same), 100, {
    allowNonWindows: true,
    runProcess: async () => { calls += 1; return { code:0, stdout:'', stderr:'' }; }
  });
  assert.strictEqual(already.ok, true);
  assert.strictEqual(already.status, 'ALREADY_AT_TARGET');
  assert.strictEqual(already.requested.status, 'NOT_NEEDED');
  assert.strictEqual(already.verified.alreadyAtTarget, true);
  assert.strictEqual(calls, 0, 'restoration must not launch Settings when Windows is already at the original scale');

  const moving = { value: 1.25 };
  const restored = await controller.restoreScale(screenAt(moving), 100, {
    allowNonWindows: true,
    pollMs: 1,
    timeoutMs: 100,
    runProcess: async () => {
      moving.value = 1;
      return { code:0, stdout:'{"ok":true,"action":"Set","targetPercent":100,"status":"REQUESTED","detail":"ok","selectedName":"100%"}\n', stderr:'' };
    }
  });
  assert.strictEqual(restored.ok, true);
  assert.strictEqual(restored.status, 'RESTORED');
  assert.strictEqual(restored.verified.ok, true);

  assert(runner.includes('restoreScale(screenApi, originalPercent'), 'display scaling runner must use truthful restore helper');
  assert(runner.includes("restoreMethod: restoreResult.status"), 'report must retain whether restore changed Settings or was already satisfied');
  console.log('PASS v0.12.84 restore truthfulness: already-restored Windows state is PASS without a false Settings failure, while actual restoration remains independently verified.');
})().catch(error => { console.error(error); process.exitCode = 1; });
