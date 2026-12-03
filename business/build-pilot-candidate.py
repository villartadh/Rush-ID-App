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

def rollover_plans(files, title):
    """Create candidate-specific plans without changing historical steps or fixtures."""
    for suffix in ("", "-ai-uat"):
        prefix = f"tools/ldc/automation/plan{suffix}-v"
        previous = json.loads(files[prefix + "0.13.6.json"])
        plan = json.loads(json.dumps(previous))
        if plan["release"] != "0.13.6" or not plan["planId"].startswith("rush-id-maker-v0.13.6-"):
            raise ValueError("Unexpected historical plan identity")
        plan["release"] = VERSION
        plan["title"] = title
        plan["planId"] = "rush-id-maker-v0.14.0-" + ("seven-photo-ai-uat-only" if suffix else "integrated-photo-workflow")
        identities = [step for step in plan["steps"] if step["action"] == "assertText" and step.get("selector") == "#appVersionLabel"]
        if len(identities) != 1 or identities[0]["value"] != "v0.13.6 — Advanced AI Phase 1: Mixed Lighting Quality Repair":
            raise ValueError("Unexpected identity assertion")
        identities[0]["value"] = f"v{VERSION} — {title}"
        if not suffix:
            stale = [step for step in plan["steps"] if step["id"] == "AUTO-002B"]
            if len(stale) != 1:
                raise ValueError("Missing stale-release guard")
            stale[0]["values"].extend(["v0.13.6", "Advanced AI Phase 1: Mixed Lighting Quality Repair"])
        plan["purpose"] = "Verify exact integrated Business pilot photo behavior with unchanged historical assertions and synthetic fixtures."
        plan["pendingHuman"] = ["Exact candidate native Windows One-Click, display scaling, visual review, representative AI photo review and physical 4x6 print acceptance remain required before promotion."]
        for field in ("recommendations", "acceptance"):
            if field in plan:
                plan[field] = list(plan["pendingHuman"])
        # Retain historical contract statements, but never carry a previous release promotion instruction forward.
        plan["postconditions"] = [line for line in plan["postconditions"] if not line.startswith("Promote only exact packaged ")]
        plan["postconditions"].append("Engineering evidence only; no production promotion.")
        target = prefix + VERSION + ".json"
        if target in files:
            raise ValueError("Candidate plan collision")
        files[target] = encoded(plan)
    for gate, old_plan, new_plan in (
        ("runtime", "plan-v0.13.6.json", "plan-v0.14.0.json"),
        ("ai", "plan-ai-uat-v0.13.6.json", "plan-ai-uat-v0.14.0.json"),
    ):
        source = f"tools/hosted-windows-{gate}-gate.cjs"
        target = f"tools/hosted-windows-{gate}-pilot-gate.cjs"
        script = files[source].decode()
        if script.count(old_plan) != 1 or target in files:
            raise ValueError("Unexpected hosted gate identity")
        script = script.replace(old_plan, new_plan)
        if gate == "ai":
            marker = "assert.equal(uat.status,'PASS');"
            if script.count(marker) != 1:
                raise ValueError("Missing AI status assertion")
            script = script.replace(marker, marker + "\n  assert.equal(uat.release,plan.release);")
        files[target] = script.encode()

def rollover_registry(files, title):
    prefix = "tools/ldc/automation/registry-v"
    registry = json.loads(files[prefix + "0.13.6.json"])
    if registry["release"] != "0.13.6" or len(registry["commands"]) != 52:
        raise ValueError("Unexpected historical registry")
    registry["release"] = VERSION
    registry["title"] = title
    old = "tests/ai-photo-uat-automation-v0.13.6.test.js"
    new = "tests/ai-photo-uat-automation-v0.14.0.test.js"
    ai = files[old].decode()
    # Change the current-release assertions only, not fixture introduction or expected results.
    for a, b in (
        ("assert.strictEqual(pkg.version, '0.13.6');", "assert.strictEqual(pkg.version, '0.14.0');"),
        ("assert.strictEqual(pkg.releaseTitle, 'Advanced AI Phase 1: Mixed Lighting Quality Repair');", f"assert.strictEqual(pkg.releaseTitle, {json.dumps(title)});"),
        ("plan-ai-uat-v0.13.6.json", "plan-ai-uat-v0.14.0.json"),
        ("assert.strictEqual(focusedPlan.release, '0.13.6');", "assert.strictEqual(focusedPlan.release, '0.14.0');"),
    ):
        if ai.count(a) != 1:
            raise ValueError("Unexpected AI test rollover input")
        ai = ai.replace(a, b)
    files[new] = ai.encode()
    matches = [c for c in registry["commands"] if c["testFile"] == old]
    if len(matches) != 1:
        raise ValueError("Missing historical AI registry entry")
    matches[0].update(label="v0.14.0 exact seven-photo fixture and automation contract", testFile=new)
    registry["commands"].append({"label": "v0.14.0 source integrity and protected application", "testFile": "business/pilot-integrity.cjs"})
    registry["requiredTestIds"].append("BUSINESS-PKG-140-001")
    # Retain every historical UI assertion under the new versioned filename.
    files["tests/ldc-ui-contract-v0.14.0.test.js"] = files["tests/ldc-ui-contract-v0.13.6.test.js"]
    if any(c["testFile"] not in files for c in registry["commands"]):
        raise ValueError("Candidate registry command missing")
    files[prefix + VERSION + ".json"] = encoded(registry)

def rollover_operator_docs(files, head):
    """Lead with the exact pilot procedure; retain archived instructions verbatim below the warning."""
    guide = "START-HERE-BUSINESS-PILOT.md"
    if guide in files or set(("PILOT-ACCEPTANCE-CHECKLIST.md", "PILOT-RECOVERY-RUNBOOK.md")) - files.keys():
        raise ValueError("Unexpected operator document layout")
    files[guide] = f"""# Rush ID Maker v{VERSION} Business engineering pilot

**Status: ENGINEERING PILOT ONLY — NOT ACCEPTED FOR PRODUCTION.**

- Candidate source commit: `{head}`
- Accepted release and rollback: **v0.13.6** (`{BASE}`).
- Compare the SHA-256 of the extracted inner ZIP with its supplied .sha256 file before launch. In PowerShell: `Get-FileHash .\\rush-id-v0.14.0-business-pilot.zip -Algorithm SHA256`.
- Extract into a new folder. This is an engineering source/runtime setup package, not a standalone EXE or installer. Use a Windows test account and keep your accepted v0.13.6 folder and profile untouched.
- With the required Node.js and Electron dependencies available, run `npm ci`, `npm run electron:install` if Electron is not installed, then `npm start` from the pilot folder. For the separate LDC/face-engine setup, see the existing `FRESH-INSTALL-GUIDE.md` for runtime prerequisites, not acceptance or release-version instructions.
- In the photo window choose **Business → Open Business Workspace (Pilot)**. The default pilot profile is **Rush-ID-Integration-Pilot**. Stop if the package identifies as a different release or opens a production profile.

## Business operator acceptance (pending; synthetic data only)

Use an empty pilot profile. Record Pass, Fail or Not Run and the candidate source and ZIP SHA-256. Do not record actual customers, PINs, photos, logs, or money movement in public evidence.

- [ ] Unlock Business with a test PIN. Save an active synthetic service priced at PHP 100.00. Create order A for quantity 2; expect total PHP 200.00.
- [ ] Record synthetic cash payments of PHP 80.00 and PHP 120.00 using distinct IDs. After the first, expect PHP 120.00 due; after the second, PHP 0.00 due. Record neither payment twice. Before marking the fully paid order Complete, use Start and Ready.
- [ ] View the internal payment acknowledgment. It must identify the payment; it is not a tax invoice and no money is processed.
- [ ] Create unpaid order B for PHP 100.00, record a synthetic PHP 40.00 payment, then test the explicitly confirmed PHP 40.00 cancellation refund and cancel the order. The original payment and refund both remain visible. Use Philippine business date today: expect PHP 240.00 collected, PHP 40.00 refunded, PHP 200.00 net collections and PHP 200.00 completed sales.
- [ ] Create a backup, verify it, and create a separate recovery copy. Confirm the live order ledger and report are unchanged. Do not attempt a live restore. The pilot backups are unencrypted; keep them in trusted local storage.
- [ ] Lock the workspace, reopen and sign back in. Close and restart the app and confirm the synthetic order history persists in this pilot profile. Verify the photo session was not replaced by opening Business.

The packaged engineering/Windows regression, LDC and synthetic photo tests are separate from human operator acceptance. Record separately any required visual, representative AI-photo, and applicable physical print checks. Never infer them from a CI result. Do not promote without the agreed evidence and explicit approval.

## Stop and roll back

Quit the pilot without changing the accepted installation. If necessary, preserve only sanitized failure evidence and a trusted, private copy of the pilot backup. Launch the existing **v0.13.6** from its original folder. Do not import a pilot database into it or replace live data. A live database cutover is outside this test. Report a failed case with its expected and observed results before continuing.
""".encode("utf-8")
    warning = (f"# Archived instructions — not for v{VERSION} Business pilot\n\n"
               f"Use [{guide}]({guide}) for the current candidate and rollback. "
               "The text below is preserved only as historical evidence.\n\n---\n\n").encode("utf-8")
    for name in ("PILOT-ACCEPTANCE-CHECKLIST.md", "PILOT-RECOVERY-RUNBOOK.md"):
        files[name] = warning + files[name]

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
    rollover_plans(files, pkg["releaseTitle"])
    rollover_registry(files, pkg["releaseTitle"])
    rollover_operator_docs(files, head)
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
