# v4.0 verification ledger

## Rules and simulation

- `node --test tests/engine.test.mjs`: 177 passing tests, no failures.
- Each act boss gates overkill at half health, changes intents, gains strength and block, and spawns two independent pylons. Tests cover save/resume after the transition, lethal Burn and end-turn alignment at the threshold, and the collapse of surviving pylons.
- Socket cycling, exact material and forge UIDs, refreshing stale choices, temporary Mnemonic echoes and the Sextant trade/recovery are covered.
- All three fusion recipes check payment, both material identities, a new unique card, deck cycling, actual play, token placement, Syzygy, and save/load. Invalid phase, same orbit, bad UID, repeated materials, fused ingredients, minimum deck size and insufficient gold are rejected.
- Aim forecasts are checked against actual plays across all 144 regular variants plus the three fusions. Multi-hit, block, Frail, overkill, targeting, triggered chains and unchanged state are covered. MVP, peak burst and best boss are checked independently of the display.
- Both variants of all 72 cards execute and preserve unique card IDs across draw, hand, discard and exhaust.
- Two- and three-ring alignment, forward/reverse shifts, full sockets, a blocked shift, occupied meridian swapping, and single-use token discharge are checked.
- Aligned and unaligned previews for all 144 card variants are compared with actual hits, block, Burn and draws. The end-turn simulation checks Jam, Frail, Ward, lethal Burn, healing and enemies killed before their intents, without changing the original state.
- Each dial spends exactly one energy and rotates the requested rings. Combat chart previews cannot advance a room. Reward etching checks the displayed card UID, the fallback when no Strike is left, and rejection of stale UIDs without payment.
- All 18 ordinary enemies and 3 bosses execute deterministic cycles covering attack, multi-hit, defense/buff, Hex and Jam.
- All 28 relics, 16 forge upgrades, 12 two-choice events, draft transactions and merchant transactions are exercised.
- Map generation is seeded; every branch advances one floor and reaches the act boss. Victory, defeat, act transitions and storage round trips are checked.
- Five clean-start legal-action simulations (seeds 73, 19, 20261212, 831, 908) reached Act III victory at floor 45, each triggering and clearing all three Phase II encounters. The bot uses ordinary cards, targets, routes, purchases and event choices; it does not grant itself HP, Focus, energy or damage.

## Headless browser regression

Chromium 141, 1280x800 and 768x642: 17 checks cover pointer and keyboard aim, retargeting, fusion in both hubs, opening, Space embark, keys 1-5, all four Q/W/A/S dials and matching buttons, token creation, enemy intent resolution, three consecutive E forecasts, pile inspection, D deck toggle, M and Road Ahead, Escape, overlay isolation, save/resume across reloads, Syzygy, victory draft, relic acquisition, map routes and act preview, chosen-card forge, permanent forge, merchant card/relic/heal/removal, summary, restart and defeat.

The browser compares the displayed Strike offer with the only UID changed by the 35-gold transaction. Layout probes cycle through card variants in five- to twelve-card hands and the three-card draft, paired enemy statuses, and large ledger grids up to 60 cards and 28 relics.

The isolated final-boss regression deliberately uses a high-HP/high-Focus fixture to test the terminal transition; it is not the clean-start balance simulation. Browser instrumentation reports **zero console errors, zero external requests and zero failed requests**. Requests outside the local static origin are actively blocked during QA.

A separate browser expedition passed from the ordinary opening: seed 20261212, 45 rooms, three phase transitions, three boss kills, 41 Syzygies, final HP 104 and Grade S with score 3,720. It used the available fusion offer, played a fused card seven times and traversed combat, rewards, map, forge, event and merchant screens without granting itself any statistics. Solar Eclipse+ earned MVP with 129 direct damage. Peak Syzygy totaled 165 and Act III boss damage taken was zero. Console errors and external requests were both zero.

## Screenshots and judge view

Four actual 1280x800 JPEG browser captures are named in `shots.json`, each smaller than 256 KiB. Repeat captures are byte-identical. Bounds and pairwise intersection checks on the principal panels, cards and impact numbers found no conflicts. The four archive states are explicitly documented in README; no screenshot-specific HTML or image-painted controls are used. Both the first skirmish and the Solar Corona finale sample the live strike animation at 260 ms and resume motion on interaction. The map and forge show Act II floors 8 and 9. Source and rendered pages were checked for native form fields.

The local verifier executes the actual bundled `server/judging/dossier-view.ts` functions in memory, rather than approximating its allocation. It checks all 11 source sections are whole in the canonical dossier, source bytes are below 146,000, all 11 headings and at least 11 declaration lines survive the 1,248 JSON-byte budget, and two independent `main.ts` output trees produce the same dossier digest.

The official judge layout is 768x642: a 768x480 cover, a 4-pixel gap, and three 253x158 images. A 1536x1284 contact sheet uses the same composition for human audit. The 137,772 non-vendor source bytes are present in full. The separate v1 outline uses 1,230 of 1,248 JSON bytes for 11 headings and 11 declarations; its cut marker refers to the condensed view, not to the canonical source sections.

## Packaging and official pre-submit check

Build output, QA reports, contact sheets and transcript archives are kept outside the submitted source tree. The transcript archive explicitly includes parent session `01a265f7-e275-7f60-af32-55be37d4d51c` and fork session `01a265fa-6692-7903-a8a9-8db6b1502374`.

This kit exposes the official pre-submit gate as `makefun check`, not a `gate` command. The server-only public-repository, ownership, creation-time, pushed-commit and duplicate-entry checks cannot be completed by offline QA. The v4.0 handoff is local only; no push or competition submission is performed.
