'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function enumerate(pkg) {
  const groups = String(pkg.scripts.test || '').split(/\s*&&\s*/);
  assert.equal(groups.length, 160, 'historical group count changed');
  const commands = groups.flatMap(entry => {
    const match = /^npm run ([\w:.-]+)$/.exec(entry);
    assert(match && typeof pkg.scripts[match[1]] === 'string', 'unexpected aggregate entry: ' + entry);
    return pkg.scripts[match[1]].split(/\s*&&\s*/).map(command => {
      const m = /^node (tests\/[\w.-]+\.test\.js)$/.exec(command);
      assert(m, 'unexpected test command: ' + command);
      return { group: match[1], file: m[1] };
    });
  });
  assert.equal(commands.length, 366, 'historical command count changed');
  return commands;
}

function run(root, reportFile) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'BUSINESS-PILOT-MANIFEST.json'), 'utf8'));
  assert.equal(pkg.version, '0.14.0');
  assert.equal(manifest.version, pkg.version);
  assert.match(manifest.sourceCommit, /^[a-f0-9]{40}$/);
  assert.equal(manifest.sourceCommit, process.env.GITHUB_SHA, 'exact source identity required');
  const commands = enumerate(pkg);
  // Validate the complete list before executing, including repeated historical commands.
  for (const { file } of commands) {
    assert(Object.hasOwn(manifest.files, file), 'test not in candidate manifest: ' + file);
    assert(fs.statSync(path.join(root, file)).isFile(), 'missing test: ' + file);
  }
  const results = [];
  for (const [index, { group, file }] of commands.entries()) {
    const started = Date.now();
    const r = spawnSync(process.execPath, [file], {
      cwd: root, encoding: 'utf8', timeout: 180000, maxBuffer: 32 * 1024 * 1024,
      env: process.env, windowsHide: true
    });
    const status = !r.error && r.status === 0 ? 'PASS' : 'FAIL';
    results.push({ group, file, status, exitCode: r.status, errorCode: r.error?.code || null, durationMs: Date.now() - started });
    console.log(status + ' [' + (index + 1) + '/' + commands.length + '] ' + group + ' ' + file);
    if (status === 'FAIL') {
      // Test output belongs in the hosted synthetic-data log, never in the portable report.
      if (r.stdout) process.stdout.write(r.stdout.slice(-12000));
      if (r.stderr) process.stderr.write(r.stderr.slice(-12000));
      if (r.error) console.error(r.error.message);
    }
  }
  const passed = results.filter(r => r.status === 'PASS').length;
  const report = { schemaVersion: 1, release: pkg.version, sourceCommit: manifest.sourceCommit,
    status: passed === commands.length ? 'PASS' : 'FAIL', commandCount: commands.length, passed, results };
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  console.log(report.status + ': ' + passed + '/' + commands.length + ' historical commands; no failures ignored.');
  return report.status === 'PASS' ? 0 : 1;
}
module.exports = { enumerate, run };
if (require.main === module) {
  assert(process.argv.length === 4, 'usage: node business/pilot-full-regression.cjs <candidate> <report>');
  process.exitCode = run(path.resolve(process.argv[2]), path.resolve(process.argv[3]));
}
