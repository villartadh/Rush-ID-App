"""Stage a clean Windows Python 3.11 x64 runtime from the hosted toolchain.

Install vision wheels into an isolated site-packages; never copy an existing
venv, host site-packages, pip config, user profile, credentials or data.
"""
import argparse
import pathlib
import shutil
import struct
import subprocess
import sys


def main(output, requirements):
    if sys.platform != "win32" or sys.version_info[:2] != (3, 11) or struct.calcsize("P") != 8:
        raise RuntimeError("Windows x64 Python 3.11 required")
    base = pathlib.Path(sys.base_prefix)
    output.mkdir(parents=True, exist_ok=False)
    for name in ("python.exe", "python3.dll", "python311.dll", "LICENSE.txt"):
        shutil.copy2(base / name, output / name)
    for path in base.glob("vcruntime*.dll"):
        shutil.copy2(path, output / path.name)
    shutil.copytree(base / "DLLs", output / "DLLs")
    shutil.copytree(base / "Lib", output / "Lib",
                    ignore=shutil.ignore_patterns("site-packages", "__pycache__", "ensurepip", "test", "idlelib", "tkinter"))
    site = output / "Lib/site-packages"
    site.mkdir()
    subprocess.run([sys.executable, "-m", "pip", "--isolated", "install",
                    "--disable-pip-version-check", "--only-binary=:all:", "--no-compile",
                    "--target", str(site), "-r", str(requirements.resolve())], check=True)
    # An explicit path file prevents Python from consulting PATH, PYTHONPATH,
    # user site, registry or the original hosted installation for modules.
    # ../../tools is the packaged app's unchanged vision helper directory.
    (output / "python311._pth").write_text(
        ".\nDLLs\nLib\nLib/site-packages\n../../tools\nimport site\n", encoding="ascii")
    subprocess.run([str((output / "python.exe").resolve()), "-c",
                    "import cv2,numpy,onnxruntime; assert hasattr(cv2,'FaceDetectorYN'); "
                    "print(cv2.__version__,numpy.__version__,onnxruntime.__version__)"], check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=pathlib.Path, required=True)
    parser.add_argument("--requirements", type=pathlib.Path, required=True)
    args = parser.parse_args()
    main(args.output, args.requirements)
