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
- **Layout of `src/`** (the build order is `src/manifest.txt`; `build.py` refuses to build if a file is missing from it):
  - `index.html` is the app shell; `landing/index.html` becomes `landing.html` (the waitlist page, five pillars that light up).
  - `assets/` holds the images (muscle diagrams, muscle and equipment icons), embedded by the build as `IMG`.
  - `styles/base/` (fonts, tokens, layout, shared components), `styles/pages/` (page styles for Move and Coach), `styles/features/` (everything added since, one file per topic, in load order). Later files override earlier ones, so restyle in the latest file that touches the thing.
  - `scripts/core/` (util, state and the only `localStorage` code, modes and navigation, bars, backup of your data, app start), `scripts/home/` (Home, the Brief, insights, goal and "Today in 3"), `scripts/move/` (exercise library, workout page, logger, designer, templates, figures, muscle diagrams, cardio, progress, program paste), `scripts/fuel/` (food database, food log, extras), `scripts/rest/`, `scripts/mind/`, `scripts/plan/` (goals, Today and Review, calendar, scheduling), `scripts/coach/` (Coach, the app-wide assistant, AI providers), `scripts/settings/`.
  - Scripts share globals. Pages are `PAGES.x`, clicks are `data-a` handlers in `ACT`, forms are `data-f` handlers in `FORM`.
- Pillar colours: a section with class `p-move|p-fuel|p-rest|p-mind|p-plan` sets `--c`; everything inside inherits it. The current mode sets `html[data-mode]`, which sets the accent `--acc` for the shell.
- Where things live: `core/modes.js` (the modes and their pages, new state defaults), `move/workout-cardio.js` (Workout, Cardio, Challenges), `move/workout-extras.js` (ready to train, cardio and sport log), `move/tools.js` (Full/Short/Minimum sessions, plate calculator, "something hurts", 3-minute rescue, log a past workout, "how did that feel", skill ladders, milestones, measurements), `move/designer.js` (workout designer), `move/templates.js` (template workouts and Till failure), `move/session.js` (the logger), `plan/week-builder.js` (Plan my week: picks spaced-out days with free gaps in your calendar and lays a split across them; Fuel and Mind are optional add-ons, off for new users), `plan/scheduling.js` (done/skip/start on today's events, missed workout moved to today, month view; workouts are placed by `syncLift` in `core/state.js`), `fuel/food-log.js` (the Fuel food log), `core/bars.js` (scrolling hides the top bar), `rest/rain.js` (rain in Rest), `home/insight.js` (insight cards and the "Coming soon" list `SOON`).

## Seams for the next phases
- **Backend:** `Store` in `src/scripts/core/state.js` is the only code that touches `localStorage`. Replace it with API calls (accounts, sync).
- **AI assistant (app-wide):** a button on every page (top bar on phone, floating on laptop and mid-workout) opens a panel that shares the Coach conversation. Plug your AI in at `PentadAI.reply(text, ctx, tools)` (`src/scripts/coach/coach.js`; the panel, ctx extras and tools live in `src/scripts/coach/assistant.js`). `ctx` = all five pillars plus `where` (current page), `session` (the workout in progress: sets, kg, next set, rest timer) and `week` (calendar). `tools.spec` lists what it can do (open pages, add calendar events, start a workout, log a set, rest timer, water, mood); `tools.run(name,args)` does one. Return `{text, actions:[{label, do:'tool', name, args}]}`: each action is a button and nothing changes until the user taps. Until then simple rules answer and the panel says Demo.
- **Payments:** none yet. Nothing in the UI promises a price.

Design notes: `docs/superpowers/specs/2026-11-29-pentad-design.md`.
