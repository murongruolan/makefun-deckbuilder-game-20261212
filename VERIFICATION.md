# v1.0 verification ledger

## Rules and simulation

- `node --test tests/engine.test.mjs`: 156 passing tests, no failures.
- Both variants of all 72 cards execute and preserve unique card IDs across draw, hand, discard and exhaust.
- Two- and three-ring alignment, forward/reverse shifts, full sockets, a blocked shift, occupied meridian swapping, and single-use token discharge are checked.
- All 18 ordinary enemies and 3 bosses execute deterministic cycles covering attack, multi-hit, defense/buff, Hex and Jam.
- All 28 relics, 16 forge upgrades, 12 two-choice events, draft transactions and merchant transactions are exercised.
- Map generation is seeded; every branch advances one floor and reaches the act boss. Victory, defeat, act transitions and storage round trips are checked.
- Five clean-start legal-action simulations (seeds 73, 19, 20261212, 831, 908) reached Act III victory at floor 45. The bot uses ordinary cards, targets, routes, purchases and event choices; it does not grant itself HP, Focus, energy or damage.

## Headless browser regression

Chromium 141, 1280x800 and 768x642: opening, Space embark, number-key card play, token creation, enemy intent resolution, end turn, pile inspection, save/resume, Syzygy, victory draft, relic acquisition, map routes and act preview, chosen-card forge, permanent forge, merchant card/relic/heal/removal, summary, restart and defeat all pass.

The isolated final-boss regression deliberately uses a high-HP/high-Focus fixture to test the terminal transition; it is not the clean-start balance simulation. Browser instrumentation reports **zero console errors, zero external requests and zero failed requests**. Requests outside the local static origin are actively blocked during QA.

A separate full browser expedition also passed from the ordinary opening: seed 20261212, 612 dispatched legal actions, 45 rooms, all three bosses, 32 Syzygies, final HP 100 and score 3,600. It traversed combat, rewards, map, forge, event and merchant screens without granting itself any statistics. Console errors and external requests were both zero.

## Screenshots and judge view

Four actual 1280x800 JPEG browser captures are named in `shots.json`, each smaller than 256 KiB. The four archive states are explicitly documented in README; no screenshot-specific HTML or image-painted controls are used.

The local verifier executes the actual bundled `server/judging/dossier-view.ts` functions in memory, rather than approximating its allocation. It checks all 11 source sections are whole in the canonical dossier, source bytes are below 146,000, all 11 headings and at least 11 declaration lines survive the 1,248 JSON-byte budget, and two independent `main.ts` output trees produce the same dossier digest.

The official judge layout is 768x642: a 768x480 cover, a 4-pixel gap, and three 253x158 images. A separate 2x2 contact sheet is provided for human audit.

## Packaging and official pre-submit check

Build output, QA reports, contact sheets and transcript archives are kept outside the submitted source tree. The transcript archive explicitly includes parent session `01a265f7-e275-7f60-af32-55be37d4d51c` and fork session `01a265fa-6692-7903-a8a9-8db6b1502374`.

This kit exposes the official pre-submit gate as `makefun check`, not a `gate` command. The server-only public-repository, ownership, creation-time, pushed-commit and duplicate-entry checks cannot be completed by offline QA. No push or submission is performed in v1.0; the entrant audits the screenshots and browser first.
