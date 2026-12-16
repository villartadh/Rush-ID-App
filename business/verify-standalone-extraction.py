"""Compare the relocated files with both the sealed ZIP and the payload manifest."""
import argparse
import json
import pathlib
import runpy
import zipfile

build = runpy.run_path(str(pathlib.Path(__file__).with_name("build-standalone-windows.py")))


def verify(archive, extracted, expected):
    checksum = archive.with_suffix(".zip.sha256").read_text(encoding="ascii").split()
    if checksum != [build["digest"](archive), archive.name]:
        raise ValueError("Standalone ZIP checksum mismatch")
    actual = build["inventory"](extracted)
    name = build["MANIFEST"]
    with zipfile.ZipFile(archive) as package:
        if sorted(package.namelist()) != sorted(actual):
            raise ValueError("Extracted file inventory differs from ZIP")
        manifest_bytes = package.read(name)
        if (extracted / name).read_bytes() != manifest_bytes:
            raise ValueError("Extracted manifest differs from ZIP")
    manifest = json.loads(manifest_bytes)
    if (manifest["sourceCommit"], manifest["version"], manifest["acceptedBaseline"], manifest["status"]) != (
            expected, build["VERSION"], build["BASE"], "engineering-only-not-accepted"):
        raise ValueError("Unexpected standalone source or version")
    del actual[name]
    if actual != manifest["files"]:
        raise ValueError("Extracted file hashes differ from manifest")
    build["verify_payload"](actual)
    print(f"PASS: {len(actual)} extracted payload files verified, two executables and two pinned models; ZIP SHA-256 {checksum[0]}")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("archive", type=pathlib.Path)
    p.add_argument("extracted", type=pathlib.Path)
    p.add_argument("expected")
    args = p.parse_args()
    verify(args.archive, args.extracted, args.expected)
