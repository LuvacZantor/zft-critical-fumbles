# ZFT Critical Fumbles: v1.3.2-dev.3 status-panel checkpoint

Date: 2026-11-30 (America/New_York)

## Baseline and provenance

- Repository: LuvacZantor/zft-critical-fumbles; target branch: develop.
- Parent commit: 4eeb0058b126c3350fd9be82d7300db9f7be7f24 (v1.3.2-dev.1).
- Accepted main baseline: 5181dafd16c1941535d979e1dda8db52eda5e290.
- Original uploaded dev.1 archive: zft-critical-fumbles(2).zip; SHA-256 879162d3180135c46b193b91c3558d14055e2770b84614b022fbc09ddd02beef.
- Tested dev.3 archive: zft-critical-fumbles-v1.3.2-dev.3.zip; SHA-256 bf0ec1093a0dc87f215194500e6980a2761400c6750b4f4c114c802a34c2f700; 76 files, ZIP CRC verified.
- All baseline runtime source, icons, sounds, styles, templates, and existing tests match their repository blobs. The uploaded archive contains its own mutable pack state and omits the repository central-standards README notice. Preserve repository packs and that README notice rather than replacing them with the uploaded versions.
- Dev.2 was rejected after its protected TokenHUD method filter loaded but did not remove the reminder, including after server restart. Dev.3 starts directly from dev.1; the dev.2 filter is not included.

## Change and validation

CPR's renderTokenHUD handler can append temporary effects to the status panel after native status choices have been assembled. Dev.3 registers a renderTokenHUD presentation filter, runs at the microtask boundary after synchronous handlers, and identifies ZFT reminder rows by Actor Active Effect UUID/ID and module flag. It removes only matching rendered rows, including safe label wrappers. There are no new settings or dependencies, no alteration of Actor effect data or CONFIG.statusEffects, and no protected TokenHUD method patch.

Changed runtime files: module.json, scripts/main.mjs (version), scripts/sidebar.mjs (version), scripts/reminder-effects.mjs (version/import/registration), and new scripts/reminder-status-panel.mjs. New regression fixture: test/reminder-status-panel.browser.html. README and this handoff record acceptance; source files and fixture must match the tested ZIP Git blob hashes.

Local results: 35/35 existing Node tests, 7/7 Chromium DOM fixture tests, JavaScript syntax and ZIP CRC passed. The accepted archive preserves all 33 uploaded pack files byte-for-byte. Repository pack files remain independently unchanged. Sound and icon files preserved.

Live report 2026-11-30 in the user's Foundry V13 campaign (established baseline 13.351 / D&D5e 5.2.5): owner confirmed the existing critical reminder was absent from the right-click token menu and the reminder remained in ZFT Action HUD and the other effects panel. The reported horizontal expansion was resolved. This is owner-reported live acceptance of the targeted defect only. The exact installed CPR/HUD-extension versions, new-reminder creation, all ordinary conditions, token artwork icons, player-client behavior and remaining broader regressions have not independently been live-verified for dev.3. The inherited manifest compatibility declaration is not new V14 acceptance evidence.

## Next action

Maintain dev.3 as the accepted fix on develop. Preserve dev.1 deduplication and previous acceptance evidence, all packs, sounds, icons, settings, and history. No stable release, merge, tag or deployment is authorized by this checkpoint. Promotion requires separate explicit approval and appropriate remaining live regression checks. See the historical dev.1 handoff for prior evidence.
