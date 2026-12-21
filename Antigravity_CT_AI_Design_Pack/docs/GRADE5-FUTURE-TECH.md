# Grade 5 Future Tech Lab — AI discovery bridge

## Scope and source

The user identified that Grade 5 was absent from the learner-facing Future Tech Lab and that the prior advanced curriculum was too difficult for Grade 5. This release adds a separate, age-appropriate Grade 5 world. It does not delete or reallocate the original Grade 5/6 mission requirements. The learner-facing Grade 6 archive remains outside the home catalogue.

Reference: CBSE, [CT & AI Curriculum 2026–27](https://cbseacademic.nic.in/ct-ai.html), [Grade 6 Student Handbook, Part 2](https://cbseacademic.nic.in/web_material/CurriculumMain27/CTAI_Pri6TH_2026-27.pdf), table of contents (p. 4) and introductory notes (p. 9). The four introductory AI chapter themes are everyday AI, basic data, patterns and decisions, and digital responsibility. Grade 5 is a voluntary enrichment bridge, not a claim of official Grade 5 AI content or complete Grade 6 coverage.

## Four learner stations

All 16 games have three small independent stages; no required coding, algebra, model weights, regression equation, advanced probability or neural network diagrams. Learners can explore in any order. Use short sessions with one or two rounds, not screen-time targets or completion deadlines.

| Station / Grade 6 theme | Original game | Skill and meaning |
|---|---|---|
| Meet AI / introduction | AI or Automatic? | Distinguish learning from examples and fixed rules using explicitly described tools. |
| | Human or Machine? | Machine assistance vs human judgment; output does not prove feelings. |
| | Smart Helper Match | Inputs and different tool tasks: images, words, sound, data. |
| | Build a Helpful Machine | Sequence information, model, output and human verification. |
| Data Playground / basic data | Data Snap | Recognise numbers, text, image and sound; use non-personal data. |
| | Chart Corner | Compare counts using a simple bar display. |
| | Tidy Data Detective | Check blanks, duplicate-looking entries and impossible counts; no automatic guessing. |
| | Survey Studio | Ask, collect, count, display and decide. |
| Pattern & Prediction Lab / patterns and decisions | Pattern Robot | Recognise, copy and mirror visual patterns. |
| | Teach the Robot | Select labelled example cards and run a real nearest-neighbour classifier on new cards. |
| | Word Prediction Booth | Compare a tiny set of pre-counted phrase examples and recognise prediction errors. |
| | Fair Examples Lab | Include varied teaching examples, compare two groups and test a fresh model. |
| Responsible Tech / ethics | Private by Design | Data minimisation, passwords and permissions, fictional scenarios. |
| | Digital Trail Tracker | Follow a message and understand that forwarding creates copies. |
| | AI Truth Detective | Verify sample claims against a source; avoid forwarding unconfirmed claims. |
| | Responsible AI Maker | Honest work, checking, privacy and human responsibility. |

The toy classifier uses only two visible features, the number of dots and lines. It computes Manhattan distance to selected labelled cards locally, selects the closest label, reports unsure on a cross-label tie, and checks the selected classifier on separate synthetic practice cards. It displays the test predictions and actual labels after Train & test. No test cards are training inputs. Replaying can tune to the practice test; these results are not an estimate of actual model generalisation or fairness in society. The word game is a displayed frequency example, not an LLM or a live generative service. Chart examples and scenario facts are fictional unless clearly mathematical.

## Self-paced design

- The home presents three Future Tech cards alongside the three Maths cards. `#/grade/5` opens `#/future-tech/grade/5`. Grade 3 and 4 routes remain unchanged. The four-station filter reduces visible choices; direct game URLs are shareable static hash routes.
- In each game, use short, plain instructions, immediate interaction, optional worked example/read-aloud, progressive hints, repeatable testing and a concise takeaway with a retryable transfer question. Prediction and observation are needed only when explicitly saving field notes.
- New stage records use the existing locally validated adventure drafts and JSON export/import. My work shows a separate 48-level Grade 5 Future Tech counter plus the actual tested field notes. Saved game completion is not teacher review or unaided mastery.
- Teacher guidance: `#/future-tech/teacher` has all 16 games and unplugged extensions. Encourage learners to explain one decision with their own words, use a fresh situation, and demonstrate it with paper cards or objects. No real names, voice, camera, location or passwords are needed.
- No new package dependencies, accounts, backend, telemetry, external runtime assets or 3D components. Existing original world artwork is reused; visual card marks and observations are local CSS/HTML/SVG.

Totals after this increment: 217 fixed-goal games/missions, 651 authored levels, 12 creative experiences, 229 learning guides. The 59 original canonical mission configs and original curriculum data are unchanged; archival Grade 5/6 material is not counted as new learner arcade games. Review age calibration with a small learner pilot.

## Apply patch

From a clean repository root after applying the Grade 5 TWAU & Challenge World patch:

```sh
git status
git switch main
git pull --ff-only origin main
unzip -o ~/Downloads/CT_Quest_Grade5_Future_Tech_Patch.zip -d .
cd Antigravity_CT_AI_Design_Pack
npm ci
npm run typecheck
npm run lint
npm run test
npm run validate:curriculum
npm run build
npm run dev
```

Review locally, stop Vite, return to the root, commit and push to the approved branch. Never force-push. No deployment was performed.
