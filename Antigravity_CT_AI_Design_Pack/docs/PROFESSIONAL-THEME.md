# CT Quest Adventure Edition: design and application guide

## Scope
A presentation-only enhancement to the Grade 5 Future Tech release of CT Quest (Grades 3–5). Existing 217 fixed-goal games and missions, 651 authored levels, 12 creative experiences, 229 learning guides and the full 59-mission source curriculum remain. Grade 6 remains archived. No new account, API, learner tracking, dependency or backend.

## Design language
- Original character-led discovery landscape with local WebP illustration, with all existing mascot names and selection behaviour preserved.
- Bold white type on deep cobalt, clear yellow primary action, restrained secondary actions, generous touch targets and strong visible focus. No promotional claims, subscriptions, login or filler.
- Off-white/cool blue canvas, clean white surfaces, lightweight elevation, rounded corners, clear H1/H2 hierarchy.
- Grade 3 green, Grade 4 blue, Grade 5 purple; colour is accompanied by text. Maths covers use tactile symbolic tiles rather than reusing Future Tech covers. Teacher and activity screens remain quieter than the landing page.
- Exploration cards group TWAU, Challenge World and Make Lab without new routes. Existing responsive curriculum and activity layouts retain accessible labels and meaningful feedback.
- Decorative art does not conceal learning instructions. Uses local font files, respects reduced motion, high contrast and the existing print styles. The homepage is not an expensive 3D canvas; existing optional Three.js simulations are retained.

## Editorial standard
The whole Practice word family uses the c spelling, including noun/verb, inflections, buttons, curriculum copy and guides. Other existing Indian/British conventions remain. The editorial normaliser and `tools/check_practice_spelling.mjs` guard against regression. The check scans current source and text documents, not embedded historical archives or screenshots.

## Apply to existing Git repository
From the repository root (the pack archive includes the `Antigravity_CT_AI_Design_Pack/` folder):

```sh
git status
git switch main
git pull --ff-only origin main
unzip -o ~/Downloads/CT_Quest_Professional_Theme_Patch.zip
cd Antigravity_CT_AI_Design_Pack
npm ci
node tools/check_practice_spelling.mjs
npm run typecheck
npm run lint
npm run test
npm run validate:curriculum
npm run build
npm run dev
```

Review the local preview and stop the dev server. Then from the outer repository root:

```sh
cd ..
git add .
git commit -m "Polish CT Quest Adventure Edition and standardize Practice spelling"
git push origin main
```

If the working tree is not clean or fast-forward pull fails, stop and inspect the conflict instead of overwriting or force-pushing. The full-source archive is the cumulative backup and is not necessary for the patch. No deployment has been performed here.
