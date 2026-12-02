"""Build a deterministic, isolated engineering pilot from committed Git bytes.
Not a release: historical LDC metadata remains pinned to v0.13.6.
"""
import argparse
import hashlib
import io
import json
import pathlib
import subprocess
import zipfile

BASE = "aa83823d538a0181d9f05f205c6d2f6f6c5f8968"
VERSION = "0.14.0"
MANIFEST = "BUSINESS-PILOT-MANIFEST.json"

def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args])

def digest(data):
    return hashlib.sha256(data).hexdigest()

def encoded(obj):
    return (json.dumps(obj, indent=2, ensure_ascii=False) + "\n").encode()

def build(root, output, expected):
    head = git(root, "rev-parse", "HEAD").decode().strip()
    if head != expected:
        raise ValueError("Unexpected source commit")
    git(root, "merge-base", "--is-ancestor", BASE, head)
    files = {}
    # git archive reads immutable committed bytes, not working-tree or customer files.
    with zipfile.ZipFile(io.BytesIO(git(root, "archive", "--format=zip", head))) as src:
        for item in src.infolist():
            if item.is_dir():
                continue
            p = pathlib.PurePosixPath(item.filename)
            if p.is_absolute() or ".." in p.parts or "\\" in item.filename or ":" in item.filename or (item.external_attr >> 16) & 0o170000 == 0o120000:
                raise ValueError("Unsafe archive entry")
            if item.filename in files:
                raise ValueError("Duplicate archive entry")
            files[item.filename] = src.read(item)
    if MANIFEST in files:
        raise ValueError("Manifest collision")
    pkg = json.loads(files["package.json"])
    lock = json.loads(files["package-lock.json"])
    if (pkg["version"], pkg["main"], lock["version"], lock["packages"][""]["version"]) != ("0.13.6", "src/main.js", "0.13.6", "0.13.6"):
        raise ValueError("Unexpected package identity")
    if "business/integrated-main.cjs" not in files:
        raise ValueError("Missing integration launcher")
    pkg.update(version=VERSION, main="business/integrated-main.cjs", releaseTitle="Business Integration Pilot (engineering only)")
    lock["version"] = lock["packages"][""]["version"] = VERSION
    files.update({"package.json": encoded(pkg), "package-lock.json": encoded(lock)})
    files[MANIFEST] = encoded({"version": VERSION, "status": "engineering-pilot-not-accepted", "sourceCommit": head, "acceptedBaseline": BASE, "historicalLdcVersion": "0.13.6", "files": {name: {"sha256": digest(data), "bytes": len(data)} for name, data in sorted(files.items())}})
    output.mkdir(parents=True, exist_ok=False)
    archive = output / "rush-id-v0.14.0-business-pilot.zip"
    with zipfile.ZipFile(archive, "x", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in sorted(files.items()):
            entry = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            entry.compress_type = zipfile.ZIP_DEFLATED
            entry.external_attr = 0o100644 << 16
            z.writestr(entry, data, compresslevel=9)
    extracted = output / "candidate"
    with zipfile.ZipFile(archive) as z:
        if sorted(z.namelist()) != sorted(files) or any(z.read(name) != data for name, data in files.items()):
            raise ValueError("Archive verification failed")
        z.extractall(extracted)
    if any((extracted / name).read_bytes() != data for name, data in files.items()):
        raise ValueError("Extraction verification failed")
    archive.with_suffix(".zip.sha256").write_text(digest(archive.read_bytes()) + "  " + archive.name + "\n", encoding="ascii")
    print(f"PASS: {len(files)} verified candidate files; source {head}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=pathlib.Path, default=pathlib.Path.cwd())
    parser.add_argument("--output", type=pathlib.Path, required=True)
    parser.add_argument("--expected", required=True)
    args = parser.parse_args()
    build(args.source, args.output, args.expected)
