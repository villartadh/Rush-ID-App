"""Synthetic filesystem/manifest tests; no native runtime claim."""
import hashlib
import importlib.util
import json
import runpy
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

    def test_setup_binds_exact_zip_and_source(self):
        self.build()
        archive = next(self.output.glob("*.zip"))
        source = runpy.run_path(str(pathlib.Path(__file__).with_name("build-pilot-setup.py")))["source"]
        code = source(archive, SHA)
        self.assertIn(B.digest(archive), code)
        self.assertIn(SHA[:12], code)
        with self.assertRaises(ValueError):
            source(archive, "b" * 40)
        with self.assertRaises(ValueError):
            source(archive, "../outside")
        archive.write_bytes(archive.read_bytes() + b"tampered")
        with self.assertRaises(ValueError):
            source(archive, SHA)

    def fails(self):
        with self.assertRaises((ValueError, FileNotFoundError, FileExistsError)):
            self.build()
        self.assertFalse(self.output.exists())

    def test_consumer_export_has_guide_and_no_test_harness(self):
        self.build()
        app = self.output / "app"
        self.assertIn("Save current 4×6 sheet as PNG", (app / "START-HERE.txt").read_text(encoding="utf-8"))
        business = app / "resources/app/business"
        self.assertTrue((business / "save-sheet.cjs").is_file())
        self.assertFalse((business / "save-sheet.test.cjs").exists())
        self.assertFalse((business / "standalone-photo-gate.cjs").exists())

    def test_runtime_prerequisites(self):
        self.build()
        app = self.output / "app"
        manifest = json.loads((app / B.MANIFEST).read_text())
        guide = (app / "START-HERE.txt").read_text(encoding="utf-8")
        self.assertEqual(manifest["windowsPrerequisites"], ["Microsoft Visual C++ v14 Redistributable (x64)"])
        self.assertIn(manifest["windowsPrerequisites"][0], guide)
        self.assertIn("https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist", guide)
        self.assertIn("resources/app/business/standalone-runtime.cjs", manifest["files"])

    def test_runtime_excludes_support_files_and_preserves_licenses(self):
        unwanted = ["Lib/site-packages/bin/f2py.exe", "Lib/site-packages/bin/onnxruntime_test.exe",
                    "Lib/venv/scripts/nt/python.exe", "Lib/venv/scripts/common/Activate.ps1",
                    "Lib/site-packages/numpy/tests/data.npy", "Lib/site-packages/onnxruntime/datasets/mul.onnx",
                    "Lib/__pycache__/site.pyc", "DLLs/_testcapi.pyd", "Lib/distutils/tests/test.py",
                    "Lib/site-packages/onnxruntime/tools/onnxruntime_test.py"]
        for name in unwanted:
            self.write(self.runtime / name, b"discard")
        license_file = "Lib/site-packages/numpy.dist-info/licenses/LICENSE.txt"
        self.write(self.runtime / license_file, b"retain")
        self.build()
        runtime = self.output / "app/resources/app/.face-engine/Scripts"
        for name in unwanted:
            self.assertFalse((runtime / name).exists(), name)
        self.assertEqual((runtime / license_file).read_bytes(), b"retain")

    def test_unexpected_executable_in_electron(self):
        self.write(self.electron / "unexpected.EXE", b"binary")
        self.fails()

    def test_unexpected_private_file(self):
        self.write(self.runtime / "Lib/extra.sqlite", b"private")
        self.fails()

    def test_unexpected_fixture_in_app(self):
        self.files["src/fixtures/photo.png"] = b"excluded"
        self.make_zip()
        self.fails()

    def test_unexpected_ldc_in_distribution(self):
        self.write(self.electron / "tools/LDC/probe.js", b"excluded")
        self.fails()

    def test_relocated_distribution_rejects_tampering(self):
        self.build()
        archive = next(self.output.glob("*.zip"))
        unpacked = self.root / "unpacked"
        with zipfile.ZipFile(archive) as z:
            z.extractall(unpacked)
        verify = runpy.run_path(str(pathlib.Path(__file__).with_name("verify-standalone-extraction.py")))["verify"]
        with patch.dict(verify.__globals__["build"]["MODELS"], B.MODELS):
            verify(archive, unpacked, SHA)
            with self.assertRaisesRegex(ValueError, "source or version"):
                verify(archive, unpacked, "f" * 40)
            (unpacked / B.EXE).write_bytes(b"bad")
            with self.assertRaisesRegex(ValueError, "hashes"):
                verify(archive, unpacked, SHA)
            (unpacked / "extra").write_bytes(b"unknown")
            with self.assertRaisesRegex(ValueError, "inventory"):
                verify(archive, unpacked, SHA)
            archive.write_bytes(b"replaced")
            with self.assertRaisesRegex(ValueError, "checksum"):
                verify(archive, unpacked, SHA)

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
