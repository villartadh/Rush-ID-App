const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const releases = path.join(ROOT,'docs','releases');
const dossierMd = path.join(releases,'v0.12.84','RELEASE-DOSSIER-v0.12.84.md');
const dossierPdf = path.join(releases,'v0.12.84','RELEASE-DOSSIER-v0.12.84.pdf');
assert(fs.existsSync(path.join(releases,'README.md')), 'release documentation index missing');
assert(fs.existsSync(dossierMd), 'current v0.12.84 dossier markdown missing');
assert(fs.existsSync(dossierPdf), 'current v0.12.84 dossier PDF missing');
assert(fs.existsSync(path.join(releases,'v0.12.83','RELEASE-DOSSIER-v0.12.83.md')), 'historical v0.12.83 dossier must remain intact');
const dossier = fs.readFileSync(dossierMd,'utf8');
for (const heading of [
  'Release identity and status','Executive summary','Scope and protected contracts',
  'Problem statement and root cause','Methods / implementation','Installation, update, and rollback',
  'Operator manual','Testing strategy and actual results','Automatic Test Gate and Print-to-PDF evidence',
  'Acceptance and remaining operator checks','Privacy, diagnostics, and evidence handling',
  'Known issues and limitations','Recovery and support','Traceability','IMRAD technical report',
  'Conclusions and recommendations','Checksums and evidence references'
]) assert(dossier.includes(heading), `release dossier missing section: ${heading}`);
for (const phrase of [
  'LDC-20260929024206-8537B2','MainWindowHandle','desktop root','focused-element',
  'ALREADY_AT_TARGET','NOT_NEEDED','100%','125%','150%','no target scale completed'
]) assert(dossier.toLowerCase().includes(phrase.toLowerCase()), `v0.12.84 dossier missing required root-cause/evidence phrase: ${phrase}`);
console.log('PASS v0.12.84 documentation hierarchy: one authoritative dossier records the v0.12.83 native failure, UIA root-cause fix, truthful restoration, IMRAD report, and pending Windows acceptance.');
