# Pentad (working name)

One app for the five pillars of a good life: **Move, Fuel, Rest, Mind, Plan**, with one coach that knows all of it.
The look is clean, in the spirit of Gizmo (cards, chunky headings, one coloured outline on the card that matters). A slim calendar rail shows today on every laptop page (always on in Plan, optional elsewhere); on a phone it becomes an "Up next" bar that opens the day.

**Modes.** The bar at the top picks a mode: Move, Fuel, **Plan (in the middle, it links the others)**, Rest, Mind. Each mode has its own theme, and the bottom tab bar (phone) or left nav (laptop) shows Home plus that mode's four pages:

| Mode | Theme | Pages |
|---|---|---|
| Move | orange on black (always dark) | Workout, Cardio, Challenges (rough fitness level), Stats (each lift and each workout) |
| Fuel | green on white | Food log (smart log, 557 foods, "2 eggs", "1 cup of rice"), Protein (shake builder), Diet (cut, maintain, bulk), Kitchen (recipes, week plan, shopping list) |
| Plan | blue on white | Today (every pillar's list), Goals, Calendar, Review (stars, weekly review, trophies) |
| Rest | indigo on night blue (always dark) | Sleep, Wind-down, Recovery, Mobility |
| Mind | violet on white | Mood, Breathe, Journal, Focus timer |

Home is the same hub in every mode (first tab, keeps the theme of the mode you are in): one "today" card (your workout with Start or "Short on time", plus what is next on the calendar), one row per pillar that opens its mode, and one demo coach tip. Settings > Pillars you use hides Fuel, Rest or Mind from the mode bar, Home and the star maths (Move and Plan always stay). Tapping a mode opens the page you last had open there; tapping the mode you are already in opens its first page. Fuel, Plan and Mind follow the Light/Dark/Auto setting. On a phone you can swipe sideways between a mode's pages. The "Up next" bar shows on the Plan pages (Home has it inside the today card); on a laptop the calendar panel is always on in Plan and a toggle elsewhere.

**Stars** are worked out from what you logged, never stored: 1 star for each pillar kept on a day, 2 extra for a day with all five, 1 for each personal record. Stars set your level and rank (a new rank every two levels).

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
- Pillar colours: a section with class `p-move|p-fuel|p-rest|p-mind|p-plan` sets `--c`; everything inside inherits it. The current mode sets `html[data-mode]`, which sets the accent `--acc` for the shell.
- Script map: `13-modes.js` (the modes, their pages, new state defaults), `14-move2.js` (Workout, Cardio, Challenges), `16-move3.js` (from Areviax: Full/Short/Minimum sessions, plate calculator, "something hurts" check-in, 3-minute rescue, log a past workout, "how did that feel" sets the next weight, skill ladders, the Twelve Labors milestones, consistency grid, muscle balance, plateau note, measurements), `17-plan3.js` (scheduling from Nimbus: done/skip/start on today's events, missed workout moved to today, month view; workouts are placed at the training time or the next free gap by `syncLift` in `02-state.js`), `06-fuel.js` + `06-foods-data.js` (Fuel pages, smart log), `07-rest.js`, `08-mind.js`, `09-plan.js` (Goals), `15-plan2.js` (Today, Review), `02-state.js` (state, stars, levels), `18-bars.js` (scrolling down hides the top bar, scrolling up hides the tab bar), `19-rain.js` (Rest mode: rain falls behind the cards and splashes on their top edges, from the iPhone Weather app; off with reduced motion), `90-app.js` (top bar, nav, router).

## Seams for the next phases
- **Backend:** `Store` in `src/scripts/02-state.js` is the only code that touches `localStorage`. Replace it with API calls (accounts, sync).
- **AI assistant (app-wide):** a button on every page (top bar on phone, floating on laptop and mid-workout) opens a panel that shares the Coach conversation. Plug your AI in at `PentadAI.reply(text, ctx, tools)` (`src/scripts/10-coach.js`; the panel, ctx extras and tools live in `src/scripts/12-assistant.js`). `ctx` = all five pillars plus `where` (current page), `session` (the workout in progress: sets, kg, next set, rest timer) and `week` (calendar). `tools.spec` lists what it can do (open pages, add calendar events, start a workout, log a set, rest timer, water, mood); `tools.run(name,args)` does one. Return `{text, actions:[{label, do:'tool', name, args}]}`: each action is a button and nothing changes until the user taps. Until then simple rules answer and the panel says Demo.
- **Payments:** none yet. Nothing in the UI promises a price.

Design notes: `docs/superpowers/specs/2026-11-29-pentad-design.md`.
