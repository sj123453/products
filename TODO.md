# Pentad: not built yet

Kept here and shown to users in Settings > Coming soon (`SOON` in `src/scripts/home/insight.js`). Keep the two in step.

## Next up (asked for by the owner, needed soon)
- Workout section to full Areviax feature parity, with a clean look (features only, not Areviax styling).
- (Own front/back diagram now built; panel to judge it.) Muscle diagrams: either draw our own (front/back body, tinted by muscles worked and recovery) or bring Areviax's across. Decide after the tester panel has seen both.
- Bring over every feature from all the Areviax apps; list them against Pentad and mark each as done or missing.
- Ask the tester panel for their opinion on the workout section and the diagrams once built.

## Areviax (MASS app) workout parity: first audit
Source: `areviax/mass-app` (single HTML, ~2.5 MB; images in `images/muscle_full` 820 KB, `images/muscle_icons` 48 KB, `images/equip_icons`). Keyword check against Pentad `src/scripts`, so confirm each by hand before building.
- Already in Pentad (some form): plate calculator, lift ranks, muscle readiness/recovery, cardio log, weekly volume, plateau detection, streaks, records.
- Done in the session logger: swap exercise (before the first set), warm-up sets (50/70/85% of the working weight, not counted in totals or records), session notes (shown in History).
- Missing or thin: note templates, progress photos, photo-based muscle map (Areviax `renderPhotoMuscleMap`), progress projection and tonnage views, streak calendar and repair, cool-down stretch picker, template list management, RPE, supersets, deload.
- Muscle diagrams: recommend drawing our own SVG front/back body (tinted by recovery) rather than copying Areviax PNGs: keeps the file small, matches the tokens, themes for light and dark, and avoids copying Areviax styling. Show the panel both before deciding.

## Flagship: the 48-hour look-ahead ("windshield, not rear-view mirror")
- DONE (web, one day ahead): Tomorrow check on Home. Next: widen to 48 hours, add the weekly-pattern view, and feed it real sleep/HRV once the native app exists.
- Web version first (rules, no fake percentages): each evening, look at tomorrow in Plan, the planned lift, wind-down, and the typed sleep average. If a late event, a short sleep average and an early heavy session collide, show one 1-tap card that moves the session or deep-work block and says why. Label it a rule-based estimate.
- Native version later: feed it Apple Health sleep and HRV, workouts, Screen Time and the calendar, and widen it to a rolling 48 hours.
- Never show a made-up risk number. Say "likely" and show the inputs behind it.
- Ties to: Habit refinancing, Decide-for-me, What-if previews below.

## Next layer for the look-ahead (owner's ideas, to weigh after the panel run)
- Feedback memory: log Accept/Leave on Tomorrow check and the Brief, compare with what actually happened (workout done, sets hit), and relax or tighten advice per person ("you hit every lift on 6 h sleep this month"). Web version can use what is logged in the app; Apple Health outcomes need the native app.
- 72-hour cascade solver: a Before/After mini-timeline when one move would collide with a later day (legs after pull, long run on Friday), re-balancing the week in one tap.
- Intensity slider (Protect energy, Balanced, Push through) on the Brief and Tomorrow check: drag to resize the workout, defer lower-priority tasks and re-time wind-down. Web-feasible now; the Screen Time shield part is native only.

## Needs the native iPhone app
- Passive watch, Apple Health and calendar sync (sleep, heart rate, steps filled in without typing).
- Screen Time / phone-use signals.
- Camera and barcode food logging.
- Shareable cards (week summary, new record).
- Offline proof for the app shell beyond the current on-device storage.

## Needs accounts / a backend
- Pods and friends (shared streaks).
- Real AI assistant outside the Claude viewer (today: rules, plus Claude when the viewer offers it).

## Ideas liked, not built yet
- Plan drag: neighbouring blocks nudge out of the way, with a faint thread to the adjusted wind-down on Rest (needs a drag layer on the Plan week view).
- Sunday shopping list: from remaining weekly Fuel targets and busy Plan evenings, a short list plus 10-minute high-protein meals (needs a real food/price source before naming shops).
- Screen Time "toll": a shielded app unlocks for 15 minutes after one small pillar action (native iPhone app only, Screen Time API).
- Gyroscope tilt on the Fuel liquid (device motion is not reliably available inside the claude.ai viewer; revisit in the native app).

- Habit refinancing: at week's end, trade a missed workout or deep-work block for two lighter 20-minute sessions next week (strongest answer to the "nagging" feedback; needs a week-end prompt and a Plan/Move hook).
- Decide-for-me card: at 18:00, if Mind flagged stress and no dinner or workout is logged, offer one pre-approved 15-minute meal and a 20-minute session.
- Travel and jet-lag shifter: on a timezone change, re-time wind-down, meals and a morning-light nudge over 48 hours.
- Momentum sparks from the Move card into the XP bar when a workout is saved (only with levels switched on, one short burst).
- Paper-tear completion on Plan priorities: skipped (sound and haptics are not reliable on the web).

## Planned for the web version
- Paste a coach programme or YouTube routine and turn it into a week.
- Starter programmes (beginner, strength, hypertrophy).
- Faster logger: RPE, supersets, warm-up sets.
- What-if ripple previews ("if I sleep 5 h tonight, then...").
- Strong/Hevy-grade auto-progression.
- Free versus paid clarity.
- Fuel: water-swish effect on the cups and honey-slide on cards (visual polish, like the rain on Sleep).
- Deeper Mind and Mood pillars.

## Done recently
- Paste a coach's program into workouts; assistant adds one-off events for "tomorrow"; pillar pages show one connecting line; Home footer shows last backup; Start fresh can hide levels and stars.
- Muscle recovery is a front/back body diagram (own SVG, tinted by recovery, tap for percent) with a Grid toggle; Mind > Mood has a Mood and sleep insight; Home header shows a real 4-week lift gain; floating plus replaced by Brain dump / Log a meal buttons.
- Workout logger: swap exercise, warm-up sets, session notes. Home shows one main card and tucks the rest under "N more for today" (the panel's top complaint in run 8).
- Pillar pentagon on Plan > Review: each edge brightens with the days you kept that pillar in the last 7; tilts with the pointer.
- Fuel water cups fill like liquid with a gentle swish; Mind mood card has a slow 4-7-8 breathing glow (both stop for reduced motion).
- After a heavy leg session the Brief suggests winding down 30 minutes earlier (rule of thumb, not measured).
- Home: calmer header on a fresh day, Energy and focus moved to Plan > Today, levels/stars can be switched off in Settings, larger small text and stronger muted colours.
- The Brief can lower today's loads (about 5%, 10% after a very short night) with a visible reason; logged as an outcome.
- Weekly "Sleep and your lifts" insight from your own history (shown as a preview on sample data).
- "How this is worked out" for 1RM, rank and the Brief, with margins.
- Better Hevy/Strong import: warm-ups skipped, semicolon files, Hevy dates and durations.
