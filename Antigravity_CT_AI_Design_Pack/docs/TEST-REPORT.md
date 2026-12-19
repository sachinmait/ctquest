> Latest assessment repair: 66/66 automated tests, 177 prediction options and 174 worksheet choice options explicitly tested. See [ASSESSMENT-REPAIR.md](ASSESSMENT-REPAIR.md). Browser verification of repaired deployment is pending.

# CT Quest — Product refinement test report

**20 December 2026 | Release candidate.** Prior release results are historical, not evidence for this redesign.

| Check | Status |
|---|---|
| npm ci | PASS |
| npm run typecheck | PASS |
| npm run lint | PASS |
| npm run validate:curriculum | PASS: 4 grades, 16 units, 59 IDs, 24 engines, canonical time allocation, configuration schema + sequence semantic checks |
| npm run test | PASS: 63 tests / 11 files, including 59 mission routes × 6 stage React DOM audit |
| npm run build | PASS: Vite static build |
| Real Chromium / browser e2e | BLOCKED: system Chromium binary missing; download denied HTTP 403 |
| Mobile/desktop rendering, automated axe, manual screen reader, 200% zoom, touch, print, real offline reload | NOT VERIFIED in this redesign |
| End-to-end completion of every worksheet | NOT VERIFIED; all mission stages rendered in jsdom |
| Child usability pilot and curriculum teacher signoff | NOT CONDUCTED |
| Deployment | NOT DONE |

See PRODUCT-REFINEMENT.md for scope, assumptions, testing instructions and outstanding gates.
