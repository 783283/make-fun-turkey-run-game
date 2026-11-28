# Gobble's Great Escape: dossier

## What it is

An original 2D side-view runner in a desktop browser, from static files,
with no network request. You are a turkey on Thanksgiving morning, and
the farmer is coming for you. Run 2,400 metres from the farmyard, through
the barn and the kitchen, to the woods — jumping fences, hay bales and
the oven itself, ducking under nothing, dodging carving knives that drop
from above, eating corn on the way, and hiding in haystacks when the
farmer gets too close. Stumble and he gains on you; three stumbles, or
letting him catch up, and you are Thanksgiving dinner.

## Controls

- **Space / Arrow Up / W** or **click** — jump
- **Arrow Down / S** — slide (slide into a haystack to hide from the farmer)
- **Arrow Right / D** — sprint, **Arrow Left / A** — slow down
- **P** — pause, **R** — restart the run, **Esc** — title screen
- **M** — mute the synthesized sounds
- **Enter** or **click** — start from the title screen, run again after an ending

## The run

- **The farmer's gap** is the run's real health bar: it opens while you
  run clean and closes on every stumble. Corn buys a little room, hiding
  in a haystack buys a lot — but the farmer searches the yard while you
  hide, and the world keeps moving.
- **Three lives** (hearts). A hit costs one life and a stumble.
- **Three stages**: the farmyard (fences, hay bales, barrels), the barn
  (crates, more knives), the kitchen (the oven, the tallest obstacle in
  the game, and knives falling twice as often). Each stage crossing pays
  a 250-point bonus.
- **Corn** is worth 25 points (golden corn 100). Distance is worth 1
  point a metre. Reaching the woods pays 500 plus 100 per life left.

## How the screenshot requirements are met

- **Title screen** — screenshot `4-start.jpg`: the title, the story, the
  controls, and the turkey waiting at the farm gate.
- **A run in play with a HUD of score, distance and lives** —
  screenshot `1-play.jpg` (cover): the turkey mid-jump over a fence in
  the farmyard, corn ahead, a haystack, a knife warning, the farmer
  chasing behind, and the HUD showing score, distance, best score, the
  stage, three hearts and the farmer-gap bar.
- **The oven and the carving knife** — screenshot `2-kitchen.jpg`: the
  kitchen stage, the oven with its fire glowing, a knife dropping, two
  lives left and the farmer close behind.
- **An end screen for caught or escaped with a restart** — screenshot
  `3-caught.jpg`: the CAUGHT! screen with the final score, the distance
  run, how far the woods were, and the restart prompt. The escaped
  ending is staged the same way (`?shot=escaped`).

## Sound

Every sound is synthesized with WebAudio — a gobble when the turkey
jumps, a pluck for corn, a thud for a stumble, a rustle for hiding, a
descending wail when caught and a fanfare on escape. No audio files.

## Structure

- `game/index.html` — the page; loads the game as ES modules.
- `game/src/config.js` — tuning, palette, stages, obstacle shapes.
- `game/src/rng.js` — seeded random numbers.
- `game/src/audio.js` — WebAudio sound effects, no audio files.
- `game/src/input.js` — keyboard and mouse.
- `game/src/turkey.js` — the turkey: jump, slide, hide, stumble.
- `game/src/farmer.js` — the farmer: chase, search, catch.
- `game/src/world.js` — scrolling, spawning, knives, corn, collisions, stages.
- `game/src/render.js` — farmyard, barn and kitchen, turkey, farmer, oven, HUD, screens.
- `game/src/game.js` — screens, score, lives, the farmer's gap, events.
- `game/src/shots.js` — screenshot staging via `?shot=`.
- `game/src/main.js` — boot, main loop, headless test hook (`window.__turkey`).
- `main.ts` — the hand-in program; copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged.
- `serve.ts` — a tiny static server for local playtesting.

## Vendored code

`vendor/makefun-game.ts` is the make.fun kit's dossier library, copied
unchanged; it is not the game's source. The game uses no other library:
no engine, no framework, no assets, no fonts, no network.

## Playing it

```
node serve.ts        # serves game/ at http://localhost:8080
```

Open the page in desktop Chrome and run. Screenshot scenes are staged
with `?shot=start`, `?shot=play`, `?shot=kitchen`, `?shot=caught` or
`?shot=escaped` (each takes an optional `&seed=`).
