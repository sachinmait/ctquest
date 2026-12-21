# CT Quest | Quest Universe

Incremental update for the **Learning Path patch**, not a replacement of the curriculum or game code. The existing 217 fixed-goal games, 651 levels, 12 creative activities, 229 learning guides and archived original notebooks remain unchanged. This release is static React/TypeScript/Vite with the existing local Three.js dependency; no server or external identity, tracking or runtime asset service.

## Experience
- Open the home adventure-map tile or **Learning path** in the sidebar. The grade determines the island name: Discovery Island (3), Creator Coast (4), Future Frontier (5). Four places lead to the same existing grade-specific trails: Puzzle Plaza (Maths), Robot Observatory (Future Tech), Nature Reserve (TWAU) and Mission Workshop (Challenge World).
- Original AI-generated, locally compressed island and four-mentor artwork create a unified theme. The illustrated 2D map is first and always usable. Tap any place or the matching accessible trail card; follow the actual recommended game or choose any chapter/station. No locked levels.
- Select **Explore in 3D** for a locally rendered, interactive, original Three.js diorama. Rotate left/right in 30° increments and select native, keyboard-accessible location buttons projected over the scene. Each grade has a different terrain/water palette. The 3D rendering is intentionally lightweight and schematic, not a full 3D remake of the illustration or a new physics game. There is no animation/render loop; the scene draws on interaction and resize. The illustrated map automatically returns if WebGL is unavailable or context is lost.
- The homepage uses a bento layout with original hero art, map, creation and collection entries. Game artwork reuses task-specific icon compositions and deterministic colour palettes for Maths/CT arcade, while TWAU and Challenge games retain their semantic experiment previews and Future Tech retains its themed covers. These are not 217 bespoke commissioned illustrations.
- Mentor conversations respond to existing progress, hints and feedback; expression and short-motion states reuse the original accessible mentor profiles. No chatbot service or generated speech API.
- **My collection** contains 12 trail badges earned only when every objective game level on that trail is cleared, plus saved creations from the 8 Make Lab projects and 4 open studios. All are derived from existing progress. No additional storage, tracking, points or competitive mechanics. These are game achievements, not official curriculum mastery or teacher marks.
- Inspiration: Interland's use of memorable themed locations and game-like exploration. All artwork, names, layouts and geometry in CT Quest are original; no copied Google assets, mechanics or branding.

## Apply the patch
Download the patch ZIP, open the Git repository root (the directory containing Antigravity_CT_AI_Design_Pack), and inspect the current branch before updating. This assumes the previous Learning Path patch is already applied to main. If you have uncommitted work or your current branch is different, stop and reconcile it first.

```sh
git status
git switch main
git pull --ff-only origin main
unzip -o ~/Downloads/CT_Quest_Adventure_Universe_Patch.zip
cd Antigravity_CT_AI_Design_Pack
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

Review the home, path, 3D map, Grade 5 AI and My collection. Stop the dev server and then:
```sh
cd ..
git add Antigravity_CT_AI_Design_Pack
git commit -m "Create original interactive CT Quest adventure universe"
git push origin main
```

Do not force-push. If the deployment action uses main, wait for GitHub Pages to rebuild. In an already prepared offline session, reopen settings and refresh the offline cache when the new version is available. The separate full-source ZIP is a backup, not required for the incremental patch. For a repository with newer local edits, review the affected files before overwriting; the patch was based on the saved Learning Path source snapshot rather than a new checkout of the user's remote repository.
