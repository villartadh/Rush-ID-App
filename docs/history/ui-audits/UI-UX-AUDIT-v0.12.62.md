# Rush ID Maker v0.12.62 — Strict UI/UX Audit

## Audit goal
Evaluate the operator interface as a production counter workflow, not as a generic settings application. The primary test is whether an operator can answer three questions immediately: **Where am I? What do I need to do now? What information actually matters for this step?**

## Findings carried forward from v0.12.61
- Step 1 needed independent **Additional details** and **History & reprint** disclosures. This remains correct and is preserved.
- Step 3 should have one persistent application sidebar, not a second competing framing sidebar. The framing canvas remains the primary workspace.
- Technical/AI telemetry is useful for diagnosis but should not compete with customer-facing workflow decisions. It remains progressively disclosed.

## v0.12.62 findings and implementation

### 1. Right rail hierarchy was metadata-first rather than task-first
**Problem:** v0.12.61 improved the content but still opened with a grid of job metrics. During live work, the operator's most important question is the current action, not the job ID.

**Change:** the right rail now starts with a visually dominant **NOW / current step** panel. It shows the active step, a short step-specific instruction, and the current workflow message. Job identity follows underneath.

### 2. Metric cards consumed too much vertical attention
**Problem:** multiple small metric cards made the rail look like a dashboard even when only customer/photo state mattered.

**Change:** job identity is now a compact key/value list. Package facts become a separate compact strip that appears only in Package/Print steps.

### 3. Positive status color was overloaded
**Problem:** ordinary workflow instructions were rendered with the same green treatment used for successful outcomes, which can imply completion prematurely.

**Change:** normal right-rail workflow messages now use a neutral brand treatment. Warning treatment remains distinct.

### 4. Navigation actions lacked clear hierarchy
**Problem:** Back/Test actions and Continue/Print actions were visually too similar.

**Change:** Back and Test Print use explicit secondary styling. Continue, Auto Frame and Print remain dominant production actions.

### 5. Optional disclosures needed stronger open/closed affordance
**Problem:** Additional details and History were technically separate but visually flat.

**Change:** hover/open states now reinforce that they are optional disclosures without making them look like mandatory workflow steps.

### 6. Step 3 control density needed a recommended-action cue
**Problem:** Auto Frame is the normal first choice but was surrounded by equally weighted fine controls.

**Change:** Auto Frame is visually emphasized, zoom readout becomes a quiet status chip, and Guides moves to the far edge when space permits.

### 7. Responsive right rail should remain useful when it drops below the main workspace
**Change:** at <=1120 px the rail becomes a two-column summary (current task + job facts) with Operator details spanning the width. At <=760 px it returns to a single column.

## Intentionally unchanged
No changes to workflow state rules, processing, face detection, MODNet, Auto Frame math, framing transforms, package calculation, persistence, History/Reprint behavior, Photo Vault, print raster generation, 4×6 geometry, DPI, or Windows/PrintFab print submission.

## Next UI pass after operator acceptance
- Review Package step density and preset management flow using live operator footage.
- Review Settings/admin density and destructive-action confirmation hierarchy.
- Validate 1366×768, 1920×1080, Windows 125% scaling, and long customer/job text.
