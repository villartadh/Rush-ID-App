'use strict';
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// Import the actual extensions before opening a photo. A restricted PATH alone
// cannot establish portability because Windows also searches System32.
const probe = `
import ctypes, pathlib, sys
try:
    import cv2, numpy, onnxruntime
except (ImportError, OSError):
    for name in ('msvcp140.dll', 'msvcp140_1.dll'):
        try:
            ctypes.WinDLL(name, winmode=0x800)  # LOAD_LIBRARY_SEARCH_SYSTEM32
        except OSError:
            sys.exit(42)
    sys.exit(43)
root = pathlib.Path(sys.executable).resolve().parent
if not all(pathlib.Path(m.__file__).resolve().is_relative_to(root) for m in (cv2, numpy, onnxruntime)):
    sys.exit(44)
print('RUSH_VISION_READY')
`;

const help = 'Install or repair the Microsoft Visual C++ v14 Redistributable (x64) from Microsoft. ' +
  'See START-HERE.txt in the extracted folder. Restart Rush ID Maker after setup.';
const repair = 'The photo tools could not start. Extract the entire ZIP into a new folder. ' +
  'Check the Windows requirements in START-HERE.txt. Keep your existing data and backups.';

function checkRuntime(appRoot, run = spawnSync) {
  const cwd = path.join(appRoot, '.face-engine', 'Scripts');
  const result = run(path.join(cwd, 'python.exe'), ['-I', '-B', '-c', probe],
    { cwd, windowsHide: true, timeout: 20000, encoding: 'utf8' });
  if (result.error || result.signal) return repair;
  if (result.status === 42) return help;
  return result.status === 0 && result.stdout?.trim() === 'RUSH_VISION_READY' ? null : repair;
}

// Use the Windows App Installer alias directly. Never search the current
// directory or PATH, accept license terms, or elevate the application.
function installRuntime(local, launch = require('node:child_process').execFile) {
  if (!local || !path.isAbsolute(local)) return Promise.resolve(false);
  const executable = path.join(local, 'Microsoft', 'WindowsApps', 'winget.exe');
  return new Promise(resolve => {
    try {
      launch(executable, ['install', '--id', 'Microsoft.VCRedist.2015+.x64',
        '--exact', '--source', 'winget', '--interactive'],
        { shell: false, cwd: path.dirname(executable), timeout: 600000, windowsHide: true },
        error => resolve(!error));
    } catch { resolve(false); }
  });
}

async function offerSetup(root, dialog, probeRuntime = checkRuntime,
                          install = installRuntime, local = process.env.LOCALAPPDATA) {
  const warning = probeRuntime(root);
  if (!warning) return;
  if (warning !== help) return dialog.showErrorBox('Photo tools need attention', warning);
  const choice = await dialog.showMessageBox({
    type: 'warning', title: 'Photo tools need attention',
    message: 'Install the missing Microsoft Visual C++ runtime for photo tools?',
    detail: 'Windows Package Manager will download the x64 runtime. Review the Microsoft installer and any Windows prompts. You can skip setup and still use Business and backups. See START-HERE.txt for manual setup.',
    buttons: ['Start setup', 'Skip for now'], defaultId: 1, cancelId: 1
  });
  if (choice.response !== 0) return;
  await install(local);
  // The actual imports decide readiness, including after cancellation, a
  // concurrent repair or a setup exit code that requests a restart.
  const remaining = probeRuntime(root);
  if (remaining) return dialog.showErrorBox('Photo tools still need attention', remaining);
  await dialog.showMessageBox({ type: 'info', title: 'Photo tools', message: 'Photo tools are ready.', buttons: ['OK'] });
}

module.exports = { checkRuntime, installRuntime, offerSetup };
