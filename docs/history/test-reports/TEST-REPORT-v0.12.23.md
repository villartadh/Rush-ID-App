# Rush ID Maker v0.12.23 Test Report

## Purpose
Fix the physical print orientation observed on Epson L11050 through PrintFab while preserving the validated 4 × 6 dimensions.

## Root Cause
The print service supplied a custom `pageSize` of 6 × 4 inches and also forced Electron's `landscape: true`. The physical calibration test showed correct dimensions but the PrintFab preview and physical ID output were rotated 90°.

## Fix
The custom physical `pageSize` remains the sole orientation authority. The redundant `landscape` flag was removed from `webContents.print()` settings.

## Hardware evidence from v0.12.22
- 4 × 6 physical media: validated.
- 2 × 2 ID physical sizing: visually consistent with ruler.
- PrintFab preview: 90° rotated — failure.
- Physical output: 90° rotated — failure.

## Required hardware retest
1. Print the same 6 × 2 × 2 ID job.
2. Confirm PrintFab preview is upright.
3. Confirm physical output is upright.
4. Re-measure one ID as 2 × 2 inches.
5. Do not change scale/offset calibration during this test.
