# CT Quest | Gameplay polish & Make Lab
20 December 2026

## Scope
The 64-game, 192-level release remains the core arcade. This phase adds interactive feedback, short optional sound cues, responsive transitions and an optional open-ended studio alongside the original curriculum. It is not a replacement for the original worksheets, teacher review, unplugged time or the original game checkers. Grades 5–6 remain archived.

## Gameplay
- In both original and expansion game families, tap the named companion or the existing Hint button to open the authored hint. The selected companion introduces the first level, Binni helps with practice, Kiko handles hints and unsuccessful checks, Nila recognises successful checks. Original puzzle evaluators and checks remain authoritative.
- A brief character pop, visible star/spark accents on actual successful checks, tactile button transitions and smooth existing visual movement (bars, connector elbows, clock hands, switches and feature lines). No persistent blinking, attention-grabbing reward animation or time pressure. Reduced-motion preference and OS media query disable new CSS motion; accessible text and visual end state remain.
- Six short original Web Audio cues: move, hint, start, success, retry, save. Default muted, optional direct toggle on game/project pages, existing Settings preference shared across the app. Synthesised sine oscillators with quiet gain, bounded duration, cancellation of previous tones, no media downloads, no microphone, no voice recording, no background music. Headless testing verifies oscillator scheduling after opt-in, not subjective listening quality.
- Existing Listen button uses only installed local English speech voices; if no local voice exists, the interface discloses this and keeps the same written instruction. No fallback to a cloud voice.
- Route and theatre previews in Make Lab have finite step-by-step playback, pause/resume, rewind, manual next step and reduced-motion instant end-state. Playback never changes any score.

## Make Lab: eight creative extensions
Each project is optional, linked from the unit gallery and both original/expansion game pages. The design editor and preview are directly editable without free-form personal text or uploads. The child may make different choices and test them without a single prescribed answer. Save stores a design, not automatic mastery or signed teacher approval. Each project also has a paper/off-screen extension.

| Unit | Project | Creative interaction and evidence |
| --- | --- | --- |
| 3.1 | Garden Trail Maker | Choose a garden destination; compose up to 12 arrow commands, remove commands and test actual bounded path, collision and destination. |
| 3.2 | Pattern Atelier | Create a four-shape repeating border, choose repeat count, see cloth and actual total. |
| 3.3 | Invent a Smart Gadget | Choose a pretend sensor, switch-on condition, and output; simulate both input states and see an explicit on/off rule. |
| 3.4 | Kindness Comic Studio | Compose a fictional three-panel privacy, machine-boundaries or healthy-break story from authored scene, response and ending cards. |
| 4.1 | Loop Theatre | Compose 4 stage actions, repeat 1–4 times, set a rainy-day branch, and play the actual bounded action sequence. |
| 4.2 | Pixel Postcard Studio | Draw an original 8×8 binary image, use tap or row/column keyboard alternative, invert colours and see eight actual binary row codes. |
| 4.3 | Example Lab | Select from eight labelled synthetic examples of fictional plant groups; compute a nearest-example model on four separate held-out samples; compare matches and change training choices. |
| 4.4 | Digital Detective Poster | Choose a fictional claim, one source card and a next verification action; compose Stop, Look, Ask poster. |

## Local state and safety
One editable design per studio ID. Numeric arrays have exactly the catalog-defined lengths and permitted integer bounds; unknown IDs and malformed drafts discarded. The 'saved' flag is a local designation and cleared whenever a design is actually edited. Autosaved draft and saved design share the existing version-1 progress envelope and JSON backup. Older backups gracefully default to no designs. Guest or blocked-storage usage remains in-session only. Reset explicitly asks confirmation for just this project. All-data reset includes designs through the existing envelope. CSV remains the original curriculum-progress export; JSON includes the actual studio choices. My work includes project names, computed summaries, saved/draft status, an actual pixel preview, and routes to reopen every design. Print design provides an optional paper representation. No external account, PII input, telemetry or network dependency.

## Visual assets
Reuse the approved four companion SVGs and world WebP illustrations. The studio thumbnails are original semantic CSS layouts and local Lucide icons previewing each activity, not new individually generated art. No additional packages or runtime resources. Existing opt-in PWA precache includes all build chunks including lazy studio UI. Verify before release.

## Limitations
No claim of measured retention, learning gains, new independent mastery, or full WCAG certification. Teacher/learner pilot and real-device listening, Safari/Firefox and physical mobile review remain open. New creative extensions are proposed content to be approved by teachers; use the original required evidence and unplugged budget. User must review and deploy separately. 
