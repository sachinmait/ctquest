# CT Quest | My learning path

This update is incremental to the Adventure Edition professional theme. No server, new dependency, storage-schema change or new game is required.

## How learners use it
- Open **Learning path** in the left sidebar or the home page banner.
- Choose Grade 3, 4 or 5 and one of four trails. Maths follows textbook chapters, Future Tech follows CT units or AI stations, Explore TWAU follows chapters and Challenge World collects the interdisciplinary missions.
- Expand any stop to see its games, real saved level counts and start/revisit links. The suggested next game prioritises any partially cleared game on the chosen trail, then the first uncleared game in catalog order.
- A cleared game means every objective level was cleared. It does not mean teacher-reviewed mastery. There are no locked games, timer penalties, streaks or reward gating.
- Make Lab and open studios are accessible but their creative outputs are not counted as objective game completions.

| Grade | Maths | Future Tech | TWAU | Challenge World | Games | Levels |
|---|---:|---:|---:|---:|---:|---:|
| 3 | 28 | 32 | 12 | 3 | 75 | 225 |
| 4 | 28 | 32 | 10 | 3 | 73 | 219 |
| 5 | 30 | 16 | 20 | 3 | 69 | 207 |
| Total | 86 | 80 | 42 | 9 | 217 | 651 |

## Navigation and privacy
The desktop menu starts compact and may be expanded/collapsed; expanded state stays within the current tab navigation and resets on reload. Smaller screens use a native modal drawer with Escape/Close and focus restoration. A quick navigation strip remains available on small screens. The learning path carries grade and trail in the hash-route query, uses existing game progress only, and remains usable in guest mode. There is no new account, local data field or backend. Sidebar destinations use the current or last visited grade, otherwise Grade 3. Activities can still be reached through their original links.

## Apply over the professional theme patch
From the Git repository root, with a clean working tree and the professional theme already applied:

```sh
git status
git switch main
git pull --ff-only origin main
unzip -o ~/Downloads/CT_Quest_Learning_Path_Patch.zip
cd Antigravity_CT_AI_Design_Pack
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

Review the site, then stop dev server and return to repo root:

```sh
cd ..
git add .
git commit -m "Add guided learning paths and expandable sidebar"
git push origin main
```

Stop and resolve any branch or merge conflicts rather than force pushing. The full source archive is a complete backup, not necessary when applying the patch. Actual screenshots are in docs/learning-path-preview. No new host deployment was performed here.
