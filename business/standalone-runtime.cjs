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

module.exports = { checkRuntime };
