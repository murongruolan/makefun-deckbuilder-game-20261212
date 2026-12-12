# ASTROLABE GAMBIT v5.1 — Stargazer combat avatars

3 Stargazers, 120 Cards (+120 Upgrades), 30 Foes, 6 Two-Phase Bosses, 50 Relics, 20 Events, 3 Acts × 15 Floors, Constellation Fusion

## Engine and playable scope

Run `node --test tests/engine.test.mjs` from the repository root. **286 passed, 0 failed, 0 skipped.** The suite checks the title and selection banner against the playable pools, compares the screenshot manifest with the files on disk and enforces the non-vendor source budget.

- Aurelia, Cassian and Nerissa start at 72, 66 and 78 HP respectively. Each 15-card deck has a different dominant ring and one matching relic. The selected ID, HP, relic, deck, shuffled piles, map and turn state survive save/load.
- Zenith, Eclipse and Tide each have 40 base cards. Every upgrade changes an effect or cost. Both versions of every card execute in combat. All three fusion products are separate from this count. Tests cover the 40-gold transaction, exact input UIDs, ineligible pairs, card conservation, dual token placement and Syzygy on play.
- The 30 foes include 21 regular opponents and 9 elites. The map selects one of two bosses per act. Tests exercise all six transitions at half health, including block, strength, crest, paired pylons and boss defeat. Burn, overkill and a turn-ending Syzygy cannot bypass Phase II.
- All 50 relics, 16 one-time Star Forge offers and both choices of all 20 events are exercised. Card upgrades and forge offers are counted separately. The suite checks card and relic availability, chosen etch identity and merchant purchases.
- Rotation, sockets, spent tokens, Ward, Jam, Frail, Focus, Flux, targeting, turn forecasts, deck cycling, damage records, victory and defeat are covered.

## Full expeditions

Six clean starts in the test suite use a deterministic card-ranking player. Each run checks that the three observed Phase II identities match the three map crowns. An independent two-play lookahead simulation also completed all six starts using only legal actions, without granting resources or skipping rooms.

| Stargazer | Seed 73 | Seed 20261212 |
| --- | --- | --- |
| Aurelia | 45/45, 3 crowns | 45/45, 3 crowns |
| Cassian | 45/45, 3 crowns | 45/45, 3 crowns |
| Nerissa | 45/45, 3 crowns | 45/45, 3 crowns |

Seed 73 selects Gilt Regent, Nadir Weaver and Astral Viceroy. Seed 20261212 selects Chrono Seraph, Eclipse Leviathan and Zenith Archon.

## Chromium regression

Chromium 141 passed 18 browser checks. Controls include mouse and keyboard selection, Space, reload and resume, card aim, keys 1–5, Q/W/A/S, E, M, D and Escape. The checks cover both fusion hubs, live turn previews, draft, forge, merchant, branch navigation, boss victory, defeat and restart. An isolated high-HP/high-Focus boss fixture checks the end screen separately from normal play.

Bounds were checked at 1280×800 and 768×642. Layout probes exercised the card pool in hands of 5 through 12 and three-card drafts, all event panels, 50 owned relics and a final deck of 65 cards. The header shows at most eight medals plus the full count. The map and summary grids show all 50. No native select, input or textarea fields were found.

A separate ordinary browser start with Aurelia, seed 20261212, cleared 45 rooms and three Phase II bosses. It played a fusion six times, triggered 29 Syzygies and scored 3,460 (Grade S), ending at 72 HP. Gnomon Edge dealt 112 direct damage and the largest Syzygy totaled 156. Both browser runs recorded zero console errors, page errors, external requests and failed requests.

## Captures and packaging

Each 1280×800 JPEG came from the playable checkpoint in `shots.json`. Repeated Chromium captures matched byte for byte. Bounds and intersection checks found zero conflicts among the principal HUD panels, cards, impact labels and selection controls. The skirmish and finale sample a Syzygy at 260 ms. The selection screen and Act III chart are independent states, not intervening frames of one run.

| File | Bytes | Scene |
| --- | ---: | --- |
| 1-combat-astrolabe.jpg | 235177 | Aurelia, Act I, floor 5 |
| 2-select-stargazer.jpg | 232635 | Choose your Stargazer |
| 3-star-chart-map.jpg | 228528 | Act III, floor 9, Astral Viceroy preview |
| 4-boss-archon-finale.jpg | 236000 | Nerissa vs. Zenith Archon, Solar Corona |

Only the two combat captures changed in v5.1. The finale uses Nerissa's 78 base HP plus 8 from Ferryman Token. The select and map files are byte-identical to v5.0.

Two independent `node main.ts` builds produced the same canonical dossier. All 11 non-vendor sources are present in full (144,939 bytes). The local verifier ran the kit's bundled `dossier-view/v1` functions: 11 headings, 0 omitted, 11 declarations, 1,229 of 1,248 JSON bytes. Its cut marker refers to the condensed outline, not the source payload. The judge sheet is 768×642; the audit sheet is 1536×1284.

The build, local reports, sheets and session archive are kept outside the submission tree after verification. Offline checks are distinct from server-only submission checks. No push or submission is part of this handoff.
