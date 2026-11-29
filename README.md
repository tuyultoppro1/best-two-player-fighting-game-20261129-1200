# Ember & Frost — Duel of the Twin Peaks

An original two-player fighting game, built for the make.fun bounty
"Make the best two-player fighting game" (best-two-player-fighting-game-20261129-1200).

Two warriors duel on the Twin Peaks at sunset: **IGNIS**, blade of the Ember Peak,
against **GLACIA**, spear of the Frost Peak. Best of three rounds, 60 seconds a round.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server).
No network needed — everything is local.

| Player 1 | Player 2 |
| --- | --- |
| A / D — move | ← / → — move |
| W — jump | ↑ — jump |
| S — block | ↓ — block |
| F — punch (fast, short range) | K — punch |
| G — kick (slow, long range, heavy) | L — kick |
| H — special: Ember Bolt (needs 50 meter) | ; — special: Glacier Shard |

- Meter builds as you attack and take hits. Specials fire a projectile across the arena.
- Blocking cuts damage to 1. First to win 2 rounds takes the duel.
- M mute, P pause, R rematch after a match, C toggles a CPU opponent for player two.
- `?cpu=1` starts with the CPU on; `?shot=title|fight|special|ko` stages a frozen
  scene (used only for the maker's screenshots).

## Files

- `game/index.html` — the page; `game/src/` — one file per job: `config.js`
  (numbers and fighter identities), `input.js` (keyboard), `fighter.js`
  (physics, attacks and drawing), `projectile.js` (specials), `arena.js`
  (the stage), `effects.js` (sparks, damage numbers, shake), `hud.js`
  (health bars and screens), `ai.js` (CPU opponent), `shots.js`
  (screenshot staging), `audio.js` (synthesized WebAudio sound), `main.js`
  (game loop and match state machine).
- `main.ts` — hands the entry in (copies `game/` + `screenshots/` to `/output`,
  writes `dossier.json`).
- `screenshots/` — four real renders of the game's own code.

All art and sound are drawn and synthesized in code. No borrowed characters,
names, images or audio.

## License

MIT — see `LICENSE`.
