# WinApp CLI v0.7.0 Native Capture Contract - v0.12.107

## Finding

Rush ID Maker v0.12.106 proved that exact-HWND UI Automation works on the Windows test machine, but its capture-mode assertion targeted the wrong WinApp result shape.

For WinApp CLI v0.7.0:

- `ui inspect -w <HWND> --json` is suitable for stable native-window identity.
- `ui screenshot -w <HWND> --json` returns still-image metadata such as output path and dimensions. The v0.12.106 Windows result did not expose a capture-mode field.
- `ui record -w <HWND> --json` documents a `mode` field.
- The recording path documents WGC as the normal mode and states that WGC unavailability during recording fails instead of silently falling back.
- `--frames` provides agent/operator-reviewable frame artifacts.

## v0.12.107 contract

The display scaling gate therefore uses:

1. exact HWND UI Automation inspection;
2. bounded exact-HWND WinApp recording;
3. `mode === "wgc"` as machine-verifiable proof;
4. `--frames` with `--max-edge 4096`;
5. a recovered frame as the normal visual-evidence image;
6. fail closed if recording does not report WGC.

No PrintWindow or screen-DC fallback can satisfy the primary scaling acceptance gate.
