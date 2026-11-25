# Rush ID Maker Architecture — v0.11.2

## Layers

- `src/core/` — reusable data/state definitions
- `src/layout/` — 4×6 packing and rotation logic
- `src/photo/` — crop/rendering algorithms
- `src/ui/` — package-builder components
- `src/preload.js` — secure bridge between renderer and privileged Electron APIs
- `src/main.js` — Electron process and local detector IPC
- `tools/` — development local face-detection backend

## Face pipeline

```text
Selected image
      ↓
Renderer reads image bytes
      ↓
Electron IPC
      ↓
Local OpenCV detector
      ↓
Normalized face box {x,y,width,height}
      ↓
Face-safe crop planner
      ↓
4×6 layout renderer
```

The detector and crop planner are deliberately separated. The current detector is a development backend. A future production backend can implement the same result contract using ONNX Runtime or another bundled local inference engine.

## Detector contract

Successful detection returns:

```js
{
  ok: true,
  found: true,
  face: {
    x: 0.0,
    y: 0.0,
    width: 0.0,
    height: 0.0
  },
  faces: []
}
```

Coordinates are normalized to `[0,1]` relative to the original image.

No-face and detector-error results are explicit and do not modify the photo rendering path into a blank state.

## Production direction

V0.8.4 proves the local detection contract. The production target should use a bundled/signed local inference runtime and a modern face detector model, followed by eye landmarks/head pose and background segmentation. The public UI should not need to change when the detector backend is replaced.


## v0.8.8 Framing Quality
`src/photo/framing-quality.js` evaluates the current ID crop against the detected/manual face and optional eye line. The evaluator is deterministic and does not modify image pixels. It reports PASS/CHECK/ADJUST, numeric score, face containment, eye-line error, headroom, face-size ratio, and 300-DPI resolution sufficiency.


## v0.9.13 Local Neural Matting

Background processing now uses a provider chain:

1. MODNet photographic ONNX + ONNX Runtime (primary)
2. GrabCut (fallback)

The model is stored under `.face-engine/models/` and verified with SHA-256 during installation. Runtime inference is local. The renderer receives a single processed image result plus provider metadata, so the renderer does not depend on the underlying segmentation implementation.


### v0.9.13 hardening

The face detector now performs a second duplicate-suppression pass after union-find clustering. It merges smaller Haar detections that overlap or sit close to the primary candidate while retaining separated faces for group-photo use. Background preset selection is normalized in the renderer so the processing color cannot remain a stale custom value when a preset is selected.


## v0.9.15 Face Candidate Consolidation

The local face detector now performs a dedicated post-clustering consolidation pass. Candidate pairs are evaluated using IoU, center distance, relative scale, width/height ratio, aspect-ratio similarity, and proximity to the dominant candidate. The pass is deliberately geometry-based and offline, avoiding identity inference while reducing duplicate Haar detections.

Diagnostics expose `duplicateMergeCount`, `candidateConsolidation`, and `mergePairs` so operators can distinguish raw detector output from final face candidates.

## v0.9.15 face detector provider chain

The primary face provider is now OpenCV YuNet (`FaceDetectorYN`) using the pinned `face_detection_yunet_2023mar.onnx` model. YuNet performs model-level NMS and returns bounding boxes, five facial landmarks, and confidence scores. Rush ID Maker selects the primary subject using confidence, area, and center-position scoring, then derives eye-line from the two eye landmarks.

If the YuNet model is unavailable or inference fails, `face-detector.py` invokes the preserved v0.9.14 Haar consolidation implementation as a controlled fallback. Diagnostics explicitly identify the fallback so the operator can distinguish a neural/CNN detector result from the legacy cascade path.


### v0.10.2 — Step 2 Orientation Preview
Step 2 now renders the selected source photo inside the physical ID template dimensions in realtime as orientation changes. This is intentionally separate from Step 3 processing and from 4×6 layout rotation.


### v0.10.9 Photo Vault
The persistent job layer stores a non-photo job record separately from encrypted photo assets. Assets are encrypted with AES-256-GCM using a random per-installation 256-bit key wrapped by Electron safeStorage. If OS-backed encryption is unavailable, photo retention is disabled rather than writing plaintext. Reprint restores the processed asset and job snapshot into Step 4 for human review.


## Printing layer
`src/printing/print-engine.js` handles physical-unit print jobs, while `src/printing/printer-profile-store.js` persists local printer calibration. `src/printing/printer-target.js` identifies the Epson L11050 as the current primary hardware target without hard-coding the printer name into the print engine.


## v0.12.50 — CSP in-memory fetch boundary

The renderer CSP permits only `self`, `data:` and `blob:` connection sources so local in-memory image URLs can be converted to byte arrays for offline face detection, background processing and photo-vault persistence. External HTTP/HTTPS renderer connections remain blocked.

## v0.12.49 — Electron renderer security boundary

The renderer remains isolated from Node.js (`contextIsolation: true`, `nodeIntegration: false`) and now also uses a restrictive Content Security Policy. Privileged IPC handlers are registered through `trustedHandle()`, which compares the IPC caller URL with the expected local `index.html` file URL before invoking the handler. Renderer popup requests, external navigation, and browser permission requests are denied by default and recorded as `SECURITY` diagnostics.

Electron sandboxing is intentionally deferred: the current preload imports local framing/layout modules directly. A future sandbox milestone must first move those local computations behind explicit main-process IPC or another sandbox-compatible boundary, then enable `sandbox: true` under regression coverage.

The Step 3 viewport diagnostic path is change-driven. `viewport-telemetry.js` records the first geometry and later changes only, reducing repeated log volume while preserving evidence of actual viewport drift.


## v0.12.59 Auto Frame joint optimizer

Auto Frame now has a dedicated pure domain module, `src/photo/auto-frame.js`. The renderer does not implement search mathematics and does not import the module directly. It calls `planAutoFrameTransform()` through the sandboxed preload and trusted `RendererComputeService` IPC facade.

The optimizer samples only the face-safe zoom range, derives the pan required to center the face and place the eye line at the selected target, passes each candidate through the existing pan constraints, and evaluates the resulting crop with the production framing-quality engine. Candidate ranking keeps containment, resolution, head-size, headroom and centering safety ahead of eye/head-scale optimization. An analytically derived boundary candidate handles near-square sources where the requested eye line cannot be reached at the nominal target-head ratio because the crop would otherwise extend above the source image.

This keeps Auto Frame deterministic, testable and aligned with the same geometry used by manual Step 3 controls. Print/layout mathematics are downstream and unchanged.

## v0.12.60 pilot-readiness boundary

v0.12.60 does not move production responsibilities. `tools/pilot-preflight-v0.12.60.js` is a read-only operational validation layer outside the Electron runtime. It checks version/runtime/security/layout/print/Reprint contracts and optional installed-model/runtime assets without writing application history or Photo Vault data. The production renderer/main/preload/service boundaries remain the v0.12.59 architecture.
