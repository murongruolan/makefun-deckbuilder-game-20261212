# ASTROLABE GAMBIT — 3D Rotating Brass Astrolabe Deckbuilder: 72 Cards, 3 Orbit Rings, 28 Relics, 18 Enemies, 3-Act Star-Chart Map, 16 Forge Upgrades & Syzygy Combos

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/murongruolan/makefun-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/murongruolan/makefun-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)

An original offline expedition on a rotating, three-dimensional brass astrolabe.
Play a card to place a token on its orbit; turn the rings to align two or three tokens on the golden meridian and unleash a **planetary Syzygy**.

## Play

Run `node serve.ts`, then open `http://127.0.0.1:8080` in a desktop browser. No install, CDN, account, network service, downloaded art, or external font is needed. The vendored rendering library is local; every construct, token, engraving, card sigil and sound is procedural.

- **Space:** embark or begin another expedition.
- **Click / 1–9:** play a card. Click an enemy to choose its target.
- **E:** end turn. Discard your hand, rotate, resolve Syzygy, resolve telegraphed intents, then draw.
- **Sockets 1–6:** choose the insertion bearing. Socket 6 reaches the meridian on the next clockwise tick.
- **M:** inspect the branching star chart during combat. **?** opens all 72 cards. **Escape** closes an overlay.
- Deck, draw, discard and relic badges open inspectable collections. Sound can be toggled.
- Your expedition saves after actions and can be resumed at the opening screen. Storage failure does not prevent play.

## The three orbits

| Orbit | Immediate card effect | Spatial strategy |
| --- | --- | --- |
| ZENITH | Double printed base damage, plus Solar Burn | Queue a strike on the inner orbit |
| ECLIPSE | Damage and negative statuses chain to every living enemy | Stack a second orbit for a two-ring chain |
| TIDE | +2 block; first Tide each turn draws one extra card | Complete a three-ring alignment while defending |

A pair deals 16 base damage to all and grants 8 Ward / 1 draw. A triple deals 28 base damage to all and grants 18 Ward / 2 draw. The starting **Brass Sextant** adds 6 damage: **34 ALL** from a triple. Aligned tokens discharge once and remain as spent visual markers until replaced. Shift cards can rotate forward or backward; Jam consumes a shift. The meridian is a fixed world-space line, not a cosmetic animation.

**Burn** ticks before enemy intent and decays by one. **Ward** persists and absorbs damage after block. **Frail** increases incoming damage by 25%. **Focus** raises card damage. **Flux** adds two damage per stack to the next Syzygy and is consumed. Enemy attacks and multi-hits are telegraphed; defense intents add strength, Hex adds Burn/Frail, and Ring Jam interrupts rotation.

## Expedition

Three seeded, branching 15-floor acts lead to **Chrono Seraph (160 HP)**, **Eclipse Leviathan (220 HP)** and **Zenith Archon (300 HP)**. Only connected next rooms can be entered. Combat/elite victories award gold, one of three cards, and a relic. Star Forges offer 16 one-time run upgrades, including chosen-card forging; Observatory Merchants sell cards, relics, healing and removal. Twelve authored two-choice events reshape the run. Defeat and final victory have distinct ledgers and restart flows.

Content is authored as 72 individual effect vectors across four 18-card archetypes, each with a stronger `+` version; 18 ordinary constructs plus 3 bosses; 28 individually functional relics; and 16 forge upgrades. No copyrighted game setting, character or borrowed commercial game identity is used.

## Source responsibilities

Exactly eleven non-vendor files live under `game/`: HTML, nine domain ES modules and one stylesheet. `src/main.js` imports cards, combat, enemies, map, relics, world, audio and UI in that order. Rules are DOM-independent and tested separately from rendering. The complete source fits the dossier cap; first declarations are short, exported domain entrypoints.

## Verification and screenshot archives

`node --test tests/engine.test.mjs` covers content, both variants of every card, pile conservation, rotation/alignment, all intents, relics, upgrades, events, map topology, victory/defeat and storage.

`shots.json` lists four deterministic browser-rendered archive checkpoints. `?shot=combat|map|draft|summary&seed=20261212` loads a playable checkpoint without replacing your save; `forge` and `shop` are additional QA checkpoints. These are explicit authored review fixtures, **not evidence of a human-earned run**. They share the production engine, models, cards, actions and UI. The summary fixture's 2,840 score is calculated by the ordinary scoring formula, not drawn into a screenshot. Normal play starts from a clean 15-card expedition, without fixture rewards.

`node main.ts` packages the existing static files and canonical dossier into `MAKEFUN_OUTPUT_DIR` (or `/output`). No game code is generated by the entrypoint.

## License

Original game code and procedural artwork: MIT. The local rendering dependency retains its own MIT notice in `game/vendor/three.module.min.js`.
