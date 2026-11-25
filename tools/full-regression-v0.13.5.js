#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const aggregate = String(pkg.scripts.test || '');
const names = [...aggregate.matchAll(/npm\s+run\s+([^\s&]+)/g)].map((m) => m[1]);
if (!names.length) throw new Error('No npm-run test entries found in package test script.');

const started = Date.now();
const results = [];
for (let i = 0; i < names.length; i += 1) {
  const name = names[i];
  const command = pkg.scripts[name];
  if (!command) throw new Error(`Missing package script: ${name}`);
  const label = `[${String(i + 1).padStart(3, '0')}/${names.length}] ${name}`;
  process.stdout.write(`RUN  ${label}\n`);
  const t0 = Date.now();
  const r = spawnSync(command, {
    cwd: ROOT,
    shell: true,
    encoding: 'utf8',
    timeout: 3 * 60 * 1000,
    env: process.env,
    maxBuffer: 32 * 1024 * 1024
  });
  const durationMs = Date.now() - t0;
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  const status = r.error || r.status !== 0 ? 'FAIL' : 'PASS';
  results.push({ name, status, exitCode: r.status, durationMs, timedOut: r.error?.code === 'ETIMEDOUT' });
  process.stdout.write(`${status} ${label} (${durationMs} ms)\n`);
  if (status !== 'PASS') {
    const report = { schemaVersion: 1, release: pkg.version, status: 'FAIL', startedAt: new Date(started).toISOString(), finishedAt: new Date().toISOString(), results };
    if (process.env.RUSH_FULL_REGRESSION_REPORT) fs.writeFileSync(process.env.RUSH_FULL_REGRESSION_REPORT, JSON.stringify(report, null, 2));
    process.exit(r.status || 1);
  }
}
const report = { schemaVersion: 1, release: pkg.version, status: 'PASS', startedAt: new Date(started).toISOString(), finishedAt: new Date().toISOString(), durationMs: Date.now() - started, count: results.length, results };
if (process.env.RUSH_FULL_REGRESSION_REPORT) fs.writeFileSync(process.env.RUSH_FULL_REGRESSION_REPORT, JSON.stringify(report, null, 2));
console.log(`PASS v${pkg.version} full historical regression: ${results.length}/${results.length} package test groups passed.`);
