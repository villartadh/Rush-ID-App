# Rush ID Maker v0.12.77 - Technical Report

## Abstract
Rush ID Maker v0.12.77 is a corrective release for three defects discovered during Windows acceptance of v0.12.76: backup validation could fail when the operator selected a folder level that did not directly contain `backup-manifest.json`, LDC evidence retained a stale v0.12.73 baseline identifier, and the Backup & recovery Settings disclosure rendered its title and helper text without adequate separation. The release preserves v0.12.75 as the accepted rollback baseline and v0.12.69 as the frozen UI/print behavior reference. A backup-root resolver now validates the exact folder returned by Create Backup, suggests that path in the native validation dialog, accepts a parent only when it contains one unambiguous generated backup, and rejects multiple-backup parents. LDC evidence now records baseline v0.12.75. Settings uses a shared responsive disclosure layout with explicit spacing and wrapping. Focused tests, source preflight, complete historical regression, Targeted Gate and Full Gate pass. Native Windows Create -> Validate and visual scaling acceptance remain pending; restore is intentionally disabled.

## Introduction
The previous candidate proved backup creation on Windows but did not close acceptance because validation path semantics and release evidence were inconsistent, while the new Settings row also showed a visible layout defect. These failures were treated as release blockers rather than operator error.

## Methods
The correction was implemented within a strict scope against accepted v0.12.75. `BackupService` stores the exact created target, passes it as the folder-picker default, and resolves direct or single-child backup roots. Multiple-child ambiguity is rejected. The LDC gate baseline constant was corrected to 0.12.75. Settings disclosure markup/CSS was generalized so Privacy and Backup sections share a grid-based title/helper structure with responsive wrapping and existing `summary:focus-visible` keyboard treatment. Seven production paths are authorized to differ from v0.12.75; layout, print and Auto Frame remain protected.

## Results
Focused v0.12.77 tests pass for exact-root validation, parent resolution, ambiguous-parent rejection, Settings layout contract, evidence baseline consistency and scoped protection. Preflight reports zero required failures. The complete historical regression suite passes through v0.12.77. LDC Targeted Gate `LDC-20260927124836-F77F8A` and Full Gate `LDC-20260927124837-E79C72` both settle to PENDING HUMAN with automated phases passing. The engineering support archive passes privacy/integrity generation.

## Discussion
The change removes the folder-level ambiguity without silently choosing among multiple backups. Storing only the last-created path in memory avoids persisting private backup locations. Evidence metadata now matches the actual accepted baseline. The UI fix is intentionally limited to Settings disclosure presentation and does not alter production imaging or printing. Remaining evidence must come from native Windows folder dialogs and visual inspection at supported scaling.

## Conclusion
v0.12.77 is engineering-ready for Windows acceptance. Promotion remains blocked until Create Backup -> Validate Backup and the corrected disclosure layout are observed successfully on the reference machine.
