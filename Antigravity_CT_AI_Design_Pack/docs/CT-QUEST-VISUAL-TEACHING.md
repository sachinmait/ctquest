# CT Quest 2.2: Visual teaching and written guidance

## Changes
- All 229 catalogued experiences use a single shared, reading-first teaching card. The concept, themed original companion, and game-specific worked illustration are visible immediately. How to play is always visible in simple, written language. On smaller screens the two sections stack; on wide screens they sit side by side so the game stays prominent.
- Each experience has a separately authored example in src/features/learning/examples.ts. Shared compact diagram components in ConceptExample.tsx render letter shifts, fraction strips, bar counts, binary switches, pixel grids, cube nets, arrays, mirrored rows, colour patterns (with visible letter labels), shapes, and labelled icon sequences. Examples are static illustrations, not additional quizzes or answer keys.
- Cipher Carousel specifically includes A → B, B → C, C → D, separate from the SUN task.
- Removed narration buttons from the concept card, game coach, onboarding, and legacy mission explanations/hints. Written explanations and hints remain. No removal of optional gameplay sounds, screen-reader access, game content, question banks, evaluator, progress data, 3D experience or worksheet.
- This supersedes the optional instruction narration decision in CT Quest 2.1. No new runtime dependencies, service, or assets downloaded.

## Verification
- npm run typecheck: passed.
- npm run lint: passed.
- npm run test: 727 tests passed in 27 files (including coverage of 229 example IDs, diagram data validation, and visible written guide on a real game route in React DOM).
- npm run build: passed, including 59 mission schema validation. Existing large-chunk warning remains.
- python3 tools/validate_curriculum.py: passed.
- CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/quest2.spec.ts e2e/teaching-first.spec.ts e2e/visual-teaching.spec.ts --workers=1: 10 passed, desktop and mobile Chromium production preview. Representative actual pages: Cipher Carousel, fractions, binary, plants, pixel studio. Existing grading and home/navigation tests passed.
- Actual captured screenshots are in docs/visual-teaching-preview.

Scope: examples are individually authored but have not received a formal educator review or an exhaustive in-browser screen-by-screen review of all 229 games. No claim of full accessibility compliance, real tablet testing, Safari verification, or complete historical E2E pass. Existing game engines unchanged. No deployment performed.
