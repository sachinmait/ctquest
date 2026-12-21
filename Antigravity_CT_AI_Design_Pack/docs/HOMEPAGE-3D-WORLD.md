# Homepage Live 3D World

Incremental visual and navigation update for the Adventure Universe release, including the previously supplied macOS CollectionGallery rename. The complete source has the corrected names. The small patch assumes the previous macOS fix has already been applied.

## Changes

- Home now opens the real Three.js island by default where WebGL is supported. The live island is the primary desktop panel, with a compact introduction above it on mobile. Original four-mentor artwork is retained.
- Switch grades 3, 4 and 5 within the homepage map. Each has its own name/palette and small original grade-specific geometry. Actual completed-game counts and trail completion flags come from existing progress data for the selected grade.
- Select any of the four native, keyboard-focusable destination buttons to go directly to the corresponding grade-specific learning trail. Learners can use the next game or browse the trail. The separate learning path, its 2D default, original grade links, subject links, mentor selector, Make Lab, collection and games are preserved.
- Drag horizontally (mouse or touch) or use left/right buttons to rotate the map in 30-degree steps; reset restores its initial angle. Camera interaction does not require timing or continuous animation. Vertical touch scrolling remains available. The rendered scene is a simplified original interactive diorama, not a full third-person game.
- Map mode and 3D mode remain available. Unsupported or failed WebGL automatically shows the bundled illustrated map and accessible destination buttons.
- The user's specific request overrides the earlier preference not to enable 3D by default on the homepage. No remote asset, backend, new dependency or persistence schema. The actual map draws on changes and resize, not a constant animation loop.

## Apply from the repository root

First apply the Adventure Universe patch and the earlier collection filename correction if not already done. In particular, verify `src/features/universe/CollectionGallery.tsx` exists and imports from App and Portfolio refer to CollectionGallery. If there is newer local work, compare first.

```sh
git status
git branch --show-current
unzip -o ~/Downloads/CT_Quest_Homepage_3D_Patch.zip
cd Antigravity_CT_AI_Design_Pack
npm run typecheck && npm run build
npm run dev
```

Review, stop dev server, go to repo root, then:

```sh
cd ..
git add Antigravity_CT_AI_Design_Pack
git commit -m "Make the live 3D adventure world the homepage"
git push origin main
```

Use the actual branch and resolve conflicts before pushing; no deployment performed here. The full source archive is optional for backup.
