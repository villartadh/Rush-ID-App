"""Build reproducible source candidate from manifest, then verify every extracted byte."""
import hashlib, json, pathlib, sys, zipfile, tempfile
ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST = "SOURCE-MANIFEST-v0.13.6.json"
SIDECAR = "SOURCE-SHA256.txt"
def digest(data): return hashlib.sha256(data).hexdigest()
def main():
    out = pathlib.Path(sys.argv[1]).resolve()
    m = json.loads((ROOT / MANIFEST).read_text(encoding="utf-8"))
    assert m["release"] == "0.13.6"
    records = m["files"]
    names = [r["path"] for r in records]
    assert len(names) == m["fileCount"] == len(set(names))
    expected = {r["path"]: r["sha256"] for r in records}
    assert (ROOT / SIDECAR).read_text(encoding="utf-8").splitlines() == [f"{r['sha256']}  {r['path']}" for r in records]
    for name in [MANIFEST, SIDECAR]: expected[name] = digest((ROOT / name).read_bytes())
    out.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for name in sorted(expected):
            assert not pathlib.PurePosixPath(name).is_absolute() and ".." not in pathlib.PurePosixPath(name).parts
            raw = (ROOT / name).read_bytes()
            assert digest(raw) == expected[name], name
            info = zipfile.ZipInfo(name, (2026, 12, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, raw)
    with tempfile.TemporaryDirectory() as directory, zipfile.ZipFile(out) as z:
        assert z.testzip() is None and set(z.namelist()) == set(expected)
        z.extractall(directory)
        for name, sha in expected.items():
            assert digest((pathlib.Path(directory) / name).read_bytes()) == sha, name
    sha = digest(out.read_bytes())
    out.with_suffix(out.suffix+".sha256").write_text(f"{sha}  {out.name}\n")
    print(f"PASS archive extraction: {len(expected)} entries; SHA-256 {sha}")
if __name__ == "__main__": main()
