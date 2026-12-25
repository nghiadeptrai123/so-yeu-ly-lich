# Sơ Yếu Lý Lịch

BitLife-style life simulator set in Vietnam. Browser game, phone first, plain HTML/CSS/JS, no framework, no bundler.
**Read HANDOFF.md before writing code.** It has the spec, the pending corrections and the acceptance checks.

## Commands
- `python3 scripts/build_data.py` rebuilds `game/data/*.json` from `research/*.json`
- `node --test` runs the tests
- `python3 -m http.server -d game 8000` serves the game (data is loaded with fetch, so file:// will not work)

On Windows use `python` in place of `python3`.

## Rules
- Every string shown to the player is a pair `[vi, en]`. Build them with `SY.X(vi, en, params)`. Vietnamese is the default language.
- Engine files are pure logic with no DOM, and run in both Node and the browser. They attach to `globalThis.SY`.
- Game state `S` is plain JSON (it is the save file). No functions or class instances in it.
- All randomness goes through the seeded helpers (`SY.rnd`, `ri`, `rn`, `chance`, `pick`, `wpick`). Never `Math.random()` inside a running life.
- Never draw random numbers in an event's title, text or choices functions: they are called repeatedly. Draw them in `p` (runs once, when the event is queued) or in a choice's `f`.
- Money is VND, in constant end-2026 prices. Law is frozen at rules issued up to 25 December 2026, including those that take effect later.
- Never invent a law, rate, cutoff or institution. If a number is a design choice or an estimate, label it in the game (`ước tính` / `estimate`) and on the sources screen.
- No real people: offices and institutions only, never the names of real officials. Neutral tone on politics, companies and religion.
- Do not edit `game/data/*.json` by hand. Change `research/` or the build script and rebuild.
- No em dashes in game text. No emoji icons.
