# Rush ID Maker Local Development Control — v0.12.78

## Automatic Test Gate
The primary v0.12.78 LDC action is **Run One-Click Automatic Test**. It creates one correlated evidence session and performs:

1. SETUP / protected-source verification
2. targeted regression
3. Playwright Electron UI journey on Windows
4. per-step screenshots + Playwright trace screen timeline
5. safe interaction and application-runtime evidence
6. verified run-owned cleanup
7. gate report and manifest settlement

The existing Engineering Gate and Full Gate remain available. Full Gate adds the complete historical regression suite.

## Playwright boundary
`playwright-core` 1.63.0 is pinned in the project lockfile. Playwright launches a separate Rush ID Maker test instance using a session-local `userData` directory. This lets automation run even while the operator's ordinary Rush ID Maker instance is open, without touching production history/settings/photos.

## Evidence privacy
LDC/app interaction metadata records control activation, safe non-printable keyboard navigation, focus transitions, timestamps/session IDs and assertion results. Printable key content and typed values are never stored. Screenshots and Playwright traces contain pixels and therefore require local operator review before support-archive inclusion.

## Human/device boundary
Native file/folder/print dialogs are not automated in v0.12.78. Physical sheet production and measured dimensions remain PENDING HUMAN/device.
