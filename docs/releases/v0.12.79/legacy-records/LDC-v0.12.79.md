# Rush ID Maker LDC — v0.12.79

Candidate: **v0.12.79 — Release Metadata Synchronization + Automatic Test Gate Hardening**  
Accepted baseline: **v0.12.77**  
Frozen UI/print behavior reference: **v0.12.69**

The primary `Run One-Click Automatic Test` action preserves the v0.12.78 Playwright/Electron evidence workflow and adds live release-metadata consistency assertions. The automated app runs in session-owned isolated userData. Screenshots/trace require explicit visual review before inclusion in a support archive. Native Windows dialogs remain separately gated. Print-to-PDF is planned as the normal automated print-pipeline layer; physical Epson + USB-camera verification is a future higher-level hardware gate.
