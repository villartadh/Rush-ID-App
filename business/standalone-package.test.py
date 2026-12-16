"""Synthetic filesystem/manifest tests; no native runtime claim."""
import hashlib
import importlib.util
import json
import pathlib
import tempfile
import unittest
import zipfile
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location("builder", pathlib.Path(__file__).with_name("build-standalone-windows.py"))
B = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(B)
SHA = "a" * 40


class StandalonePackaging(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = pathlib.Path(self.temp.name)
        self.electron = self.root / "electron"
        self.runtime = self.root / "python"
        self.models = self.root / "models"
        self.output = self.root / "output"
        self.pilot = self.root / "pilot.zip"
        pe = bytearray(128)
        pe[:2] = b"MZ"
        pe[60:64] = (64).to_bytes(4, "little")
        pe[64:70] = b"PE\0\0\x64\x86"
        self.write(self.electron / "electron.exe", pe)
        self.write(self.electron / "version", b"44.2.0")
        self.write(self.electron / "resources/default_app.asar", b"default")
        for name in ("python311.dll", "python311._pth", "LICENSE.txt",
                     "Lib/site-packages/cv2/__init__.py", "Lib/site-packages/numpy/__init__.py",
                     "Lib/site-packages/onnxruntime/__init__.py"):
            self.write(self.runtime / name, b"synthetic")
        self.write(self.runtime / "python.exe", pe)
        hashes = {}
        for name in B.MODELS:
            self.write(self.models / name, name.encode())
            hashes[name] = hashlib.sha256(name.encode()).hexdigest()
        patcher = patch.object(B, "MODELS", hashes)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.files = {name: b"synthetic" for name in B.ROOT_FILES | {"src/main.js", "src/index.html", "src/preload.js", "src/extra.js"} |
                      {"business/" + x for x in B.BUSINESS} | {"tools/" + x for x in B.VISION}}
        self.files["package.json"] = json.dumps({"version": B.VERSION, "main": "business/integrated-main.cjs"}).encode()
        self.files["package-lock.json"] = json.dumps({"version": B.VERSION, "packages": {"": {"version": B.VERSION}, "node_modules/electron": {"version": "44.2.0"}}}).encode()
        self.files.update({"tools/ldc/private.js": b"excluded", "tests/photo.jpg": b"excluded", "business/store.test.cjs": b"excluded", ".env.example": b"excluded"})
        self.make_zip()

    def write(self, path, data):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)

    def make_zip(self, *, sha=SHA, change=None, extra=None):
        manifest = {"version": B.VERSION, "status": "engineering-pilot-not-accepted",
                    "sourceCommit": sha, "acceptedBaseline": B.BASE,
                    "files": {k: {"bytes": len(v), "sha256": hashlib.sha256(v).hexdigest()} for k, v in self.files.items()}}
        with zipfile.ZipFile(self.pilot, "w") as z:
            for k, v in self.files.items():
                z.writestr(k, b"tampered" if k == change else v)
            z.writestr("BUSINESS-PILOT-MANIFEST.json", json.dumps(manifest))
            if extra:
                z.writestr(extra, b"extra")
        self.pilot.with_suffix(".zip.sha256").write_text(B.digest(self.pilot) + "  " + self.pilot.name + "\n")

    def build(self):
        B.assemble(self.pilot, self.electron, self.runtime, self.models, self.output, SHA)

    def test_complete_distribution(self):
        self.build()
        app = self.output / "app"
        self.assertTrue((app / B.EXE).is_file())
        self.assertFalse((app / "electron.exe").exists())
        self.assertFalse((app / "resources/default_app.asar").exists())
        for name in ("tools/ldc", "tests", ".env.example", "business/store.test.cjs", "package-lock.json"):
            self.assertFalse((app / "resources/app" / name).exists())
        self.assertTrue((app / "resources/app/src/extra.js").exists())
        manifest = json.loads((app / B.MANIFEST).read_text())
        files = B.inventory(app)
        del files[B.MANIFEST]
        self.assertEqual(files, manifest["files"])
        self.assertEqual(manifest["sourceCommit"], SHA)
        archive = next(self.output.glob("*.zip"))
        self.assertEqual(archive.with_suffix(".zip.sha256").read_text().split(), [B.digest(archive), archive.name])
        with zipfile.ZipFile(archive) as z:
            self.assertEqual(set(z.namelist()), set(files) | {B.MANIFEST})

    def fails(self):
        with self.assertRaises((ValueError, FileNotFoundError, FileExistsError)):
            self.build()
        self.assertFalse(self.output.exists())

    def test_missing_model(self):
        (self.models / next(iter(B.MODELS))).unlink()
        self.fails()

    def test_corrupt_model(self):
        (self.models / next(iter(B.MODELS))).write_bytes(b"wrong")
        self.fails()

    def test_wrong_commit(self):
        self.make_zip(sha="b" * 40)
        self.fails()

    def test_tampered_payload(self):
        self.make_zip(change="src/main.js")
        self.fails()

    def test_unmanifested_file(self):
        self.make_zip(extra="secret.txt")
        self.fails()

    def test_unsafe_path(self):
        self.make_zip(extra="../outside.txt")
        self.fails()

    def test_wrong_electron_version(self):
        (self.electron / "version").write_bytes(b"1.0.0")
        self.fails()

    def test_wrong_architecture(self):
        (self.runtime / "python.exe").write_bytes(b"MZ")
        self.fails()

    def test_missing_engine_dependency(self):
        shutil_target = self.runtime / "Lib/site-packages/cv2/__init__.py"
        shutil_target.unlink()
        shutil_target.parent.rmdir()
        self.fails()

    def test_venv_rejected(self):
        (self.runtime / "pyvenv.cfg").write_text("home = C:/host")
        self.fails()

    def test_no_overwrite(self):
        self.output.mkdir()
        sentinel = self.output / "existing.txt"
        sentinel.write_text("keep")
        with self.assertRaises(FileExistsError):
            self.build()
        self.assertEqual(sentinel.read_text(), "keep")

    def test_zip_checksum(self):
        self.pilot.with_suffix(".zip.sha256").write_text("bad  pilot.zip\n")
        self.fails()


if __name__ == "__main__":
    unittest.main(verbosity=2)
