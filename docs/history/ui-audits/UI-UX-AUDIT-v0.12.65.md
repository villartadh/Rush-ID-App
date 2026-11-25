# UI/UX Audit — v0.12.65

v0.12.65 is a regression-contract hotfix. No intentional UI layout or workflow changes are introduced beyond the already implemented v0.12.64 collapsed Diagnostic Monitor, step-aware guidance, and neutral empty 4×6 preview.

The release corrects an automated historical test that incorrectly coupled v0.12.60 validation to the mutable current `TESTING.md`. Historical release identity is now checked against immutable `RELEASE-NOTES-v0.12.60.md`.

Operator acceptance therefore focuses on confirming that the v0.12.64 UI behavior remains unchanged while the full regression suite passes.
