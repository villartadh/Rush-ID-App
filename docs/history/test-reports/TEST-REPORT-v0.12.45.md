# Test Report — v0.12.45

## Automated
- Full `npm test`: PASS
- Native photo picker contract: PASS
- Framing constraint regression: PASS

## Regression reproduced from v0.12.44 video
The uploaded Windows video showed a portrait selected in the native file dialog, followed by the app returning to an empty `Choose a photo` state. The selected filename was visible in the dialog before it closed.

## Fix under test
Photo selection is now performed through Electron's main-process `dialog.showOpenDialog`, with the selected image read by the main process and transferred to the renderer as base64 data.

## Remaining acceptance test
Run the v0.12.45 source release on the target Windows PC and confirm JPG, PNG, and WebP loading before testing framing.
