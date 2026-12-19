"""Assemble an unpacked, LDC-free Windows x64 engineering distribution.

Inputs: verified Business pilot ZIP, locked Electron distribution, clean portable
Python runtime, and pinned local models. No installed profile is read or modified.
"""
import argparse
import hashlib
import json
import pathlib
import re
import shutil
import stat
import tempfile
import zipfile

BASE = "aa83823d538a0181d9f05f205c6d2f6f6c5f8968"
VERSION = "0.14.0"
MODELS = {
    "face_detection_yunet_2023mar.onnx": "8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4",
    "modnet-photographic.onnx": "d381d71c0e85f0edc28df99a6dd59544b0c33cc2bf234b1fc22aa417fec127be",
}
BUSINESS = {
    "backup.cjs", "catalog.cjs", "desktop-backup.cjs",
    "desktop-preload.cjs", "desktop-renderer.js", "desktop-service.cjs",
    "desktop-window.cjs", "desktop.css", "desktop.html", "integrated-main.cjs",
    "order.cjs", "quote.cjs", "report-csv.cjs", "report.cjs", "store.cjs", "standalone-runtime.cjs", "save-sheet.cjs",
}
VISION = {
    "detect-face.js", "face-detector.py", "face-detector-haar.py",
    "background-remove.js", "background-remove.py", "modnet_matting.py",
}
ROOT_FILES = {"package.json", "THIRD_PARTY_NOTICES.md"}
EXE = "Rush ID Maker.exe"
MANIFEST = "STANDALONE-MANIFEST.json"


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def safe_name(name):
    p = pathlib.PurePosixPath(name)
    if (not name or p.is_absolute() or p.as_posix() != name
            or any(part in (".", "..") or part.endswith((".", " "))
                   or re.search(r'[<>:"\\|?*\x00-\x1f]', part)
                   or re.fullmatch(r"(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?", part, re.I)
                   for part in p.parts)):
        raise ValueError(f"Unsafe package path: {name!r}")
    return p


def inventory(root):
    result = {}
    folded = set()
    for p in sorted(root.rglob("*")):
        rel = p.relative_to(root).as_posix()
        safe_name(rel)
        if p.is_symlink() or getattr(p, "is_junction", lambda: False)():
            raise ValueError(f"Linked package input: {rel}")
        if rel.casefold() in folded:
            raise ValueError(f"Case collision: {rel}")
        folded.add(rel.casefold())
        if p.is_dir():
            continue
        if not p.is_file():
            raise ValueError(f"Non-file package input: {rel}")
        result[rel] = {"bytes": p.stat().st_size, "sha256": digest(p)}
    return result


def runtime_only(name):
    """Drop build tools, example data and caches even if supplied by wheels."""
    rel = name.casefold()
    parts = rel.split("/")
    if set(parts) & {"__pycache__", "tests", "test", "testdata", "samples",
                     "examples", "_examples", "fixtures", "benchmarks"}:
        return False
    if rel.startswith(("lib/venv/", "lib/ensurepip/", "lib/site-packages/bin/",
                       "lib/site-packages/pip/", "lib/site-packages/numpy/f2py/",
                       "lib/site-packages/numpy/distutils/", "lib/site-packages/onnxruntime/datasets/",
                       "lib/site-packages/onnxruntime/tools/", "lib/site-packages/onnxruntime/transformers/",
                       "lib/site-packages/onnxruntime/quantization/", "dlls/_test", "dlls/_ctypes_test")):
        return False
    if rel.endswith((".exe", ".cmd", ".bat", ".ps1", ".pyc", ".pyo", ".lib", ".onnx")):
        return name == "python.exe"
    return not ("_tests." in parts[-1] or parts[-1] == "conftest.py")


def verify_payload(files):
    """Check the final distribution independently of copy selection."""
    prefix = "resources/app/.face-engine/Scripts/"
    executables = {name for name in files if name.lower().endswith(".exe")}
    if executables != {EXE, prefix + "python.exe"}:
        raise ValueError("Unexpected standalone executable inventory")
    for name in files:
        rel = name.casefold()
        if name.startswith(prefix) and not runtime_only(name[len(prefix):]):
            raise ValueError("Unexpected developer file in runtime")
        if set(rel.split("/")) & {"ldc", "node_modules", "fixtures", "tests", ".git"}:
            raise ValueError("Unexpected engineering or fixture directory")
        if rel.endswith((".sqlite", ".sqlite-wal", ".sqlite-shm", ".log", ".jpg", ".jpeg", ".png", ".pyc")):
            raise ValueError("Unexpected private, image or cache file")
    models = {"resources/app/.face-engine/models/" + n: sha for n, sha in MODELS.items()}
    if {n: e["sha256"] for n, e in files.items() if n.lower().endswith(".onnx")} != models:
        raise ValueError("Unexpected model inventory or checksum")


def verify_pe(path):
    with path.open("rb") as f:
        if f.read(2) != b"MZ":
            raise ValueError("Not a PE executable")
        f.seek(60)
        offset = int.from_bytes(f.read(4), "little")
        f.seek(offset)
        if f.read(6) != b"PE\0\0\x64\x86":
            raise ValueError("Expected Windows x64 PE")


def extract_application(pilot_zip, destination, expected):
    checksum = pilot_zip.with_suffix(".zip.sha256").read_text(encoding="ascii").split()
    if checksum != [digest(pilot_zip), pilot_zip.name]:
        raise ValueError("Pilot ZIP checksum mismatch")
    with zipfile.ZipFile(pilot_zip) as z:
        names = set()
        for item in z.infolist():
            safe_name(item.filename)
            if item.is_dir() or stat.S_ISLNK(item.external_attr >> 16):
                raise ValueError("Unexpected directory or link in pilot ZIP")
            if item.filename.casefold() in names:
                raise ValueError("Duplicate or case-colliding archive entry")
            names.add(item.filename.casefold())
        manifest = json.loads(z.read("BUSINESS-PILOT-MANIFEST.json"))
        if (manifest["version"], manifest["status"], manifest["sourceCommit"],
                manifest["acceptedBaseline"]) != (VERSION, "engineering-pilot-not-accepted", expected, BASE):
            raise ValueError("Wrong pilot identity")
        entries = manifest["files"]
        if set(z.namelist()) != set(entries) | {"BUSINESS-PILOT-MANIFEST.json"}:
            raise ValueError("Pilot manifest inventory mismatch")
        required = ROOT_FILES | {"src/main.js", "src/index.html", "src/preload.js"} | {
            "business/" + n for n in BUSINESS} | {"tools/" + n for n in VISION}
        if required - set(entries):
            raise ValueError("Required application files missing")
        pkg = json.loads(z.read("package.json"))
        if (pkg["version"], pkg["main"], pkg.get("dependencies", {})) != (VERSION, "business/integrated-main.cjs", {}):
            raise ValueError("Unexpected runtime package identity/dependency")
        lock = json.loads(z.read("package-lock.json"))
        electron_version = lock["packages"]["node_modules/electron"]["version"]
        if lock["version"] != VERSION or lock["packages"][""]["version"] != VERSION:
            raise ValueError("Unexpected generated lock identity")
        for name, entry in entries.items():
            data = z.read(name)
            if len(data) != entry["bytes"] or hashlib.sha256(data).hexdigest() != entry["sha256"]:
                raise ValueError(f"Modified pilot entry: {name}")
            if name in required or name.startswith("src/"):
                target = destination.joinpath(*safe_name(name).parts)
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(data)
        return electron_version


def assemble(pilot_zip, electron, runtime, models, output, expected):
    if not re.fullmatch(r"[a-f0-9]{40}", expected):
        raise ValueError("Expected exact Git commit SHA")
    if output.exists():
        raise FileExistsError("Refusing to overwrite output")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="rush-standalone-", dir=output.parent) as temp:
        stage = pathlib.Path(temp) / "payload"
        stage.mkdir()
        # Only trusted, dedicated runtime staging inputs; reject links/collisions.
        inventory(electron)
        runtime_files = inventory(runtime)
        if (electron / "resources/app").exists() or (electron / "resources/app.asar").exists():
            raise ValueError("Electron input already contains an application")
        verify_pe(electron / "electron.exe")
        verify_pe(runtime / "python.exe")
        for rel in ("python311.dll", "python311._pth", "Lib/site-packages/cv2",
                    "Lib/site-packages/numpy", "Lib/site-packages/onnxruntime", "LICENSE.txt"):
            if not (runtime / rel).exists():
                raise ValueError(f"Missing Python runtime entry: {rel}")
        if (runtime / "pyvenv.cfg").exists():
            raise ValueError("Venv is not a portable runtime")
        for name, sha in MODELS.items():
            if not (models / name).is_file() or digest(models / name) != sha:
                raise ValueError(f"Missing or corrupt model: {name}")
        shutil.copytree(electron, stage, dirs_exist_ok=True)
        (stage / "electron.exe").rename(stage / EXE)
        default_app = stage / "resources/default_app.asar"
        default_app.unlink(missing_ok=True)
        app = stage / "resources/app"
        version = extract_application(pilot_zip, app, expected)
        if (electron / "version").read_text(encoding="ascii").strip().lstrip("v") != version:
            raise ValueError("Electron version differs from the pilot lock")
        for rel in runtime_files:
            if runtime_only(rel):
                target = app / ".face-engine/Scripts" / rel
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(runtime / rel, target)
        for name in MODELS:
            target = app / ".face-engine/models" / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(models / name, target)
        (stage / "START-HERE.txt").write_text(
            f"Rush ID Maker {VERSION} — engineering only, NOT production accepted.\n"
            f"Source: {expected}\nAccepted rollback: v0.13.6 ({BASE}).\n"
            f"Extract the entire distribution to a new folder; launch {EXE}. "
            "Do not copy just the EXE or overwrite an accepted installation.\n"
            "Windows x64 requires the Microsoft Visual C++ v14 Redistributable (x64) for photo tools.\n"
            "When prompted, choose Start setup for interactive Windows Package Manager installation or Skip for now to use Business and backups.\n"
            "If setup is unavailable, install or repair it using Microsoft's x64 download and restart the app.\n"
            "https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist\n"
            "Do not download individual DLLs. Windows N editions may also need Media Feature Pack.\n"
            "Default data profile: Rush-ID-Integration-Pilot. Use synthetic data only. "
            "Keep the accepted installation and data intact. No LDC or developer tools required at runtime.\n"
            "At Step 4 use Business > Save current 4×6 sheet as PNG to save the displayed sheet at 300 DPI.\n"
            "Choose a private folder and a new filename. The PNG is outside the vault. Repeat for other sheets.\n"
            "To roll back, close the pilot and reopen the accepted installation. "
            "Never import pilot data into the accepted release.\n", encoding="utf-8")
        files = inventory(stage)
        verify_payload(files)
        manifest = {"version": VERSION, "status": "engineering-only-not-accepted",
                    "sourceCommit": expected, "acceptedBaseline": BASE,
                    "windowsPrerequisites": ["Microsoft Visual C++ v14 Redistributable (x64)"],
                    "electronVersion": version, "pilotZipSha256": digest(pilot_zip),
                    "models": MODELS, "files": files}
        (stage / MANIFEST).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        archive = pathlib.Path(temp) / f"rush-id-v{VERSION}-standalone-windows-x64.zip"
        all_files = inventory(stage)
        with zipfile.ZipFile(archive, "x", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
            for name in all_files:
                z.write(stage / name, name)
        with zipfile.ZipFile(archive) as z:
            if sorted(z.namelist()) != sorted(all_files):
                raise ValueError("Distribution ZIP inventory mismatch")
            for name, entry in all_files.items():
                with z.open(name) as f:
                    if hashlib.file_digest(f, "sha256").hexdigest() != entry["sha256"]:
                        raise ValueError(f"Distribution ZIP checksum mismatch: {name}")
        deliver = pathlib.Path(temp) / "deliver"
        deliver.mkdir()
        shutil.move(str(stage), deliver / "app")
        shutil.move(str(archive), deliver / archive.name)
        (deliver / (archive.name + ".sha256")).write_text(
            digest(deliver / archive.name) + "  " + archive.name + "\n", encoding="ascii")
        if output.exists():
            raise FileExistsError("Refusing to overwrite output")
        deliver.rename(output)
    print(f"Standalone ZIP SHA-256 {digest(output / archive.name)}")
    print(f"PASS: {len(files)} distribution payload files hashed and ZIP verified; source {expected}")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for name in ("pilot-zip", "electron", "runtime", "models", "output"):
        p.add_argument("--" + name, required=True, type=pathlib.Path)
    p.add_argument("--expected", required=True)
    args = p.parse_args()
    assemble(args.pilot_zip, args.electron, args.runtime, args.models, args.output, args.expected)
