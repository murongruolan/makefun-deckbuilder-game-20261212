# ASTROLABE GAMBIT — 3D Rotating Brass Astrolabe Deckbuilder: 72 Cards, 3 Orbit Rings, 28 Relics, 18 Enemies, 3-Act Star-Chart Map, 16 Forge Upgrades & Syzygy Combos

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/murongruolan/makefun-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/murongruolan/makefun-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)

An original offline expedition on a rotating, three-dimensional brass astrolabe.
Play a card to place a token on its orbit; turn the rings to align two or three tokens on the golden meridian and unleash a **planetary Syzygy**.

## Play

Run `node serve.ts`, then open `http://127.0.0.1:8080` in a desktop browser. No install, CDN, account, network service, downloaded art, or external font is needed. The vendored rendering library is local; every construct, token, engraving, card sigil and sound is procedural.

- **Space:** embark or begin another expedition.
- **Click / 1–9:** play a card. Click an enemy to choose its target. Hover or keyboard-focus a hand card to aim it without spending energy.
- **Q / W / A / S:** spend one energy to tick Zenith, Eclipse, Tide or all three clockwise. The four brass dial buttons do the same thing.
- **E:** end turn. Discard your hand, rotate all rings for free, resolve Syzygy, resolve telegraphed intents, then draw. The **TAKE** panel forecasts actual HP damage before healing, not the sum of the attack labels.
- **Sockets 1–6:** choose the insertion bearing. Socket 6 reaches the meridian on the next clockwise tick.
- **M** or **Road Ahead:** inspect the branching star chart during combat. The mini-chart shows up to three reachable layers. The full chart shows the run ledger and next-room risk and rewards. You choose the next room only after leaving the current one.
- **D:** toggle your deck. **?** opens all 72 cards. **Escape** closes an overlay.
- Deck, draw, discard and relic badges open inspectable collections. Sound can be toggled.
- Your expedition saves after actions and can be resumed at the opening screen. Storage failure does not prevent play.

## The three orbits

The hand shows effective values **before** you play. A gold ring label means the orbit already has a gem on the meridian; the gold number includes its active modifier. Damage on the card is per hit against the selected target, before block. Hover or focus a card to see the whole play in the bottom help line, including block, multi-hits and immediate Syzygies. **LETHAL** means a kill now, not a possible Burn tick next turn or a boss phase change. A blue dome appears around the astronomer while block or Ward remains.

| Orbit | Immediate card effect | Extra while on the meridian |
| --- | --- | --- |
| ZENITH | Double base damage, plus Solar Burn | Double the strike again (Solar Flare: 14 to 28) |
| ECLIPSE | Damage and negative statuses chain to every living enemy | +2 damage per hit |
| TIDE | +2 block; first Tide each turn draws one extra card | +4 more block |

A fresh pair deals 16 base damage to all (10 × 1.5 + 1 link) and grants 8 Ward / 1 draw. A fresh triple deals 28 base damage to all (10 × 2.5 + 3 links) and grants 18 Ward / 2 draw. The starting **Brass Sextant** adds 6 damage: **34 ALL** from a triple. A spent gem still powers its orbit while on gold, but cannot set off a second chain. Shift cards can rotate forward or backward; Jam consumes a shift. The formula rail says **READY** only when ending the turn will trigger a chain.

Try this on a fresh board: leave the socket at 6 and play one card of each ring without shifting. Check the rail and damage forecast, then press **E**. The tokens rotate into the meridian, strike before enemy attacks, and contribute Ward to that same turn's defense.

**Burn** ticks before enemy intent and decays by one. **Ward** persists and absorbs damage after block. **Frail** increases incoming damage by 25%. **Focus** raises card damage. **Flux** adds two damage per stack to the next Syzygy and is consumed. Enemy attacks and multi-hits are telegraphed; defense intents add strength, Hex adds Burn/Frail, and Ring Jam interrupts rotation.

## Expedition

Three seeded, branching 15-floor acts lead to **Chrono Seraph (160 HP)**, **Eclipse Leviathan (280 HP)** and **Zenith Archon (340 HP)**. Only connected next rooms can be entered. Combat/elite victories award gold, one of three cards, and a relic. Star Forges offer 16 one-time run upgrades, including chosen-card forging; Observatory Merchants sell cards, relics, healing and removal. Twelve authored two-choice events reshape the run. Defeat and final victory have distinct ledgers and restart flows.

At half health each boss interrupts the attack, gains block and strength, and summons two **Corona Pylons**. Even a multi-hit or Burn cannot skip Phase II. A shift at end of turn can break the first phase before the enemy acts; the new wave telegraphs before attacking. Take down the pylons to reduce incoming damage or defeat the boss to collapse both at once.

From floor five onward, elite rooms field three constructs. **+Forge Preview** compares the printed base and forged stats without spending gold. Drafting grants the named version, not a free upgrade. Click the anvil tile to cycle the **Star Etch** target, initially an unmodified Strike when available. The final ledger groups your cards by archetype, marks forged cards with a plus, and shows relics and defeated bosses.

**Brass Mnemonic** copies five opening cards into discard as temporary Echoes. They are playable for that battle only and never inflate the permanent deck count. **A Second Shadow** lets you trade your starting Sextant for four maximum HP; you can claim it back from a later altar.

Content is authored as 72 individual effect vectors across four 18-card archetypes, each with a stronger `+` version; 18 ordinary constructs plus 3 bosses; 28 individually functional relics; and 16 forge upgrades. No copyrighted game setting, character or borrowed commercial game identity is used.

## Constellation Fusion

At a victory reward or Star Forge, click either socket to cycle owned materials. The second socket only offers cards on a different ring. **Fuse** spends 40 gold and permanently trades those exact cards for a two-energy constellation. You must keep at least five cards. These three finished cards are outside the draft pool and cannot be etched or fused again.

| Rings | Result | Printed effects before relics and orbit bonuses |
| --- | --- | --- |
| Zenith + Eclipse | Solar Eclipse+ | 24 damage to all, 3 Burn |
| Zenith + Tide | Dawn Tide+ | 20 Zenith damage including the basic double, 14 block, draw 1 |
| Eclipse + Tide | Lunar Veil+ | 14 damage to all, 12 block |

The finished card applies its primary orbit's usual modifiers, then puts **both** tokens directly on gold. This triggers a pair or, with a third fresh gem waiting, a triple. The star chart counts each card once by its primary orbit.

**Run highlights:** MVP is the largest sum of direct hits from one card, excluding Syzygy and delayed Burn. Peak Syzygy sums hits on living enemies from a single alignment. Both use the combat impact numbers, before block and including overkill. Best Play compares actual HP damage taken against defeated bosses before healing, preferring the later boss on a tie.

## Source responsibilities

Exactly eleven non-vendor files live under `game/`: HTML, nine domain ES modules and one stylesheet. `src/main.js` imports cards, combat, enemies, map, relics, world, audio and UI in that order. Rules are DOM-independent and tested separately from rendering. The complete source fits the dossier cap; first declarations are short, exported domain entrypoints.

## Verification and screenshot archives

`node --test tests/engine.test.mjs` covers content, both variants of every card, live power and damage previews, pile conservation, manual rotation/alignment, all intents, relics, upgrade target identity, events, map topology, victory/defeat and storage.

`shots.json` lists four deterministic browser-rendered archive checkpoints. Use `?shot=combat&seed=20261212` or replace `combat` with `map`, `draft` or `finale`. The fourth opens the Solar Corona fight; `summary`, `forge` and `shop` are additional QA checkpoints. These are independently authored, playable review states, **not a recorded run**. They share the production engine, models, cards, actions and UI without touching your save. Normal play starts from a clean 15-card expedition.

`node main.ts` packages the existing static files and canonical dossier into `MAKEFUN_OUTPUT_DIR` (or `/output`). No game code is generated by the entrypoint.

## License

Original game code and procedural artwork: MIT. The local rendering dependency retains its own MIT notice in `game/vendor/three.module.min.js`.
