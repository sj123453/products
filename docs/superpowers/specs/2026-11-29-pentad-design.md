# Pentad: design (front-end phase)

## Why
A single subscription for fitness and wellbeing, marketed from two TikTok/YouTube channels. The pitch: five pillars that lead to a satisfied, successful life, in one clean, gamified app, replacing a stack of separate subscriptions. Merges the old Areviax ideas (Mass: fitness; OS: planner) into one product.

## Decided (by the owner)
- Five pillars: **Move, Fuel, Rest, Mind, Plan.**
- Two sections: Build (Move, Fuel, Rest, Mind) and Plan (goals, calendar). Independent sections, one consistent UI. Plan is orange, Build is green.
- One AI that knows all five pillars. The owner is building the AI.
- Always-visible calendar snippet in the Apple Calendar style: always on in Plan, optional in the other pages.
- Look: first brief was modern neon on near-black; then changed to a cleaner Gizmo-style look (owner request). Greek influence only as small UI touches.
- Compact: no feature sprawl. Gizmo-clean UI with gamification.
- Order: UI first, then the backend (built later in this repo), AI by the owner.

## Calls made while building (change freely)
- Working name **Pentad** (five). One `BRAND` change in `src/index.html`, `LOGO`/nav in `90-app.js`.
- Pillar colours stay inside the green family for Build (neon green, lime, mint, aqua) with orange for Plan; each pillar also has its own icon and label so colour is never the only signal.
- Greek touches: meander strip on hero cards and the rail, five pillar columns that fill as you complete things, laurel level badge, ranks (Initiate to Titan), Cinzel for small eyebrow labels.
- Gamification: 15 daily quests (3 per pillar), XP and levels, streak with earned freezes (forgiving by design), pillar-full and day-complete bonuses, trophies derived from real state. No purchasable randomness.
- Navigation (owner request): the five pillars are a vertical slider on the left with a thumb that slides between stops; pages slide in the direction of travel. Phone: bottom bar with a sliding indicator, plus swipe.
- Gizmo pass: light skin by default (white cards, slate ink #0f172b, Rubik for headings and numbers, Inter for text, dark slate pill buttons, a 2px pillar-colour outline on the main card per page, status pills for streak and XP). The neon dark skin is kept as a setting. Gizmo's own palette was read from its site (white, slate, teal accent); pillar colours stay ours.
- UI sweep: neon is reserved for the slider, pillar columns, rings and primary buttons. Cards are flat, one header pattern on every page, Cinzel only for the wordmark.
- Phone: bottom tab bar (Home, Move, Fuel, Rest, Mind, Plan), Coach and profile in the header, "Up next" bar opening a day sheet in place of the rail.
- Container queries (not viewport widths) decide when two-column pages collapse, so the pages stay readable beside the rail.
- Sample data is clearly a preview; the coach is a rules-based stand-in labelled "Demo coach".

## Non-goals (this phase)
Accounts, sync, payments, real AI, wearables/HealthKit, social feed, push notifications, native wrapper.

## Next: backend phase
1. Accounts and sync behind `Store` (suggest Supabase, as in Nimbus). Row-level rules per user.
2. Subscription checkout (Whop or Stripe) and an entitlement check.
3. AI proxy endpoint so keys stay server-side, feeding `PentadAI.reply` the `ctx` snapshot.
4. Real data inputs: Health Connect / HealthKit later via a native wrapper.
5. Safety: health-adjacent copy review (sleep, food, mood), age handling, and a clear cancel flow before charging anyone.
