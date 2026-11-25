# Rush ID Maker LDC - v0.12.81

Candidate: **v0.12.81 - Evidence Status Reconciliation + Operator-Friendly Diagnostics**  
Accepted baseline: **v0.12.80**  
Rollback: **v0.12.79**  
Frozen UI/physical-print reference: **v0.12.69**

## Operator diagnostics contract
The Rush ID Maker app continues to collect sanitized technical diagnostics in the background, but the normal operator surface is now **App Status**. It presents plain-language state, activity and recommended action. Raw technical strings are not intended for the everyday UI or normal Copy/Save actions.

Technical evidence is retained for the correlated evidence session and archived support-report workflow. Clearing App Status does not clear the background technical log.

## Automatic Test Gate
The accepted Playwright/Electron one-click journey remains and now asserts the operator-facing diagnostic hierarchy and absence of old raw-console controls. The accepted `PDF_PRINT` phase remains mandatory on Windows.

## Evidence reconciliation
After the gate settles and after visual review changes, the LDC rebuilds acceptance checks and synchronizes the gate report with the settled session manifest. Completed cells disappear from remaining-operator instructions. v0.12.81 intentionally keeps OS scaling pending until the changed status panel is visually checked at 100%, 125% and 150%.

Physical Epson + USB-camera verification remains a future higher-level hardware gate.
