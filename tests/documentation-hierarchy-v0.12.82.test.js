const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const releases = path.join(ROOT, 'docs', 'releases');
const dossierMd = path.join(releases, 'v0.12.82', 'RELEASE-DOSSIER-v0.12.82.md');
const dossierPdf = path.join(releases, 'v0.12.82', 'RELEASE-DOSSIER-v0.12.82.pdf');
assert(fs.existsSync(path.join(releases, 'README.md')), 'release documentation index missing');
assert(fs.existsSync(dossierMd), 'current release dossier markdown missing');
assert(fs.existsSync(dossierPdf), 'current release dossier PDF missing');
const rootFiles = fs.readdirSync(ROOT).filter(name => fs.statSync(path.join(ROOT,name)).isFile());
const scattered = rootFiles.filter(name => /^(APP-BRIEF|RELEASE-NOTES|UI-ACCEPTANCE-CHECKLIST|TEST-REPORT|USER-MANUAL|IMRAD-TECHNICAL-REPORT)-v0\.12\.(?:7[4-9]|8[0-2])\.(?:md|pdf)$/.test(name));
assert.deepStrictEqual(scattered, [], `release-specific docs must not be scattered in repository root: ${scattered.join(', ')}`);
for (let n = 74; n <= 81; n += 1) {
  const dir = path.join(releases, `v0.12.${n}`, 'legacy-records');
  assert(fs.existsSync(dir), `historical v0.12.${n} legacy-records folder missing`);
  assert(fs.readdirSync(dir).length > 0, `historical v0.12.${n} legacy-records unexpectedly empty`);
}
const currentDirFiles = fs.readdirSync(path.dirname(dossierMd));
assert(currentDirFiles.includes('RELEASE-DOSSIER-v0.12.82.md'));
assert(currentDirFiles.includes('RELEASE-DOSSIER-v0.12.82.pdf'));
assert(!currentDirFiles.some(name => /^(RELEASE-NOTES|TEST-REPORT|USER-MANUAL|IMRAD-TECHNICAL-REPORT|APP-BRIEF|UI-ACCEPTANCE-CHECKLIST)/.test(name)), 'v0.12.82 must use one release dossier instead of separate release-note/report/manual files');
const dossier = fs.readFileSync(dossierMd, 'utf8');
for (const heading of ['Release identity and status','Executive summary','Scope and protected contracts','Installation, update, and rollback','Operator manual','Testing strategy and actual results','Automatic Test Gate and Print-to-PDF evidence','Acceptance and remaining operator checks','Privacy, diagnostics, and evidence handling','Known issues and limitations','Recovery and support','Traceability','Conclusions and recommendations','Checksums and evidence references']) {
  assert(dossier.includes(heading), `release dossier missing section: ${heading}`);
}
console.log('PASS v0.12.82 documentation hierarchy: historical release records are foldered and the current release uses one authoritative dossier in Markdown + PDF.');
