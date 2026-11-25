const { spawn } = require('child_process');
const path = require('path');

function runPython(command, scriptPath, input) {
  return new Promise((resolve) => {
    let settled = false;
    let timeout = null;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve(result);
    };

    let child;
    try {
      child = spawn(command, [scriptPath], { windowsHide: true });
    } catch (error) {
      finish({ ok: false, error: error.message || String(error) });
      return;
    }

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', d => { stdout += d.toString(); });
    child.stderr.on('data', d => { stderr += d.toString(); });

    child.on('error', err => {
      finish({ ok: false, error: err.message || String(err) });
    });

    child.on('close', code => {
      if (code !== 0 && !stdout.trim()) {
        finish({ ok: false, error: stderr || `Python exited with code ${code}.` });
        return;
      }
      try {
        finish(JSON.parse(stdout));
      } catch {
        finish({ ok: false, error: stderr || 'Face detector returned invalid output.' });
      }
    });

    // The Python process can terminate before the image has finished writing
    // to stdin (for example when OpenCV is missing). Electron/Node otherwise
    // emits an unhandled EPIPE and crashes the main process. Treat that as a
    // normal detector failure and let the renderer show the error instead.
    child.stdin.on('error', () => {});
    try {
      child.stdin.end(input);
    } catch (error) {
      finish({ ok: false, error: error.message || String(error) });
    }

    timeout = setTimeout(() => {
      try { child.kill(); } catch {}
      finish({ ok: false, error: 'Local face detection timed out after 20 seconds.' });
    }, 20000);
  });
}

async function detectFaceFromBuffer(buffer) {
  const scriptPath = path.join(__dirname, 'face-detector.py');
  const root = path.resolve(__dirname, '..');
  const localPython = process.platform === 'win32'
    ? path.join(root, '.face-engine', 'Scripts', 'python.exe')
    : path.join(root, '.face-engine', 'bin', 'python');
  const commands = [localPython, ...(process.platform === 'win32' ? ['py', 'python'] : ['python3', 'python'])];
  for (const command of commands) {
    const result = await runPython(command, scriptPath, buffer);
    if (result && result.ok !== false) return result;
    if (result && !/not found|ENOENT|spawn .* failed/i.test(result.error || '')) return result;
  }
  return { ok: false, error: 'Python was not found. Install the local face engine or Python 3.' };
}

module.exports = { detectFaceFromBuffer, runPython };
