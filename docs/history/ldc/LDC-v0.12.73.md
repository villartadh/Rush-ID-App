# Rush ID Maker Local Development Control — v0.12.73

This hotfix replaces the false-positive “Rush ID Maker already running” state with a launch/focus contract. The main application owns the single-instance decision. Repeated LDC launch requests start the app when absent or focus/recreate the existing window when present.

Acceptance: run the Targeted Gate, then click **Launch / Focus Rush ID Maker** twice: the first request must open the app; the second must focus the existing app without creating a duplicate. Close the app and click again; it must open a new visible window.
