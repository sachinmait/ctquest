# CT Quest: learn through play
Update to the TWAU Adventure build. Grade 3 and 4 only in the learner-facing game library.

## Experience
- Tara greets the child with a short, game-specific invitation. Visible subject links lead into the grade/subject/skill finder. TWAU chapter labels are exact from the existing adventure catalogue.
- The original level goal stays immediately above the playable board. Optional “How to play · try an example” gives game-specific play guidance and one small interactive worked example by thinking-skill family. Binni teaches the example; it is not the game solution.
- Actual evaluators still determine game progress. Kiko offers the level's existing clue after an unsuccessful attempt. No answer is marked correct merely for answering.
- Nila shows one game-specific takeaway plus a real-world connection after a cleared arcade level, an actual tested adventure setup, or a saved Make Lab design. “One more thought” is an optional, retryable transfer question with three choices. A previously answered question is available on return. Creative studios never award a game level or curriculum mastery.
- Reading assistance is optional and uses only installed local English voices when available. No microphone or network speech request.
- “Ideas I've explored” on My learning passport shows attempted transfer questions, latest correct responses and a skill breakdown. This is formative practice, not independent mastery, teacher review, or research evidence of attainment.

## Content inventory
86 games (64 arcade/expansion plus 22 TWAU chapter adventures), 258 existing playable levels, 12 creative experiences (8 Make Lab and 4 sandboxes). There are 98 original, distinct introductions, how-to guides, takeaways, real-world links and three-choice transfer prompts. The 12 short optional demos are deliberately reused by skill family; the existing 258 level-specific goals, scenes, hints, evaluators and feedback are unchanged. One learning check is authored per experience, not per level.

Primary and cross-subject labels are proposed classroom connections, not newly mandated official subject mappings. TWAU adventures use the existing 22 chapter IDs/titles. Art, language, digital citizenship, mathematics and CT/AI tags represent relevant application links. The original official CTS curriculum map and worksheet specifications remain intact. Human classroom review of the added copy is still required.

## Student-friendly writing
Use a warm, conversational voice: one action at a time; familiar verbs; clear choices; specific feedback; no shaming or inflated praise. Explain why a rule works. Keep long background reading optional. Do not add research labels, curriculum codes, hidden scores or teacher-only explanations to game boards. Do not reward time spent or pressure children to return. Avoid claiming that a game result proves learning.

## Data and privacy
The optional learningAnswers map is added to the existing schema-v1 backup as a backwards-compatible field. Only known experience IDs and integer option indices from 0 to 2 are accepted. The current choice replaces the previous one (no attempt history, identifiers or timestamps added). Unknown IDs and invalid values are discarded. Original mission progress, studio designs, field notes and arcade levels stay separate. Guest mode, local-data clearing and existing import protections are unchanged. No new packages, API, hosting service or network resources. Old versions can ignore the new field; exporting from an older release after downgrade could omit the new answers. Back up before changing versions.

## Content editing
Edit src/features/learning/content.ts. Each pipe-separated row is: experience ID | comma-separated subject keys | skill | discover | how | takeaway | connection | transfer question | correct answer | two incorrect answers. Do not use a pipe inside text. Correct choice is deterministically placed for the question. Preserve stable IDs and choice text/order for existing answers; if questions or answers materially change, add a versioned migration or clear only affected answer records. src/features/learning/demos.ts contains shared worked examples. Run the tests before committing.

## Apply the incremental patch
The archive is rooted at the **Git repository root**, not inside Antigravity_CT_AI_Design_Pack. It overlays the latest TWAU Adventure source archive; do not apply to the earlier Make Lab-only source. Make a backup and save existing working-tree changes before overlaying. On a Mac, use:

```sh
cd /path/to/ctquest
git status
git switch main
git pull --ff-only origin main
unzip -o ~/Downloads/CT_Quest_Learning_Enrichment_Patch.zip
cd Antigravity_CT_AI_Design_Pack
npm ci
npm run typecheck
npm run lint
npm run test
npm run validate:curriculum
npm run build
cd ..
git add Antigravity_CT_AI_Design_Pack
git commit -m "Add guided learning, subject discovery and learning passport"
git push origin main
```

If work is on another branch, use that branch deliberately and open a pull request into main; do not force-push over remote work. Stop if the working tree is dirty or the pull fails. Existing Pages workflow builds the static dist directory from source. The historical nested release tarballs are archived previous releases, not the new build output. Confirm the published Actions result before claiming deployment. No deployment was performed by this update.
