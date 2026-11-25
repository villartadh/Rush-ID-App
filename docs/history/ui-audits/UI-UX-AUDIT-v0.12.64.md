# UI/UX Audit — v0.12.64

Scope: presentation-state synchronization only. Production photo processing, framing math, layout, pagination and printing are intentionally frozen.

## Changes
1. Diagnostic Monitor defaults to collapsed so the operator workspace opens with more vertical room while capture remains active.
2. Right-rail guidance is now derived from the active workflow step. Review no longer inherits package instructions from layout state.
3. The empty 4×6 preview is neutral: no `Sheet 0` and no `0 / 0` navigation before a package exists.

## UX rationale
The monitor is a diagnostic utility, not the operator's primary task surface. It should remain available without consuming workspace by default. Likewise, guidance must describe the current task, and zero-index implementation state must not leak into operator-facing copy.
