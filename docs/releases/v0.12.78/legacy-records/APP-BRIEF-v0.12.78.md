# Rush ID Maker v0.12.78 — App Brief

**Release title:** One-Click Automatic Test Gate — Playwright/Electron Evidence Foundation  
**Accepted baseline:** v0.12.77  
**Production behavior reference:** v0.12.69 frozen UI/print contracts

## Problem
Manual Windows acceptance has repeatedly required the operator to click through LDC and Rush ID Maker, record screens, save logs, create support archives, and correlate evidence by hand. Explore Camotes 2.0 already proved a one-click Automatic Test Gate pattern using deterministic automation, session evidence, cleanup, and support-archive integrity.

## Goal
Adapt that proven pattern to Rush ID Maker's Electron/Windows architecture without changing normal photo/layout/print behavior.

## Requirements
- **ATG-078-01:** One LDC action starts a controlled test session and mapped Automatic Test Gate.
- **ATG-078-02:** Use real `playwright-core` Electron automation on Windows; package version is pinned to 1.63.0.
- **ATG-078-03:** Launch the automated app with test-only `userData` inside the active session so production history/settings/photos are not touched.
- **ATG-078-04:** Capture mapped-step PASS/FAIL/BLOCKED status, screenshots, a Playwright trace screen timeline, safe interaction metadata, app runtime logs, and command logs under one session ID.
- **ATG-078-05:** Never record printable typed content, protected field values, clipboard content, credentials, customer names/photos, or secret values as interaction metadata.
- **ATG-078-06:** Stop safely on unexpected UI state and run verified cleanup of only run-owned test data.
- **ATG-078-07:** Visual evidence requires explicit local operator review before it may enter an upload-ready support archive.
- **ATG-078-08:** Native Windows dialogs and physical-printer correctness remain explicit PENDING HUMAN/device cells; automation must not relabel them PASS.
- **ATG-078-09:** Existing Targeted/Full engineering gates, cancellation, one-click Launch/Focus, support archive, and protected-source checks remain available.

## Non-goals
This release does not automate real customer-photo selection, Admin PIN entry, native folder/file dialogs, Windows print dialogs, or physical print measurement. It does not add product features or alter accepted layout/framing/print algorithms.
