# WinApp CLI 0.7.0 Frame Artifact Contract - v0.12.108

## Purpose

Record the exact Windows evidence contract observed in the v0.12.107 scaling session so the LDC does not infer frame paths incorrectly.

## Observed WinApp recording result

The Windows session returned a successful exact-HWND recording result with:

- `mode: "wgc"`
- `path: ...-wgc-proof.mp4`
- `frameArtifacts.directory: ...-wgc-proof.frames`
- `frameArtifacts.manifest: ...-wgc-proof.frames\manifest.json`
- `frameArtifacts.index: ...-wgc-proof.frames\frames.ndjson`
- JPEG frame artifacts beneath `...-wgc-proof.frames\frames\`

The frame directory is therefore **not** the video path with `.frames` appended after `.mp4`.

## v0.12.108 contract

1. Treat `payload.frameArtifacts.directory` as authoritative when present.
2. If the directory is absent, derive the fallback from the video basename:
   - `proof.mp4` -> `proof.frames`
3. Never derive `proof.mp4.frames`.
4. WGC acceptance still requires:
   - exact-HWND UI Automation PASS,
   - recording exit code 0,
   - explicit `mode: "wgc"`,
   - a real frame artifact,
   - successful promotion of that frame into the visual-evidence image slot.
5. Missing frame evidence remains fail-closed.

## Evidence basis

Raw Windows sessions from `sessions.zip`:
- One-Click: `LDC-20261002034846-260B60`
- Display Scaling: `LDC-20261002034942-08101D`

Evidence ZIP SHA-256:
`a93c5370a7fb1afbe3a08398aaf43b7438fbdb8682a0123d707c0bff34674f2a`
