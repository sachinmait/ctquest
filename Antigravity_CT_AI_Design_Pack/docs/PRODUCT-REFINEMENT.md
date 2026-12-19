# CT Quest | Product refinement handover (20 December 2026)

This is a new source-based release candidate derived from the supplied twau-main.zip, not a deployed release. It supersedes the visual/interface descriptions and release test claims from the prior nine phases wherever changed. The original academic curriculum map remains authoritative for all 59 mission IDs, 16 units, learning objectives, and digital/unplugged budgets.

## What changed

- **Learner-first information architecture:** Home has four illustrated grade worlds, a short welcome, a resume action, and a companion selector. Grade hubs present the four learning trails with real progress; unit hubs show individual missions, not planning metadata. Teacher guide and privacy controls remain reachable.
- **Visual identity:** Four original AI-generated illustrations cropped from a single atlas, compressed to WebP, bundled locally. The existing original Tara, Binni, Kiko and Nila companions are preserved. Rounded cards, generous targets, responsive grids, clear grade colours and a compact mission step bar replace the verbose dashboard.
- **Lesson quality:** 55 previously generic worked examples replaced with specific, short three-step examples. Four existing worked examples retained. Learner scenarios rewritten individually and internal file-name jargon reduced. The canonical objectives and teacher evidence requirements stay in the curriculum map and teacher guide. Learner goals are short paraphrases and should be reviewed by curriculum owners before a pilot.
- **Broken sequence renderer:** G5-U3-M1 cards now have the required text property and real action labels. Semantic config validation rejects blank card text, duplicate IDs and invalid order arrays at build time.
- **Capstone prototype:** Decision tree with two splits; threshold simulator; one-feature, editable two-group kNN with 1/3/5 neighbours. Learners enter at least three distinct test measurements, predict, run, inspect computed results, and record their comparison. The check requires a matching run signature; changes invalidate the run. The initial values are practice examples. This is a small local model, not a model automatically trained on their 50 real community observations. Human review remains required.
- **Portfolio and settings:** Skill stamps, progress, saved artifacts, and grade filters without local profile identifiers on the learner screen. Backup, print, guest, offline, privacy and teacher review remain in place.
- **Navigation and access:** Mission component resets correctly on switching IDs, maintains drafts, uses accessible step buttons, and places reading/help/print/pause in Learning tools. Onboarding includes keyboard focus trap and focus restoration; skip link no longer changes the hash route.

## Verification scope
- npm ci: successful.
- npm run typecheck, npm run lint, npm run validate:curriculum, npm run test, npm run build: see final actual results in docs/TEST-REPORT.md.
- New React DOM audit renders all 59 missions and all 354 mission stages. This is jsdom coverage, not visual browser coverage or individual proof of correct worksheet completion.
- Regression tests cover non-empty sequence text, specific worked examples, two-sided cutoff, held-out kNN numbers and invalidation of a prototype run after changing parameters.
- Real Chromium was not available in the executor. Installed wrapper points to a missing binary; Playwright download was denied with HTTP 403. The browser QA, WCAG manual/axe checks, mobile and 320px rendering, actual offline reload, print appearance and end-to-end worksheet completion remain open. Do not mark them as passed. No fresh browser screenshots were created; the four actual WebP files are included.
- Existing e2e tests were updated for intended navigation/wording changes, but have not been verified in a real browser. Run them and fix brittle selectors or product bugs before release. The existing historical reports in docs describe the earlier release only.
- No student pilot, research approval or data collection took place. No publishing or remote repository change took place.

## Run locally
From the repository root:
```sh
cd Antigravity_CT_AI_Design_Pack
npm ci
npm run dev
```
For production preview:
```sh
npm run build
npm run preview
```
Use the URL printed by Vite, not file://index.html. Browser-only runtime means the host serves static files; no API is required. The existing GitHub Pages workflow uses the nested project path and Vite's relative base.

## Required final QA on a machine with a browser
```sh
npx playwright install chromium
npm run build
npm run test:e2e
npm run preview
# In a separate terminal with preview running:
node tools/product_smoke.mjs
```
Use CHROMIUM_PATH only if a real compatible system binary exists. The smoke script writes screenshots and a JSON result. Review every screenshot, test actual worksheets and accessibility on desktop and mobile, including storage refusal, backup restore and offline reload. Repeat the tests after fixes. Verify actual deployed subpath only after authorising deployment.

## GitHub Copilot
The source archive contains .github/copilot-instructions.md. Work in a new branch. Read this document, then run the checks above. Fix verified issues, avoid adding implementation language or placeholders, preserve the underlying curriculum, and submit a pull request for review. The existing workflow publishes on a qualifying push to main; do not merge until ready. Keep current live site unchanged until approval.
