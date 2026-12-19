"""Build a per-user pilot installer from the verified standalone ZIP on Windows."""
import hashlib
import pathlib
import re
import subprocess
import sys
import tempfile
import os
import json
import zipfile

def source(archive, expected):
    if not re.fullmatch(r'[0-9a-f]{40}', expected):
        raise ValueError('Invalid commit')
    with archive.open('rb') as stream:
        digest = hashlib.file_digest(stream, 'sha256').hexdigest()
    if archive.with_suffix('.zip.sha256').read_text('ascii').split() != [digest, archive.name]:
        raise ValueError('ZIP checksum mismatch')
    with zipfile.ZipFile(archive) as z:
        manifest = json.loads(z.read('STANDALONE-MANIFEST.json'))
        if (manifest['sourceCommit'], manifest['version'], manifest['status']) != (
                expected, '0.14.0', 'engineering-only-not-accepted'):
            raise ValueError('Unexpected pilot identity')
        if sorted(z.namelist()) != sorted([*manifest['files'], 'STANDALONE-MANIFEST.json']):
            raise ValueError('Unexpected inventory')
        if 'Rush ID Maker.exe' not in manifest['files']:
            raise ValueError('Missing executable')
    template = pathlib.Path(__file__).with_name('PilotSetup.cs').read_text('utf-8')
    return template.replace('__BUILD__', expected[:12]).replace('__DIGEST__', digest)

def build(folder, expected):
    archive = folder / 'rush-id-v0.14.0-standalone-windows-x64.zip'
    code = source(archive, expected)
    exe = folder / ('Rush-ID-Pilot-Setup-' + expected[:12] + '.exe')
    compiler = pathlib.Path(os.environ['SystemRoot']) / 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        src = pathlib.Path(tmp) / 'Setup.cs'
        src.write_text(code, encoding='utf-8-sig')
        if exe.exists():
            raise FileExistsError(exe)
        subprocess.run([str(compiler), '/nologo', '/target:winexe', '/platform:x64',
                        '/reference:System.IO.Compression.dll', '/reference:System.Windows.Forms.dll',
                        '/resource:' + str(archive) + ',pilot.zip', '/out:' + str(exe), str(src)], check=True)
    with exe.open('rb') as stream:
        digest = hashlib.file_digest(stream, 'sha256').hexdigest()
    exe.with_suffix('.exe.sha256').write_text(digest + '  ' + exe.name + '\n', encoding='ascii')
    print('Setup SHA-256', digest, exe.name)

if __name__ == '__main__':
    build(pathlib.Path(sys.argv[1]), sys.argv[2])
