# ASTROLABE GAMBIT — 3D Syzygy Deckbuilder: 3 Stargazers, 120 Cards (+120 Upgrades), 30 Foes, 6 Two-Phase Bosses, 50 Relics, 20 Events, 3 Acts × 15 Floors, Constellation Fusion

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/murongruolan/makefun-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/murongruolan/makefun-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)

Play a card to place a token on a rotating 3D brass astrolabe. Turn the rings to align two or three tokens on the golden meridian and unleash a **planetary Syzygy** before the enemy strikes.

Choose from **3 Stargazers** and build from **120 Cards (+120 Upgrades)**. The seeded star chart spans **3 Acts × 15 Floors** with **30 Foes**, **6 Two-Phase Bosses**, **50 Relics** and **20 Events**. **Constellation Fusion** trades cards from different rings for a single play that lights both orbits.

## Play

Run `node serve.ts`, then open `http://127.0.0.1:8080` in a desktop browser. No install, CDN, account, network service, downloaded art, or external font is needed. The vendored rendering library is local; every construct, token, engraving, card sigil and sound is procedural.

- **1 / 2 / 3** or click a portrait to choose a Stargazer. **Space** or **Embark Expedition** launches the selected build. **Resume Expedition** restores the saved run. Space on a finished ledger returns to selection.
- **Click / 1–9:** play a card. Click an enemy to choose its target. Hover or keyboard-focus a hand card to aim it without spending energy.
- **Q / W / A / S:** spend one energy to tick Zenith, Eclipse, Tide or all three clockwise. The four brass dial buttons do the same thing.
- **E:** end turn. Discard your hand, rotate all rings for free, resolve Syzygy, resolve telegraphed intents, then draw. The **TAKE** panel forecasts actual HP damage before healing, not the sum of the attack labels.
- **Sockets 1–6:** choose the insertion bearing. Socket 6 reaches the meridian on the next clockwise tick.
- **M** or **Road Ahead:** inspect the branching star chart during combat. The mini-chart shows up to three reachable layers. The full chart shows the run ledger and next-room risk and rewards. You choose the next room only after leaving the current one.
- **D:** toggle your deck. **?** opens all 120 cards. **Escape** closes an overlay.
- Deck, draw, discard and relic badges open inspectable collections. Sound can be toggled.
- Your expedition saves after actions and can be resumed at the opening screen. Storage failure does not prevent play.

## Choose your Stargazer

Everyone starts with 15 cards and one relic. Starting HP, deck and relic are the only differences. You can inspect the selected deck with **D** before embarking.

| Stargazer | Max HP | Zenith / Eclipse / Tide | Starting relic | Signature cards |
| --- | ---: | --- | --- | --- |
| Aurelia, Solar Chronomancer | 72 | 7 / 3 / 5 | Sun Heart: +2 Solar damage | Solar Flare, Cinder Script |
| Cassian, Umbral Astrolaber | 66 | 3 / 8 / 4 | Moon Thread: +2 Eclipse damage | Moonfracture, Eclipse Prism |
| Nerissa, Tidal Navigator | 78 | 4 / 3 / 8 | Tidal Pearl: +3 Tide block | Tidal Aegis, Riptide Fang |

## The three orbits

The hand shows effective values **before** you play. A gold ring label means the orbit already has a gem on the meridian; the gold number includes its active modifier. Damage on the card is per hit against the selected target, before block. Hover or focus a card to see the whole play in the bottom help line, including block, multi-hits and immediate Syzygies. **LETHAL** means a kill now, not a possible Burn tick next turn or a boss phase change. A blue dome appears around the astronomer while block or Ward remains.

| Orbit | Immediate card effect | Extra while on the meridian |
| --- | --- | --- |
| ZENITH | Double base damage, plus Solar Burn | Double the strike again (Solar Flare: 14 to 28 before relics) |
| ECLIPSE | Damage and negative statuses chain to every living enemy | +2 damage per hit |
| TIDE | +2 block; first Tide each turn draws one extra card | +4 more block |

A fresh pair deals 16 base damage to all (10 × 1.5 + 1 link) and grants 8 Ward / 1 draw. A fresh triple deals 28 base damage to all (10 × 2.5 + 3 links) and grants 18 Ward / 2 draw. Claim the **Brass Sextant** to add 6 damage: **34 ALL** from a triple. A spent gem still powers its orbit while on gold, but cannot set off a second chain. Shift cards can rotate forward or backward; Jam consumes a shift. The formula rail says **READY** only when ending the turn will trigger a chain.

Try this on a fresh board: leave the socket at 6 and play one card of each ring without shifting. Check the rail and damage forecast, then press **E**. The tokens rotate into the meridian, strike before enemy attacks, and contribute Ward to that same turn's defense.

**Burn** ticks before enemy intent and decays by one. **Ward** persists and absorbs damage after block. **Frail** increases incoming damage by 25%. **Focus** raises card damage. **Flux** adds two damage per stack to the next Syzygy and is consumed. Enemy attacks and multi-hits are telegraphed; defense intents add strength, Hex adds Burn/Frail, and Ring Jam interrupts rotation.

## Expedition

The seed fixes one of two bosses for each act. Open the chart to scout all three before you commit to a route. Try `?seed=20261212` for Chrono Seraph, Eclipse Leviathan and Zenith Archon, or `?seed=73` for Gilt Regent, Nadir Weaver and Astral Viceroy.

Only connected rooms can be entered. Each act has seven regular foes and three dedicated elites. Combat victories offer gold, a choice of three cards and a relic while supplies last. Star Forges offer 16 one-time run upgrades, separate from the 120 individual card improvements. Observatory Merchants sell cards, relics, healing and removal. Each of the 20 events offers two choices.

At half health each boss interrupts the attack, gains block and strength, and summons two **Corona Pylons**. Even a multi-hit or Burn cannot skip Phase II. A shift at end of turn can break the first phase before the enemy acts; the new wave telegraphs before attacking. Take down the pylons to reduce incoming damage or defeat the boss to collapse both at once.

From floor five onward, elite rooms field three constructs. **+Forge Preview** compares the printed base and forged stats without spending gold. Drafting grants the named version, not a free upgrade. Click the anvil tile to cycle the **Star Etch** target, initially an unmodified Strike when available. The final ledger groups your cards by archetype, marks forged cards with a plus, and shows relics and defeated bosses.

**Brass Mnemonic** copies five opening cards into discard as temporary Echoes. They are playable for that battle only and never inflate the permanent deck count. **A Second Shadow** lets you trade a Brass Sextant for four maximum HP; you can claim it back from a later altar.

Each orbit has 40 base cards, each with a stronger `+` form. The Eclipse orbit includes the shift-focused Astrolabe cards. The three crafted constellations below are counted separately.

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

`shots.json` lists four browser-rendered checkpoints: `?shot=combat&seed=20261212`, `?shot=select&seed=20261212`, `?shot=map&seed=1041` and `?shot=finale&seed=20261212`. The chart previews Astral Viceroy; the finale shows Zenith Archon. These are independent playable states, **not a recorded run**. They share the production engine, models, cards, actions and UI without touching your save. Additional QA checkpoints: `draft`, `summary`, `forge` and `shop`.

`node main.ts` packages the existing static files and canonical dossier into `MAKEFUN_OUTPUT_DIR` (or `/output`). No game code is generated by the entrypoint.

## License

Original game code and procedural artwork: MIT. The local rendering dependency retains its own MIT notice in `game/vendor/three.module.min.js`.
