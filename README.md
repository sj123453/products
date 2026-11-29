# Pentad (working name)

One app for the five pillars of a good life: **Move, Fuel, Rest, Mind, Plan**, with one coach that knows all of it.
The look is clean and light, in the spirit of Gizmo (white cards, slate ink, chunky headings, one coloured outline on the card that matters). Dark is a switch in Settings (Light, Dark or Auto). Green is Build (Move, Fuel, Rest, Mind). Orange is Plan. A slim calendar rail shows today on every laptop page
(always on in Plan, optional elsewhere); on a phone it becomes an "Up next" bar that opens the day.

Switching pillars: a vertical slider on the left (drag the thumb, click a stop, or use the arrow keys); on a phone the bottom bar has a sliding indicator and you can swipe sideways.

This is the front-end build: UI, UX and gamification on sample data saved in the browser. No backend, accounts, payments or live AI yet.

## Run it
Open `index.html` in a browser. It is generated, one file, no dependencies.

## Change it
Edit `src/` only, then:
```bash
python3 build.py
NODE_PATH=/opt/node22/lib/node_modules node tests/screens.js   # every page at 1280 and 390, fails on errors, overflow, NaN
NODE_PATH=/opt/node22/lib/node_modules node tests/flows.js     # clicks through the main flows
```
- `src/styles/` join in filename order; later files override earlier ones. Colours and sizes live in `00-tokens.css`.
- `src/scripts/` join in filename order into one script; pages are `PAGES.x`, clicks are `data-a` handlers in `ACT`, forms are `data-f` handlers in `FORM`.
- Pillar colours: a section with class `p-move|p-fuel|p-rest|p-mind|p-plan` sets `--c`; everything inside inherits it.

## Seams for the next phases
- **Backend:** `Store` in `src/scripts/02-state.js` is the only code that touches `localStorage`. Replace it with API calls (accounts, sync).
- **AI coach:** `PentadAI.reply(text, ctx)` in `src/scripts/10-coach.js`. `ctx` is a JSON snapshot of all five pillars. Return `{text, actions}`.
- **Payments:** none yet. Nothing in the UI promises a price.

Design notes: `docs/superpowers/specs/2026-11-29-pentad-design.md`.
