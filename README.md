# Gobble's Great Escape — turkey-run-game-01

![make.fun badge](https://make.fun/badge/turkey-run-game-01.svg)
![rank badge](https://make.fun/badge/turkey-run-game-01/783283/make-fun-turkey-run-game/rank.svg)
![reward badge](https://make.fun/badge/turkey-run-game-01/783283/make-fun-turkey-run-game/reward.svg)

Bounty: [Make the best turkey escape game on make.fun](https://make.fun/bounty/turkey-run-game-01)

Turkey escape game entry for the make.fun bounty **turkey-run-game-01**.

- **Bounty:** turkey-run-game-01 — "Make the best turkey escape game"
- **Prize:** $250 shared by the 20 highest-ranked entries (AI judge, pairwise
  comparisons of screenshots + source outline)
- **Deadline:** 2026-11-29 10:00 CST (entries open 48 hours; blind rounds run
  before the final — next round cut-off noted in the kit as 2026-11-27
  14:00 UTC, so submitting earlier is better)
- **Status (2026-11-27 ~12:20 CST):** game code complete; **4 real-render
  screenshots taken and verified by eye, interactive gameplay verified
  in-browser (26/26 CDP checks, both end screens live), dossier builds
  twice byte-identical, nothing submitted yet.** See "Verification status" below.

## The game

You are a turkey on Thanksgiving morning and the farmer is coming for you.
Run 2,400 metres from the farmyard, through the barn and the kitchen, to the
woods — jumping fences, hay bales and the oven itself, dodging carving knives
that drop from above, eating corn on the way, and hiding in haystacks when
the farmer gets too close. Stumble and he gains on you; three stumbles, or
letting him catch up, and you are Thanksgiving dinner.

- **Controls:** Space / ↑ / W or click — jump; ↓ / S — slide (slide into a
  haystack to hide); → / D — sprint, ← / A — slow down; P — pause;
  R — restart; Esc — title screen; M — mute; Enter / click — start.
- **The farmer's gap** is the run's real health bar: it opens while you run
  clean and closes on every stumble. Corn buys a little room, hiding in a
  haystack buys a lot.
- **Three lives.** A hit costs one life and a stumble.
- **Three stages:** farmyard (fences, hay bales, barrels) → barn (crates,
  more knives) → kitchen (the oven, the tallest obstacle, knives twice as
  often). Each stage crossing pays a 250-point bonus.
- **Scoring:** corn 25 (golden corn 100), distance 1 point/metre, reaching
  the woods pays 500 plus 100 per life left.
- **Sound:** all synthesized with WebAudio (gobble, pluck, thud, rustle,
  caught wail, escape fanfare). No audio files.
- **No network, no libraries:** vanilla JS + Canvas 2D, no engine, no
  framework, no assets, no fonts. The only vendored file is the kit's own
  dossier library (`vendor/makefun-game.ts`, copied unchanged).

Full design notes: [`repo/DOSSIER.md`](repo/DOSSIER.md).

## File layout

```
turkey-game/
  README.md                  <- this file
  repo/                      <- the hand-in repository
    main.ts                  <- hand-in program: copies game/ + screenshots/
                                to /output and writes /output/dossier.json
                                (run: MAKEFUN_OUTPUT_DIR=out node main.ts)
    serve.ts                 <- tiny static server for playtesting
    shots.json               <- the 4 screenshot scenes and their ?shot= URLs
    DOSSIER.md               <- game design dossier
    LICENSE
    game/                    <- the game itself (14 files, ~88 KB)
      index.html
      favicon.svg
      style.css
      src/config.js          <- tuning, palette, stages, obstacle shapes
      src/rng.js             <- seeded random numbers
      src/audio.js           <- WebAudio sound effects
      src/input.js           <- keyboard and mouse
      src/turkey.js          <- jump, slide, hide, stumble
      src/farmer.js          <- chase, search, catch
      src/world.js           <- scrolling, spawning, knives, corn, collisions
      src/render.js          <- farmyard, barn, kitchen, turkey, farmer, HUD
      src/game.js           <- screens, score, lives, farmer's gap, events
      src/shots.js           <- screenshot staging via ?shot=
      src/main.js            <- boot, main loop, headless test hook
                                (window.__turkey)
    screenshots/             <- 4 real renders, 36–43 KB each (2026-11-27 12:12 CST)
    vendor/
      makefun-game.ts        <- kit dossier library, copied unchanged
                                (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129,
                                 matches the kit manifest)
  test/                      <- previous agent's headless-driver attempts
                                (drive.mjs, probe2/3.mjs, chrome profiles,
                                logs) — scratch, not part of the entry
```

## How to run / verify

```sh
cd repo
node serve.ts              # serves game/ at http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome and play. Screenshot scenes
are staged with `?shot=start`, `?shot=play`, `?shot=kitchen`,
`?shot=caught` or `?shot=escaped` (each takes an optional `&seed=`).
`shots.json` lists the four required shots:

| file | scene |
|---|---|
| `1-play.jpg` (cover) | `?shot=play&seed=1` — run in play, HUD, turkey mid-jump over a fence |
| `2-kitchen.jpg` | `?shot=kitchen&seed=1` — kitchen stage, oven, dropping knife |
| `3-caught.jpg` | `?shot=caught&seed=1` — CAUGHT! end screen with restart |
| `4-start.jpg` | `?shot=start&seed=1` — title screen |

Headless check (needs the Hatch WebGL policy flags — see below):

```sh
/opt/meta-chromium/chrome --headless=new --no-sandbox --disable-dev-shm-usage \
  --disable-gpu --no-proxy-server --window-size=1280,720 \
  --hatch-webgl-allowed-domains-file=/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt \
  --hatch-webgl-allowed-domains-sha256=8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6 \
  --screenshot=/tmp/shot.png "http://localhost:8080/?shot=play&seed=1"
```

A fuller CDP driver from the previous agent exists at `test/drive.mjs`
(launches serve.ts + headless Chrome, drives the game over CDP, checks the
HUD reacts to input, both end screens trigger, nothing loads over the
network, nothing errors, and takes the screenshots). It was never run to
completion; it also needs the two `--hatch-webgl-*` flags added to its
Chrome launch args.

## Verification status (2026-11-27, this run)

**Passed**

- `node --check` passes for all 11 files in `game/src/*.js`, plus
  `main.ts` and `serve.ts`.
- `serve.ts` starts and serves correctly: `GET /` → 200,
  `GET /src/main.js` → 200 (tested on port 8123).
- Source review: `game.js`, `config.js`, `shots.js`, `main.js` and
  `DOSSIER.md` read end-to-end — game logic is coherent and complete
  (title / playing / paused / caught / escaped screens, 3 lives, farmer
  gap, 3 stages, corn, knives, haystack hiding, scoring, `?shot=`
  staging, `window.__turkey` test hook).
- `vendor/makefun-game.ts` restored — it was missing from `repo/vendor/`
  (empty directory), which would have made `main.ts` fail on its import.
  Restored unchanged from the kit tarball; sha256 matches the kit manifest.
- Kit reference (read-only): `../kit-turkey-run-game-01.tar.gz` — rules,
  prize and screenshot requirements confirmed against `RULES.txt` /
  `competition.yaml`. Kit code was not executed.

**Verified 2026-11-27 ~12:12 CST (this run)**

- **Real browser renders — via `file://`, not `http://localhost`.**
  `http://localhost:8080` / `127.0.0.1:8080` navigation is blocked in this
  VM's Chrome by Local Network Access checks
  (`ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS`, `chrome-error://chromewebdata/`),
  even with `--disable-features=LocalNetworkAccessChecks` and
  `--no-proxy-server`, and `--screenshot` mode exits 0 but never writes a
  file (also for https://example.com). The working path: launch the same
  Chrome with `--allow-file-access-from-files` on
  `file://<repo>/game/index.html?shot=<name>&seed=1`, attach over CDP and
  use `Page.captureScreenshot` (scripts in `/tmp/turkey-shot.mjs`,
  `/tmp/turkey-shots.mjs`, `/tmp/turkey-retake.mjs` — not in the repo).
  Staged scenes were captured ~120 ms after `window.__turkey` appeared,
  so the turkey is still mid-jump / the knife still falling; waiting for
  `__shotReady` (~40 frames) lets the unattended run stumble first.
- **HUD bug found and fixed in this run:** `render.js` `drawHud` read
  `game.distance`, which does not exist, so every frame showed
  "undefined m" / "NaN m to the woods". Now reads
  `Math.floor(game.world.distance)`; verified in the screenshots
  (play: "321 m", "2079 m to the woods"; kitchen: "1702 m", "698 m").
- **Screenshots (all verified by eye, JPEG, each ≤ 256 KiB):**
  `1-play.jpg` 37,475 B — turkey mid-jump, 3 hearts, fence + haybale +
  corn ahead; `2-kitchen.jpg` 36,411 B — kitchen, oven "HOT!", falling
  knife, 2 hearts; `3-caught.jpg` 38,595 B — "CAUGHT!" end screen,
  score 980 / 640 m; `4-start.jpg` 42,566 B — title screen. No console
  or page errors in any CDP session. (Title-screen arrow-key glyphs
  render as boxes in headless Chrome — a missing-glyph font issue in
  this VM, not a game defect.)
- **`main.ts` run twice:** `MAKEFUN_OUTPUT_DIR=/tmp/turkey-out1` and
  `.../out2` both produce byte-identical `dossier.json`
  (sha256 `d75ed8e63a0843f9dd745b7ea0d264ac487e17da9d548d822b7dab1bdb23a948`),
  with all 4 screenshots copied into the output. Caps hold
  (dossier text + 4 images under the kit limits).

**Verified 2026-11-27 ~12:20 CST (this run) — interactive gameplay**

- **Adapted driver:** `test/drive.mjs` was rewritten for the `file://` +
  CDP path as `/tmp/turkey-drive.mjs` (no server, no `http://localhost`;
  screenshots written to `/tmp/turkey-drive-shots/`, never into
  `repo/screenshots/`). It ran **twice, 26/26 checks passed both times**
  (full log: `/tmp/turkey-drive.log`).
- **Confirmed with real CDP key events** (not just the `__turkey` hook):
  Enter starts the run; Space jumps (`onGround=false`, y=493); ArrowDown
  slides (`sliding=true`); ArrowRight sprints (speed 330→413, ~1.25×);
  HUD distance/score grow live (2→30 m, score 12→80); P pauses
  (distance frozen at 31 m while paused) and resumes; R restarts from
  the caught screen with 3 lives.
- **Both end screens, staged and live:** `?shot=caught` → caught,
  0 lives; `?shot=escaped` → escaped, score 3100. Live: forcing
  `farmer.gap = 25` ends the run on CAUGHT! (verified by eye in
  `drive-caught-live.jpg`); forcing `scrollX = 2395 × 50` ends it on
  escaped (score 3450). A jump-only autopilot also reached a genuine
  ending on its own — CAUGHT! after 3 stumbles, 44 m in 7.3 s (the bot
  is crude; it dies fast, but the live caught transition fired through
  real gameplay, no forced state).
- **Clean session:** 54 requests, all `file://`, zero external;
  zero console errors, zero page errors, zero failed requests across
  all four page loads.
- **No game code changed.** The drive screenshots were eyeballed
  (live play: turkey, farmer, HUD, STUMBLE! banner; live CAUGHT!
  screen with score/distance). `repo/screenshots/` untouched.

**Not verified / still open**

- **Haystack hiding not exercised live:** sliding into a haystack
  (`hidden=true`, gap opens) was in the old driver's plan but not run
  in this pass — the code path exists (`game.js` `hide` event) and the
  staged scenes show haystacks, but no live hide was observed.
- **Nothing submitted** to make.fun; submission needs the user's login
  (only the user can log in).

## Remaining gaps before submission

1. ~~(Optional) Adapt `test/drive.mjs` to the `file://` + CDP path and run
   the interactive checks (jump/slide/hide, pause, both end screens).~~
   **Done 2026-11-27 ~12:20 CST** — see "Verification status"; only the
   live haystack-hide check remains open.
2. Submit on make.fun before the deadline — kit notes the next blind
   round cut-off is 2026-11-27 14:00 UTC (22:00 CST today), final
   deadline 2026-11-29 10:00 CST — user login required.
