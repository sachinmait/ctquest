# CT Quest: Explorer chapter

This incremental release builds on the Living Atlas source dated 22 December 2026. It keeps the original grades, content, grade-specific game catalog, assessment engines, learning-path URLs, progress and offline configuration. It adds a third navigation mode on the homepage and learning path.

## Play
- **Map**: direct accessible navigation using the matching static map.
- **Explore in 3D**: the existing orbit, zoom and ambient-animation atlas.
- **Walk with explorer**: choose a colour outfit, explore the bridges and paths, turn the camera, and use a close following camera or whole-island view. Tap a destination to travel along the terrain or take individual steps using the four arrows (or focus an arrow button and use keyboard arrows/WASD). Stop completes the current small segment. Back to hub resets only the explorer position, not learning progress.
- Meet Binni at Puzzle Plaza (Maths), Tara at Robot Observatory (Future Tech), Nila at Nature Reserve (TWAU), and Kiko at Mission Workshop (Challenge World). The guide greets the learner, provides one short grade-appropriate thinking tip on request and offers the actual next uncleared game or the full trail. No AI service or free-form chatbot; dialogue is authored. The guide faces the approaching explorer. The explorer's legs and arms animate during walking and the explorer greets the guide on arrival.
- All games remain unlocked. Walking is optional, and no badge, score, worksheet completion or assessment mark is awarded merely for a visit. Outfit and explorer position are session-only, deliberately not added to the progress schema. Switching grade or mode resets the explorer. Reduced-motion settings finish explicitly chosen movement without animation.

## Visual identity
- Original articulated explorer and recognisable original animal guide models, authored and exported from Blender. Three colour outfits use local material changes. No external model library, new runtime package, remote image, font, renderer or service.
- Matching 12 original grade/subject covers, four guide portraits and crew artwork, derived from the actual 3D sets. The Maths and Future Tech homepage cards, More ways to play cards, learning trail cards, companion portraits, and welcome artwork use these new images.
- Nature entrance repaired across all three worlds. The 3D scenery is the same Living Atlas model family, not a copy of another game. In walking mode paths are deliberately constrained to tested bridges and arrival pads rather than unrestricted open-world terrain.

## Authoring and verification
Source is under tools/worlds/. Reproduce in Blender 4.3 or later and Node supporting TypeScript stripping:
```sh
blender -b --python tools/worlds/build_atlas.py -- src/assets/atlas
blender -b --python tools/worlds/build_explorers.py -- src/assets/explorer
node tools/worlds/validate-walk.mjs --write
blender -b --python tools/worlds/render_atlas.py -- src/assets/atlas
blender -b --python tools/worlds/render_explorer_art.py -- src/assets
node tools/worlds/validate-atlas.mjs
node tools/worlds/validate-explorers.mjs
```
The walk height profiles are derived from raycasts against decoded model geometry, not manually estimated flat terrain. Rebuild profiles whenever world ground or paths change. The five actors and twelve mentor placement points are verified by the validator. Actual full-body collision and live rendering require real browser acceptance.

## Apply the patch
From the directory containing Antigravity_CT_AI_Design_Pack, after the Living Atlas patch:
```sh
unzip -o ~/Downloads/CT_Quest_Explorer_Patch.zip
cd Antigravity_CT_AI_Design_Pack
npm run typecheck
npm run lint
npm run build
npm run dev
```
The patch overlays changed and new files only. No files are removed, and npm install is not required if the previous version's lockfile dependencies are installed. Keep a Git checkpoint of your previous patch and do not replace your working repository with the full-source backup unless a clean recovery is needed. Test locally before pushing.
