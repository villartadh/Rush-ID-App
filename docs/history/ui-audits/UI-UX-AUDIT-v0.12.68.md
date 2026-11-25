# UI/UX Audit — v0.12.68

## Finding closed
In v0.12.67, Privacy & data management used the generic `.advancedDetails` class. Rush mode hides generic advanced details, so the application-level privacy/retention Settings disclosure disappeared.

## Fix
Privacy & data management is now a Settings-specific `<details class="privacyDetails settingsSection">` disclosure and is no longer controlled by Rush/Standard/Advanced workflow complexity. It remains collapsed by default but is always discoverable.

## Acceptance focus
1. Open Settings in Rush: Administrator access and collapsed Privacy & data management are both visible.
2. Repeat in Standard and Advanced.
3. Keyboard-open Settings, Tab/Shift+Tab, toggle Privacy, Escape, and confirm focus return.
4. Short production smoke: normal Print and History → Reprint → Print.
