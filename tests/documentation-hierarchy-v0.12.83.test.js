const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const releases = path.join(ROOT, 'docs', 'releases');
const dossierMd = path.join(releases, 'v0.12.83', 'RELEASE-DOSSIER-v0.12.83.md');
const dossierPdf = path.join(releases, 'v0.12.83', 'RELEASE-DOSSIER-v0.12.83.pdf');
assert(fs.existsSync(path.join(releases, 'README.md')), 'release documentation index missing');
assert(fs.existsSync(dossierMd), 'current release dossier markdown missing');
assert(fs.existsSync(dossierPdf), 'current release dossier PDF missing');
const currentDirFiles = fs.readdirSync(path.dirname(dossierMd));
assert(currentDirFiles.includes('RELEASE-DOSSIER-v0.12.83.md'));
assert(currentDirFiles.includes('RELEASE-DOSSIER-v0.12.83.pdf'));
assert(!currentDirFiles.some(name => /^(RELEASE-NOTES|TEST-REPORT|USER-MANUAL|IMRAD-TECHNICAL-REPORT|APP-BRIEF|UI-ACCEPTANCE-CHECKLIST)/.test(name)), 'v0.12.83 must keep the single Release Dossier model');
const dossier = fs.readFileSync(dossierMd, 'utf8');
for (const heading of ['Release identity and status','Executive summary','Scope and protected contracts','Installation, update, and rollback','Operator manual','Testing strategy and actual results','Automatic Test Gate and Print-to-PDF evidence','Acceptance and remaining operator checks','Privacy, diagnostics, and evidence handling','Known issues and limitations','Recovery and support','Traceability','Conclusions and recommendations','Checksums and evidence references']) {
  assert(dossier.includes(heading), `release dossier missing section: ${heading}`);
}
for (const phrase of ['Test All & Restore','100%','125%','150%','restore guardian','does not write undocumented DPI registry values']) {
  assert(dossier.toLowerCase().includes(phrase.toLowerCase()), `release dossier missing v0.12.83 scaling requirement: ${phrase}`);
}
console.log('PASS v0.12.83 documentation hierarchy: one authoritative dossier documents guarded native scaling automation and original-setting restoration.');
