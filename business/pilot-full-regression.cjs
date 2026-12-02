'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const baselineSha = 'aa83823d538a0181d9f05f205c6d2f6f6c5f8968';
const identityChecks = new Set([
  'tests/ai-photo-uat-automation-v0.13.6.test.js',
  'tests/automation-plan-version-title-sync-v0.13.6.test.js',
  'tests/release-packaging-integrity-v0.13.6.test.js',
]);
const sourceLane = file => identityChecks.has(file) ? 'accepted-v0.13.6' : 'business-candidate-v0.14.0';
function baselineRoot(root) {
  const git = (...args) => {
    const result = spawnSync('git', ['-C',root,...args], {encoding:'utf8',windowsHide:true});
    assert.equal(result.status,0,'unable to verify accepted baseline checkout');
    return result.stdout.trim();
  };
  assert.equal(git('rev-parse','HEAD'),baselineSha,'wrong accepted release revision');
  assert.equal(git('status','--porcelain','--untracked-files=no'),'','accepted baseline checkout has modified files');
  const pkg = JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
  assert.equal(pkg.version,'0.13.6','wrong accepted release version');
  return root;
}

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

function run(root, reportFile, accepted) {
  const baseline = baselineRoot(accepted);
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
  const routed = commands.filter(({file}) => identityChecks.has(file));
  assert.equal(routed.length, identityChecks.size, 'wrong count of historical version-identity checks');
  assert.deepEqual(new Set(routed.map(({file})=>file)), identityChecks);
  for (const {file} of routed) assert(fs.statSync(path.join(baseline,file)).isFile(),'missing accepted release check: '+file);
  const results = [];
  for (const [index, { group, file }] of commands.entries()) {
    const lane = sourceLane(file);
    const started = Date.now();
    const r = spawnSync(process.execPath, [file], {
      cwd: lane === 'accepted-v0.13.6' ? baseline : root, encoding: 'utf8', timeout: 180000, maxBuffer: 32 * 1024 * 1024,
      env: process.env, windowsHide: true
    });
    const status = !r.error && r.status === 0 ? 'PASS' : 'FAIL';
    results.push({ group, file, lane, status, exitCode: r.status, errorCode: r.error?.code || null, durationMs: Date.now() - started });
    console.log(status + ' [' + (index + 1) + '/' + commands.length + '] ' + lane + ' ' + group + ' ' + file);
    if (status === 'FAIL') {
      // Test output belongs in the hosted synthetic-data log, never in the portable report.
      if (r.stdout) process.stdout.write(r.stdout.slice(-12000));
      if (r.stderr) process.stderr.write(r.stderr.slice(-12000));
      if (r.error) console.error(r.error.message);
    }
  }
  const passed = results.filter(r => r.status === 'PASS').length;
  const report = { schemaVersion: 2, release: pkg.version, sourceCommit: manifest.sourceCommit, acceptedRelease: '0.13.6', acceptedReleaseCommit: baselineSha,
    status: passed === commands.length ? 'PASS' : 'FAIL', commandCount: commands.length, passed, results };
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  console.log(report.status + ': ' + passed + '/' + commands.length + ' historical commands; no failures ignored.');
  return report.status === 'PASS' ? 0 : 1;
}
module.exports = { enumerate, run, sourceLane, baselineRoot };
if (require.main === module) {
  assert(process.argv.length === 5, 'usage: node business/pilot-full-regression.cjs <candidate> <report> <accepted-checkout>');
  process.exitCode = run(path.resolve(process.argv[2]), path.resolve(process.argv[3]), path.resolve(process.argv[4]));
}
