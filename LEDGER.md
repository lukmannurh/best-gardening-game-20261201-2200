# LEDGER — best-gardening-game-20261201-2200

## Build (builder bc14f0ea-2354-4f3e-98e6-0d81dc90e110, 2 Dec 2026, ~20:40–21:10 WIB)
- Game orisinal "Sunglow Garden": a cozy 2D gardening game — buy seeds, plant in 24 beds, water to grow, harvest for coins across 21 days and three seasons (Spring/Summer/Autumn). 4 crops with different schedules and payoffs (Radish fast/cheap, Tomato steady, Sunflower tall, Pumpkin slow/big); season favourites pay double (Autumn ×1.5 all); water and soil moisture carry between days; rain days auto-water; weeds sprout and need the shovel; a day ends cleanly with overnight growth for watered crops; season summary with rating tiers (Sprout / Green Thumb / Master Gardener / Legend of Sunglow). Names, vector art, synth WebAudio sounds all made fresh; no clone of any commercial game, no copy of the kit starter beyond its layout pattern.
- Files: game/index.html, game/src/config.js, random.js, audio.js, input.js, garden.js (sim), render.js, shots.js (staging), main.js; main.ts, serve.ts, package.json, shots.json, LICENSE MIT; vendor/makefun-game.ts = kit copy unchanged (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129, identical to kit). test-play.mjs = local CDP playtest + screenshot driver (dev tooling, not part of game/).
- Screenshots (4 JPEG 1280x800, all <=256 KiB, real renders of the game's own code in headless Chrome via deterministic ?shot= staging): 1-cover.jpg (93,326 B, Day 9 Summer, 6 READY crops, can in hand, full HUD), 2-play.jpg (86,698 B, Day 4 Spring, mixed stages + weed), 3-end.jpg (78,529 B, season summary, Master Gardener, score 486), 4-title.jpg (52,967 B, title + controls).
- Kit safety: kit inspected read-only BEFORE any run — manifest hashes all verify, cli/makefun.mjs sha256 d1eb1abe… identical to the arcade kit's CLI used the same day, file layout identical to the standard kit shape. Standard official kit; only the official kit CLI was run. No arbitrary kit scripts executed.
- Recording: `makefun record` does NOT apply to this competition — it refused to start for the sibling arcade entry the same day (HTTP 400: "does not take recorded transcripts: its entries upload their transcripts (a bundle or loose files)"). Transcripts come from the builder session file, bundled by the parent pipeline (parent-submit-one.mjs), as for all past game entries. This builder session started after the competition opened (2026-12-01T22:00:00Z).
- Rules verified from kit RULES.txt before building: fee $0 (entryFeesUsd "0.00", verified 2× via API by scout), prize $100 (1st $20, 2nd $11, 3rd $7, top 50 paid), deadline 2026-12-02T22:00:00Z (3 Dec 2026 05:00 WIB), blind rounds 4 (round cutoffs 04:00/10:00/16:00/22:00 UTC; round 3 cutoff 16:00Z = 23:00 WIB 2 Dec), 6,759 submissions at scout time. Quota per RULES: 10/day + 20 total per entrant; skill tier table (lowest applicable cap governs): 3/day high-risk / 5/day medium, hard 20 per competition. 0 used for this competition so far; reserve 1 slot for the final version.

## Grading (lokal)
- Playtest CDP with real input: PASS — title → click starts Day 1 → buy/plant radish (seeds 2→1, plot crop radish, progress growing) → water raises moisture 20→85 (+65 = WATER_AMOUNT) → force-mature + harvest with H: coins 30→48 (+18 = 9 × Spring ×2) → End Day advances to Day 2. Zero console errors, zero failed network requests.
- main.ts 2x: output byte-identik (deterministik) — dossier.json sha256 62ae949a669d6bb0d56aa3c3a787d403a394740047ca61f6175c7cff06e8eb04 both runs; dossier.json 470,089 B; game/ 10 files, 51,661 B; game/index.html 913 B; 4 screenshots, all <=256 KiB, 1280x800.
- `makefun check --kit <kit> --repo . --worktree --json`: PASS competition_open, snapshot, license_osi, entrypoint. FAIL only transcripts_present (no --transcripts given — parent bundles them at submit). Submission-phase items (repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot) resolve in the parent pipeline (GitHub push).
- Bugs fixed during test (iteration v1 → v1.1): staged toast showed stale "Day 1" text over the wrong day and overlapped the top bed row (toast moved to the grass strip, staged shots clear it); toolbar seed icons overflowed their buttons (scaled 0.52); "×2 season!" text collided with the price (compact "¢10 ×2", and Autumn correctly shows ×1.5); end shot showed Day 22 / Spring / rain (fixed to Day 21 / Autumn / sunny); title/summary buttons rendered pale at staged time (staged time set for full-bright pulse); fence read as a broken "#" where beds cut it (removed, replaced by tulips on the grass strip).
- Mock-judge (self-comparison, blind rounds — no top entries visible): v1.1 beats v1 on criteria 1 + 4 (readable toolbar, no stale/wrong text, tidy beds as hero, same completeness/depth). Verdict: submit v1.1 as checkpoint.
- sha256: audio.js e2e9b8ec…, config.js e2170481…, garden.js 1d5340e5…, input.js f5e73d54…, main.js 80d48b0e…, random.js e0d43a13…, render.js b27dcca2…, shots.js 6c44e39f…, index.html 63eeff6a…, main.ts 9a3b423d…, serve.ts b5f1bd16…, vendor/makefun-game.ts dc671875… (= kit), dossier.json 62ae949a…. Screenshots: 1-cover c63bad81…, 2-play 82de81f9…, 3-end 3e6c0db1…, 4-title e79d320f….
- Local commit: (filled below after git commit) — NOT yet pushed; parent pipeline creates lukmannurh/best-gardening-game-20261201-2200 and mirrors.

## Submission (parent — DO NOT SUBMIT from the builder run)
- Slots: 0 used for this competition; reserve 1 slot for the final version. Real cap: lowest applicable — skill tier table 3/day (high-risk) / 5/day (medium) vs RULES 10/day + 20 total; parent to confirm live quota at submit.
- Deadline: 3 Dec 2026 05:00 WIB; blind round-3 cutoff 23:00 WIB 2 Dec — submit this checkpoint before 23:00 WIB to be judged in round 3, otherwise still eligible for the final.
- Command (parent pipeline; config first, then run):
  1. Write ~/workspace/makefun/submit-config-best-gardening-game-20261201-2200.json with: slug "best-gardening-game-20261201-2200", title "Make the best gardening game", prize "100", builderAgentId "bc14f0ea-2354-4f3e-98e6-0d81dc90e110", commitMsg "Sunglow Garden — original gardening game for best-gardening-game-20261201-2200", summary "An original cozy gardening game: plant, water and harvest 4 crops across 21 days and three seasons, with season bonuses, rain days, weeds and a clean day cycle.", entryText "Sunglow Garden: an original 2D gardening game — buy seeds, plant in 24 beds, water to grow, harvest for coins; 4 crops with different schedules, season favourites pay double, moisture carries between days, rain days, weeds, 21-day season with summary rating. Static files, no network requests, 4 screenshots."
  2. `node ~/workspace/makefun/parent-submit-one.mjs ~/workspace/makefun/submit-config-best-gardening-game-20261201-2200.json`
- NOTE for parent: no ~/.makefun/muse-usage-best-gardening-game-20261201-2200.jsonl was written by the builder — the builder has no access to its own token counts and will not fabricate them. If the bundle step needs the usage file, generate it from the runtime's recorded usage for session bc14f0ea-2354-4f3e-98e6-0d81dc90e110, or pass the bundle without it (thinking_priced is a warning, never a rejection).

## Submission log
- (belum ada — parent mengisi setelah submit)

## Improvement ideas for v2 (not yet built — builder ready on follow-up)
- More life in the garden: butterflies landing on sunflowers, a cat napping by the beds, day/night tint shift near dusk.
- Depth: fertiliser item (one-time growth boost), crop quality stars for perfectly watered harvests, a 7-day forecast strip on the calendar.
- Polish: harvest combo counter when several crops are picked in quick succession, gentle camera sway on the title screen.

## Revision v2 (reviser, 2 Dec 2026 ~20:45–22:00 WIB — all 8 LEDGER ideas built)
- Life: two butterflies that wander the beds and land on ripe sunflowers (orange wings, slow flutter while landed, take off when the flower is picked); a tabby cat napping on the grass strip left of the beds (breathing, tail flick, drifting "z"); near dusk (dayTime > 66%) the sun sinks down the right edge and a warm golden wash covers the garden.
- Depth: fertiliser — Feed button in the toolbar (¢6 a bag, F key, count badge like the seed buttons); feeding a growing crop gives an instant +40% progress, one bag per feed. Crop quality — a crop harvested with moisture ≥ 70 is ★ Perfect, worth 1.5×, counted and shown on the summary. 7-day forecast — the season's weather is pre-rolled at garden creation and the HUD calendar now shows a sun/rain icon row for the next 7 days under the day dots (label "Season · forecast").
- Polish: harvest combo — picks within 3 s chain (×2, ×3, …), +2 coins per step, shown in the HUD next to the harvest count and on the summary as best combo; the title screen's crop row sways gently like a breeze.
- Grading (lokal, same test as v1.1, extended): CDP playtest PASS — forecast pre-rolled (22 entries, weather matches forecast[day]), butterflies 2, cat present; water 20→85; first harvest +27 (Perfect, moisture 85); Feed buy ¢6 → 1 bag, tool fertiliser; replant + feed → progress 0.4 (+growth), bag consumed; Perfect harvest +27 (9 ×2 Spring ×1.5), perfect count 2; combo ×2 +29, ×3 +31, bestCombo 3; End Day → Day 2; force Day 21 → summary (Sprout, earned 138) → R restarts to Day 1 playing. Zero console errors, zero failed requests. One test-harness fix: the key() helper now holds keys 200 ms — back-to-back down/up could both land between frames on slow software rendering and the press was lost (game code unchanged by this; real players hold keys longer than a frame).
- Dusk verified visually (one-off CDP captures in /tmp): rain day shows grey sky + rain + forecast matching; sunny dusk shows the sun low on the right edge with a warm wash. First attempt had the sun sinking behind the beds (invisible) — fixed to sink down the right edge, tint deepened 0.16 → 0.20.
- main.ts 2x: dossier.json sha256 919f344200a9ee6cd3c6fc35397d7c88ef257569c308d32cfdbf390b9aa098e1 both runs (505,263 B); game/ 64,865 B; screenshots re-captured, byte-identical across two runs, all ≤256 KiB, 1280x800.
- `makefun check` (kit CLI, worktree): PASS competition_open, snapshot, license_osi, entrypoint; FAIL only transcripts_present (no --transcripts given — parent bundles them, same as v1.1); 5 submission-phase items resolve on GitHub push, same as v1.1. No regression vs v1.1.
- Mock-judge v2 vs v1.1 (same criteria: screenshots + depth): v2 wins clearly — cover/play show the cat, a butterfly, the forecast strip and the Feed button with nothing lost from v1.1; end shows "★ 12 perfect · best combo ×5"; title explains Feed. Depth: fertiliser (economy choice), Perfect stars (skill reward), combo (speed reward), forecast (planning) are all real mechanics, all verified live. Verdict: HAND BACK v2 as the final — do not keep v1.1.
- sha256 v2: config.js 7b331adb…, garden.js 5bba695b…, main.js d25ddf84…, render.js d05b998e…, shots.js fce27a93…, test-play.mjs (extended, dev tooling). Unchanged from v1.1: audio.js e2e9b8ec…, input.js f5e73d54…, random.js e0d43a13…, index.html 63eeff6a…, main.ts 9a3b423d…, serve.ts b5f1bd16…, vendor/makefun-game.ts dc671875… (= kit). Screenshots: 1-cover 6d90bb51…, 2-play 8da3181a…, 3-end d8af4833…, 4-title 0aef1ead…. Dossier: 919f3442….
- Local commit: b86cd19a8fbbcf4e157784b68d0b60bfeb1b60a6 — NOT yet pushed; parent pipeline mirrors + submits the final.

## Submission

- Submission: 01a236fe-149f-76c1-8378-e7061ec23bca
- Commit: a88be9bbb0e6c7267b1bd264533d01bfbe59d738
- Repo: https://github.com/lukmannurh/best-gardening-game-20261201-2200
- Claim code: AF-0MD8T-RCJH0-SJGTA-3ANXS
- Submitted: 2026-12-02T13:42:57.788Z (parent pipeline)

## Submission

- Submission: 01a23708-5706-77a7-a393-097c570c8b40
- Commit: f817dce0f5f1ef2317af4db38e43f9a8e937af87
- Repo: https://github.com/lukmannurh/best-gardening-game-20261201-2200
- Claim code: AF-XD2S8-F3QX1-53C0J-37HWM
- Submitted: 2026-12-02T13:54:00.720Z (parent pipeline)
