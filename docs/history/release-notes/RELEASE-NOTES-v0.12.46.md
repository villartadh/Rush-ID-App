# Rush ID Maker v0.12.46 — Diagnostic Monitor

This controlled release adds an always-available Diagnostic Monitor and fixes a reproduced startup initialization error in v0.12.45. The early call to `render()` accessed `workflow` before initialization, aborting startup and failing again after image decoding. Startup now runs after the workflow and persistence constants are initialized. Native and HTML photo loading initialize the job through the same successful-load function; the old 50 ms HTML-only observer is removed.

The four-step Photo → Review → Package & Frame → Print workflow, face-safe zoom/pan constraints, ADJUST progression gate, MODNet/GrabCut and YuNet pipeline, and 4×6 / 1800×1200 / 300 DPI / six 2×2-inch layout remain in place. No framing, layout, or print mathematics were changed.

## Diagnostic Monitor

The monitor starts before the application renderer and remains outside Settings and workflow containers. It includes millisecond ISO timestamps, INFO/WARN/ERROR/DEBUG labels, Clear, Copy All, Save / Export Log, auto-scroll, and Collapse/Expand. Capture continues while collapsed. Main-session replay preserves the latest 5,000 events across Start New Job/reload; older events are evicted. Copy and export include all retained events, regardless of panel visibility.

Capture covers renderer/main/preload console output, uncaught errors and promise rejections, preload initialization failures, native picker request/response/failure/cancel, selected basename/type, file read start/end, decode start/onload/onerror/timeout, preview events, workspace updates, face and background engine activity, framing/Auto Frame, package actions and print preparation/submission. The existing processing services feed their events into the same main logger.

Image/base64 data and named credential fields are redacted, circular objects and BigInts are safe, individual values are capped at 4,000 characters, and rows use textContent. The main process retains 5,000 sanitized events and broadcasts only to the main application window; IPC event objects are never exposed. The preload exposes a narrow diagnostics bridge before loading other application modules. Main log files rotate at 8 MiB to one `.previous` copy per dated log file; historical dated files are not automatically removed. Logs may still contain filenames, error paths and existing job metadata: review before sharing. Clear resets the current retained buffer and current disk log; it does not erase older dated/rotated files.

## Validation

Automated validation on Windows: full `npm test` PASS, including all existing framing constraints and new monitor runtime tests. The optional `npm run test:monitor-electron` passed using Electron 38.8.6 with temporary user data, a generated PNG and simulated dialogs. It verifies startup, native selection/read/decode/workspace, new-job initialization, cancel, picker rejection, invalid-image onerror, console/uncaught/rejection capture, collapse, copy/export, Clear, all four workflow panel positions, and reload continuity.

The original user portrait and physical native file-dialog interaction were not retested. Real YuNet/MODNet/GrabCut processing quality and physical Epson L11050/PrintFab output were not run in this release validation. The test harness never submits a physical print job. Automated results do not establish production acceptance.
