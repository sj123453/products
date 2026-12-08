# Pentad design system (what the system critic checks each screen against)

Drawn from Nimbus's design system and from the app's own CSS (`src/styles/`). Checkable by looking at a rendered screen. Tokens live in `src/styles/00-tokens.css`.

**Type.** One family, Schibsted Grotesk (system sans fallback). Headings 800 weight, slightly tight tracking. Body 15 to 16px. No second typeface. Numbers that change in place (timers, set weights and reps, tallies) use tabular alignment; display numerals use proportional digits.

**Colour.** Each mode has one theme, set by the mode bar: Move is orange on black, Fuel green on white, Plan blue on white, Rest indigo on night blue, Mind violet on white. Move and Rest are always dark; Fuel, Plan and Mind follow the Light/Dark setting. Ink carries the screen; muted text must stay 4.5:1 on its surface. A card uses at most one pillar colour, and a pillar's colour is the same in every mode (an orange Move card on the Plan page is still orange). Streak, star, level and record chips are neutral with ink text. Right is green and wrong is red, never used decoratively. Both skins (light and dark) must be fully usable; text and icons never rely on colour alone.

**Shape.** Pills (fully round ends) for buttons, chips and progress bars. Cards use a large radius (about 24px). Borders are 1.5 to 2px in the line colour; the one card that matters on a screen may take a 2px outline in its pillar colour. Dashed outline means "not done yet". Shadows are soft and low.

**Targets and focus.** Every tap target is at least 44px in both directions. Every control has a visible focus ring (3px, in the accent colour, offset 2px). Motion respects reduced motion.

**Voice.** Plain, confident British English. No emoji in the interface. No exclamation marks except in a celebration title. Sample data is labelled as sample; the coach is labelled as a demo.

**Layout.** On a phone (390px) one column, 16px side gutters, thumb-reachable controls, tab bar at the bottom. On every width the mode bar sits at the top (five modes, Plan in the middle). On a laptop (1000px and up) the mode's five pages are a nav on the left, the calendar rail on the right (always on in Plan, optional elsewhere), and the page column is centred between them.

**Consistency.** The same control looks the same everywhere: a round check is a round check on every card and every set; the hexagon is the one shape for "kept", "today", "planned", "personal record", lift ranks and the muscle-recovery tiles; a status pill, a chip and a stat tile look identical on every page. Pages open with one of two headers. Page header (most pages): pillar icon tile, title, one line. Day header (Today, Review, Workout, Cardio, Challenges, Stats, Food log, Protein): a small kicker, one display line at least 3x body size, one status line (beside the display line or under it), a hairline and a slim ink progress bar with its percentage. The workout logger is a focus mode with its own compact header (close, name, timer, Finish, progress bar) and no tab bar.

**Marks.** Marks are drawn in ink, not in pillar colours. Day markers are hexagons (filled = kept, double ring = today, hollow = planned, small dot = nothing). Streaks are tally marks in groups of five. These two marks appear on every pillar card on Today. The hexagon is never used as decoration or background.

**Sample data.** While sample data is loaded, every screen carries a "Sample data" chip. The coach carries a "Demo coach" chip.
