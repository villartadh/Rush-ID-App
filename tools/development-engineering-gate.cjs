#!/usr/bin/env node
// Development-only gate. Never substitutes for the exact versioned release gate.
const assert = require('node:assert/strict');
const { spawnSync, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const candidate = '2f03a341a6eae8b529749cd6c7f3da1bfd9449f3';
const packaging = 'node tests/release-packaging-integrity-v0.13.5.test.js';
const git = (...args) => execFileSync('git', args, {cwd: root, encoding:'utf8'}).trim();
function run(command, cwd) {
  const result = spawnSync(command, {cwd, shell:true, stdio:'inherit', timeout:180000});
  if (result.error || result.status !== 0) throw new Error('Gate failed: '+command+' ('+(result.error?.code || result.status)+')');
}
const pkg = require(path.join(root,'package.json'));
const groups = [...pkg.scripts.test.matchAll(/npm\s+run\s+([^\s&]+)/g)].map(m=>m[1]);
assert(groups.length && new Set(groups).size===groups.length);
assert.equal(pkg.version,'0.13.5','Update development gate for the next versioned candidate');
assert.equal(git('merge-base',candidate,'HEAD'),candidate,'Original candidate must be an ancestor');
// AI-LIGHT-006 permits exactly the existing authorized advisory inspector
// to differ from the immutable imported candidate. All other production paths,
// including additions/deletions, and release/lock bytes must remain identical.
const authorizedDevPath = 'src/photo/photo-quality-inspector.js';
const productionChanges = git('diff','--name-status','--no-renames',candidate,'--','src','SOURCE-MANIFEST-v0.13.5.json','package-lock.json');
assert([ '', 'M\t'+authorizedDevPath ].includes(productionChanges), 'Unexpected production or release/lock changes: '+productionChanges);
const protectedResult = require('./ldc/lib/protected-contracts').verifyProtectedSource();
assert.equal(protectedResult.status,'PASS','Accepted baseline protection');
const worktree = fs.mkdtempSync(path.join(os.tmpdir(),'rush-immutable-candidate-'));
let attached = false;
try {
  git('worktree','add','--detach',worktree,candidate); attached=true;
  assert.equal(execFileSync('git',['rev-parse','HEAD'],{cwd:worktree,encoding:'utf8'}).trim(),candidate);
  let integrityChecks=0;
  for (const [i,name] of groups.entries()) {
    const command=pkg.scripts[name]; assert(command,'Missing package test '+name);
    console.log('RUN '+(i+1)+'/'+groups.length+' '+name);
    const commands=command.split(' && ');
    if (commands.includes(packaging)) {
      assert.equal(name,'test:v0.13.5');
      for (const step of commands) {
        if(step===packaging) { console.log('IMMUTABLE CANDIDATE packaging integrity (not current development checkout)'); run(step,worktree); integrityChecks++; }
        else run(step,root);
      }
    } else run(command,root);
    console.log('PASS '+name);
  }
  assert.equal(integrityChecks,1,'Expected exactly one immutable packaging test');
  console.log('PASS development engineering: '+groups.length+' groups; all live behavior checks on development, original packaging integrity PASS at '+candidate+'. Current release packaging NOT RUN.');
} finally {
  if(attached) git('worktree','remove',worktree);
  else fs.rmSync(worktree,{recursive:true,force:true});
}
