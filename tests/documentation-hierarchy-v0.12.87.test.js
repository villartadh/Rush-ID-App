const assert=require('assert'); const fs=require('fs'); const path=require('path'); const ROOT=path.resolve(__dirname,'..');
const dossier=path.join(ROOT,'docs/releases/v0.12.87/RELEASE-DOSSIER-v0.12.87.md'); const pdf=path.join(ROOT,'docs/releases/v0.12.87/RELEASE-DOSSIER-v0.12.87.pdf');
for(const p of [dossier,pdf]) assert(fs.existsSync(p),`missing historical release doc: ${p}`);
const text=fs.readFileSync(dossier,'utf8'); for(const x of ['v0.12.84','v0.12.86','LDC-20260929071133-A17804','7102d814256510bf6e55f70648a918e8d983170df6ee03ba12ccabf035c97673','GetForegroundWindow','Internal `capturePage()`']) assert(text.includes(x),`historical dossier missing ${x}`);
console.log('PASS historical v0.12.87 documentation contract: archived foreground-obstruction evidence remains intact without requiring v0.12.87 to remain current.');
