'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { checkRuntime } = require('./standalone-runtime.cjs');

test('uses the extracted interpreter, isolated mode and bounded startup', () => {
  const root = path.resolve('app with spaces');
  const result = checkRuntime(root, (exe, args, opts) => {
    assert.equal(exe, path.join(root, '.face-engine', 'Scripts', 'python.exe'));
    assert.equal(opts.cwd, path.dirname(exe));
    assert.deepEqual(args.slice(0, 3), ['-I', '-B', '-c']);
    assert.equal(opts.windowsHide, true);
    assert.equal(opts.timeout, 20000);
    return { status: 0, stdout: 'RUSH_VISION_READY\r\n' };
  });
  assert.equal(result, null);
});

test('missing launcher, timeout and unconfirmed success give only safe recovery guidance', () => {
  for (const failure of [{ error: Error('private') }, { signal: 'SIGTERM' }, { status: 0, stdout: 'private' },
    { status: 43, stderr: 'private' }, { status: 44 }, { status: null }]) {
    const warning = checkRuntime('private', () => failure);
    assert.match(warning, /Extract the entire ZIP/);
    assert.doesNotMatch(warning, /private|Redistributable/);
  }
});

// Exercise the real Python decision tree with controlled extension imports.
for (const missing of ['msvcp140.dll', 'msvcp140_1.dll', 'neither']) {
  test('classifies extension import failure when missing ' + missing, () => {
    const warning = checkRuntime('app', (_, args) => {
      const fixture = `
import ctypes, sys
sys.modules['cv2'] = None
def load(name, winmode):
    assert winmode == 0x800
    if name == '${missing}':
        raise OSError('private detail')
ctypes.WinDLL = load
`;
      const p = spawnSync(process.platform === 'win32' ? 'python' : 'python3',
        ['-I', '-B', '-c', fixture + args[3]], { encoding: 'utf8' });
      assert.equal(p.status, missing === 'neither' ? 43 : 42);
      return p;
    });
    assert.match(warning, missing === 'neither' ? /Extract the entire ZIP/ : /Visual C\+\+ v14 Redistributable \(x64\)/);
    assert.doesNotMatch(warning, /private detail/);
  });
}

const { installRuntime, offerSetup } = require('./standalone-runtime.cjs');
const missingRuntime = checkRuntime('app', () => ({status:42}));
test('only launch the Windows alias with a fixed interactive x64 package', async () => {
  const local = path.resolve('User Files');
  let calls = 0;
  const launch = (file,args,opts,done) => {
    calls++;
    assert.equal(file,path.join(local,'Microsoft','WindowsApps','winget.exe'));
    assert.deepEqual(args,['install','--id','Microsoft.VCRedist.2015+.x64','--exact','--source','winget','--interactive']);
    assert.equal(opts.shell,false);
    assert.equal(opts.cwd,path.dirname(file));
    assert.equal(opts.timeout,600000);
    done(null);
  };
  assert.equal(await installRuntime(local,launch),true);
  for (const invalid of [undefined,'','relative']) assert.equal(await installRuntime(invalid,launch),false);
  assert.equal(calls,1);
  assert.equal(await installRuntime(local,()=>{throw Error('private');}),false);
  assert.equal(await installRuntime(local,(_f,_a,_o,done)=>done(Error('private'))),false);
});

for (const [name,initial,response,after,expected] of [
  ['healthy',null,0,null,[]],
  ['other damage','Extract again',0,null,['error']],
  ['skip',missingRuntime,1,null,['ask']],
  ['dismiss',missingRuntime,undefined,null,['ask']],
  ['verified repair',missingRuntime,0,null,['ask','install','ready']],
  ['unresolved',missingRuntime,0,missingRuntime,['ask','install','error']]
]) test('runtime setup: '+name,async()=>{
  const events=[];
  let probes=0;
  const dialog={
    showErrorBox:(_title,message)=>{assert.equal(message,after||initial);events.push('error');},
    showMessageBox:async options=>{
      if(options.type==='info')events.push('ready');
      else {assert.equal(options.defaultId,1);assert.equal(options.cancelId,1);events.push('ask');}
      return {response};
    }
  };
  await offerSetup('root',dialog,()=>probes++?after:initial,async()=>{events.push('install');return !!after;});
  assert.deepEqual(events,expected);
  assert.equal(probes,expected.includes('install')?2:1);
});
