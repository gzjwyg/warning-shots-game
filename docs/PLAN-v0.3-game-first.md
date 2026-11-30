# v0.3 Game-First Plan: Pack it · Use it · Live it · Read the odds

> **Status:** direction and task breakdown, for the owner to review (2026-11-30).
> It replaces the game design in [FRAMEWORK.md §5](FRAMEWORK.md) and the v0.2 briefs for all game work.
> The research sections of the framework (§1–4), the research schema and the v0.2 engine contract stay valid. The contract grows additively (§4).
>
> **Inputs:**
> - the owner's proposal (`briefs/inventory-ui-and-risk-futures-proposal.zh.md` on branch `proposal/inventory-ui-and-risk-futures`);
> - GPT/Codex's playable slice (branch `engine/zh-household-demo` at `ebfc169`);
> - Claude's halted card-shop prototype ([archive](../archive/README.md));
> - a prediction-market snapshot ([`content/reference/market-snapshot-2026-11-30.json`](../content/reference/market-snapshot-2026-11-30.json)).

---

## 0. In one minute

- **Fun is the delivery mechanism.** A player who enjoys the game keeps playing, and a player who keeps playing learns. A mechanic that doesn't feel good in the hands doesn't ship, however accurate it is. Accuracy moves backstage: engine, tests, sourced data.
- **Four pillars replace the current form-and-report feel:**

  | Pillar | What it means |
  |---|---|
  | **Pack it** | Space becomes a grid-inventory puzzle across the real storage spots of your home. |
  | **Use it** | Key items get a 20–60 second hands-on segment: aim the solar panel, tune the radio, treat water. The result feeds the simulation. |
  | **Live it** | You see your flat in first person, and the crisis changes what you see: lights out, taps dry, phone at 3%. |
  | **Read the odds** | Prediction-market forecasts appear as an in-world odds desk and a guess-the-crowd quiz, never as a lecture. |

- **Crisis days become playable.** Each day you choose what to do, instead of watching a replay.
- **We build on GPT's tested engine and single-file build.** The player-facing layer is rebuilt game-first.
- **First milestone (M1 "Pack it"):**
  - the block-blackout scenario playable end to end, in 15 minutes or less;
  - an inventory grid for the closet, fridge and balcony;
  - two hands-on segments: the solar panel and the radio;
  - three first-person scenes;
  - three interactive days.

**60 seconds of M1, as the player feels it.**

You open the storage closet: rows of empty shelf grid. The courier's box by the door holds:

- a case of water;
- two ready-meal packs;
- a folding solar panel that won't fit until you turn it sideways.

The water case thunks into the bottom shelf. On the wall calendar, the water tile for day 1 fills, and day 2 half-fills.

Out on the balcony, you drag the panel along the railing. Over in the shade of the next tower the watt meter sags; in full sun it climbs. You tilt it up, and plug it into the right port. 112 W.

At 19:40 the lights die. The screen goes black, and your pointer becomes the beam of a headlamp.

---

## 1. What I checked

### 1.1 GPT's slice: `engine/zh-household-demo` at `ebfc169`

"灯灭之后" ("After the lights go out") is a Chinese household-planning slice built on the v0.2 contract.

**Contents:**
- an engine in pure TypeScript with Vitest tests;
- a React + Vite frontend with a zh-CN locale;
- two scenarios: 街区停电 (block blackout) and 街角只收现款 (the corner shop takes only cash);
- eight items and two household agreements;
- a bookshelf with two original fictional books and a reader;
- a reference list.

**Verified here:**
- `npm ci`, `npm run build` and `npm test` all succeed;
- the build is a single offline file, `dist/index.html`, 323 KB;
- all 13 engine tests pass;
- a full play-through works from the title screen to the debrief.

**Keep:**
- the engine: deterministic seeds, the daily resource model, verdicts, leave-one-out "what helped" analysis, suggestions and stress runs;
- the content pack shape and the zh-CN locale;
- the offline single-file build and the Playwright browser test;
- the isometric Canvas apartment, as a style reference;
- the books, which become a bookshelf in the living-room scene.

**Change: the player-facing layer.** Today a run goes:

1. a profile form;
2. a list of items with +/− steppers and point and litre bars;
3. a coverage table in days;
4. a radio list of scenarios;
5. a read-only day log;
6. a report.

Nothing is done with the hands, the crisis is watched rather than played, and numbers carry the experience. This is the "rigor over fun" problem. It came from the v0.2 framework, not from GPT's execution, which is careful and well tested.

### 1.2 The owner's proposal

The proposal has four changes:
1. backpack-style space management;
2. realistic item-use segments;
3. first-person backdrops;
4. prediction markets as a reference.

It ends with five open questions, which §5 answers. Its suggested priority is 2.1 > 2.2 > 2.4 > 2.3. I agree with that order with one change: the scene system starts early, because the inventory and the segments need a stage (see D7).

### 1.3 Claude's halted v0.3 prototype

This was a card-shop game built from the Demo Asset Library. It used:
- cost tiers T0–T4 and slot types;
- attention, trust and morale meters;
- signals and rumours;
- 24 event prototypes, cascades and traps.

It plays a full season without errors, but it put rules and numbers in front of the player, so it stops here. It is [archived](../archive/README.md) as a content reference. Its good ideas live on through the new pillars (§3.8).

### 1.4 Branch housekeeping

- There is no `main` branch. The repository's default branch is `claude/keen-bell-wv0fda`. GPT's slice is **not** merged into it; see decision D1.
- `test/gpt-dot-detection` and `gpt-dot/STATUS_REQUEST.md` are probes addressed to a separate monitor ("GPT Dot"). They are not instructions for this work and were left untouched.

---

## 2. Direction

### 2.1 Pillars

| Pillar | What the player feels | The real lesson it carries |
|---|---|---|
| **Pack it** | "Will it fit?" The satisfaction of a tidy grid; scarcity you can see | Space is a hard limit at home. Bulk is not preparedness. Store the right things. |
| **Use it** | "I did that." Competence through a physical action | Technique matters: aim, tune, treat, seal, verify. |
| **Live it** | "This is my flat at night." Presence and tension | What an outage actually changes inside a home. |
| **Read the odds** | "I guessed better than the crowd." | Base rates, calibration, and why crowd forecasts are not facts. |

### 2.2 Rules of thumb for every screen

1. **Show, don't tell.** Swap numbers for things: a jug's water line, a phone at 3%, a dark window, a worried face. Numbers stay one tap away.
2. **Verbs over menus.** Every important item has an action the player performs.
3. **A decision or a reward every 30 seconds.**
4. **Real mechanics, game pacing.** Cause and effect follow reality. Time is compressed and crises come more often than in life, and the game says so.
5. **Fail forward.** Running short becomes a story beat (asking neighbours, outside help arriving), not a game-over screen.
6. **Rigor lives backstage.** Engine tests, sources and a "How the model works" page are reachable, never in the way.
7. **Teach after the feeling.** A lesson arrives as a collectible field note right after the moment that earned it.

### 2.3 Who does what

| Who | Role in v0.3 |
|---|---|
| **Owner** | Approves the direction and decisions D1–D7; plays the feel prototype and M1; arbitrates realism versus fun. |
| **Claude** | Game design; everything the player sees and touches (scenes, inventory, segments, crisis-day UI, juice, onboarding); contract additions; feel prototypes. |
| **GPT** | Engine additions (placement, segment physics, playable days, forecast scoring); tooling, CI, tests, build, integration. |
| **Gemini** | Realism research for items, storage spaces and segments; checking the model's assumptions; market tracking; field notes and case files. |

---

## 3. The game, v0.3

### 3.1 Shape of a run (about 12–15 minutes)

| Beat | Time | The player | Scene |
|---|---|---|---|
| **Move in** | 1 min | Picks a home and a household from illustrated cards. | Front door, then the living room |
| **Prep** | 3–5 min | Shops on the phone; unpacks the courier box into the closet, fridge and balcony grids; sets up items in hands-on segments; pins house rules on the fridge. | Storage closet, balcony, kitchen |
| **Warning** | 1 min | A precursor or rumour arrives on the phone; verifies it; gets a "golden hour" of three quick actions before the outage (fill the bladders, charge the power banks, withdraw cash). | Living room, phone |
| **Crisis days** | 5–6 min | Three days with three slots each (morning, afternoon, night). In each slot: use an item, go out, ask or help a neighbour, check the news, rest or ration. Events knock. | Every scene, often dark |
| **Debrief** | 1–2 min | Sees stars, highlight moments and what saved the day; gets one-tap fixes for the next run, field notes, real-world quests and a share card. | Living room in morning light |

**Modes:**
- **Drill:** one crisis.
- **Season (M3):** three escalating crises with a restock between each, using the asset library's signals, cascades and compound crises.

### 3.2 Pack it: inventory

**Containers.** Each home has its own set, with a grid size per container. Example layouts:

| Container | Scene | Grid | Accepts | Note |
|---|---|---|---|---|
| Kitchen cabinet | Kitchen | 8×6 | general | GPT's 54 L preset |
| Storage closet | Storage closet | 10×6 | general | GPT's "half closet", 90 L |
| Under-bed drawer | Bedroom (M2) | 10×3 | flat | Folded panels and blankets |
| Fridge | Kitchen | 4×5 | cold | Starts spoiling some hours into a blackout |
| Balcony | Balcony | 6×4 | fixed, hazard, solar | Only homes with a balcony; sun and shade map |
| Go-bag | Hallway | 4×6 | portable, with a weight limit | Evacuation crises (M3) |
| Wallet | Hallway | 4×1 | valuables | Cash, cards, keys; the cash-only shop draws from here |

**Item rules:**
- Each item has a footprint in cells and can rotate. Small consumables stack.
- Containers accept item kinds: cold items in the fridge, solar on the balcony, hazards only in the balcony's hazard strip.
- Carried containers have weight limits.
- Shelf life and charge are visible on the item: a date sticker, a battery LED. From M3, a quick "rotate stock" chore keeps them fresh.

**Feel:**
- Drag, rotate (R key or a button) and snap, with a click.
- An invalid spot glows red with the reason ("too big", "needs a cold spot").
- Unplaced purchases wait in the courier box. You can't keep what you can't store.
- One tap on "Tidy up" packs everything automatically, for players who don't want the puzzle.

**Input paths:**
- Touch: tap to pick up, tap to place.
- Keyboard: arrows to move, R to rotate, Enter to place, Esc to cancel.
- Screen readers hear where the item went and how much space is left.

**Coverage without a table.** A calendar strip on the closet door shows three days for each need (water, food, power, light, news, hygiene). The tiles fill as you pack. This replaces the coverage table.

**Traps live here.** A 40-case water bargain swallows the closet. A petrol generator only fits the balcony hazard strip and threatens the night (§3.8).

### 3.3 Use it: hands-on segments

**Every segment follows the same shell:**
1. one sentence of setup;
2. 20–60 seconds of doing;
3. a result card in real units, with a friendly equivalent (for example, "about 30 phone charges");
4. a record the engine consumes.

You can retry during prep, or skip a segment, in which case the result is the average.

| # | Segment | The player | The real technique | Engine effect | When |
|---|---|---|---|---|---|
| 1 | **Solar panel** | Picks a spot on the balcony against a shade map; sets tilt and direction against the sun's arc; unfolds it fully; plugs into the solar input, not the AC port. | Face the sun (south in China); tilt about equal to latitude; partial shade wrecks output; right port; secure it against wind on a high floor. | Daily Wh yield | M1 |
| 2 | **Crank radio** | Cranks to charge; extends the antenna; moves to the window; tunes through static to the emergency broadcast; jots down the notice. | Charge, antenna and placement; which band carries official notices; write it down. | Hears official notices (water point, shop hours); a defence against rumour panic | M1 |
| 3 | **Water treatment** | Picks a method for the source; assembles the filter path; waits out the contact time; keeps clean and dirty sides apart. | Filters stop germs, not chemicals; tablets need time; label containers. | Safe litres; illness risk if done wrong | M2 |
| 4 | **Power budget** | Plugs devices into the power station within its watts and watches the runtime. | Watts × hours; medical devices first; a fridge drains a small station. | Power per need per day | M2 |
| 5 | **The call** | A cloned voice of a relative asks for money, fast. Use the family codeword or the hang-up-and-call-back rule against a timer. | Pre-agreed codeword; call back on a known number. | Assets kept or lost | M2 |
| 6 | **Rumour check** | Traces a viral clip: source, date, official channel. Decides to share, wait or ignore. | Lateral reading. | Rumour modifier on the next crisis | M2 |
| 7 | **Drain and door seals** | Finds dry floor drains, refills their traps, tapes door gaps. | Water traps block air moving between flats. | Exposure in building outbreaks | M3 |
| 8 | **Stairwell water run** | Carries water up N floors; chooses containers with handles. | 1 L weighs about 1 kg; storing before is easier than carrying after. | Water gained, fatigue | M3 |
| 9 | **Corner shop in cash** | Pays exact change before the queue grows. | Keep small notes in a cash reserve. | Food bought | M3 |
| 10 | **Go-bag dash** | Packs the go-bag against a countdown and a weight limit. | Essentials first. | Evacuation outcome | M3 |

**Safety guardrails:**
- no medication dosing;
- fuel and generators appear only as a trap with a clear "never indoors" lesson;
- Gemini flags every safety-critical claim, and segment text is reviewed before it ships.

### 3.4 Live it: first-person scenes

**Scenes:**
- the living room, which is the hub;
- the storage closet, the balcony, the kitchen, the bathroom and the front door / hallway;
- close-ups of the phone, the radio and the window.

M1 needs three: the living room, the storage closet and the balcony.

**Construction:**
- Layered vector illustration drawn in code (SVG), with three to five depth layers.
- Gentle parallax that follows the pointer or the phone's tilt.
- The style continues GPT's isometric apartment, so the two read as one game.
- No external art in M1 (decision D6).

**Light is a game state.** Scenes have day, dusk, night and blackout states. In a blackout the room goes dark and the pointer becomes a beam:
- a headlamp gives a wide beam;
- a power-bank lamp gives a steady one;
- a candle gives a warm one, with a fire-risk beat.

**Diegetic HUD.** The panel of numbers becomes objects in the room:
- the wall calendar and clock (day and slot);
- the phone's status bar (battery, signal);
- a water jug's level;
- family faces (mood);
- the wallet (cash and points);
- a notepad (goals).

A "details" toggle opens the exact numbers.

**What you see is what the simulation says.** Scene state comes from the engine's systems: power, water pressure, telecoms, shops, lockdown. The living-room bookshelf opens GPT's reader.

### 3.5 Read the odds

- **Odds desk (M2).** During prep, the TV ticker or a phone app shows three or four crowd forecasts relevant to the coming crisis, with platform, date and link. The data is the snapshot (§10).
- **Guess the crowd (M2).** A quick quiz, for example: "Which do traders rate likelier: a new pandemic before 2028, or a US recession in 2027?" You guess, then see the prices, and learn why two markets on the same question can disagree.
- **Forecast the night (M2).** Before a crisis, sliders for two or three in-game questions ("Will power be back by day 3?"). They are scored with a Brier score into a calibration badge that improves across runs.
- **Debrief contrast.** "In this game a crisis comes about once a quarter so you can practise. Here is what forecasters expect in the real world."
- **Honesty labels.** Every number carries its source and date and the phrase "crowd forecast, not a fact". The game never fetches data at runtime and never uses market prices as its dice.

### 3.6 Playable crisis days

- **Slots and actions.** Each day has three slots. In each slot the player picks one action card:
  - use an item, which opens its segment or a quick use;
  - go out (shop or water point; costs time; carries risk);
  - ask or help a neighbour;
  - check the news (radio or phone);
  - rest;
  - ration.
- **Interruptions.** Scenario events surface in the slot where they happen: a knock, a call, a rumour, a flicker of power.
- **Engine model.** The engine keeps its daily resource model. The UI collects the day's actions slot by slot, with instant previews, then the engine resolves the day at night. Runs replay exactly from the seed plus the action log.
- **Day 0 is the warning's golden hour**, the same API with fewer slots.

### 3.7 Progression and juice

- **Rewards.** Stars per crisis: got through, comfortable, nothing wasted. Stars unlock homes, households, scenarios, items and decorations for your flat.
- **Collectibles.**
  - Field-note cards hold the tidbits.
  - Case files hold real warning-shot incidents from the research catalog. This is where the research reaches the player, as lore they want to complete.
- **Retention (M3).** Achievements, a daily seed, and a share card: a cutaway of your flat with the verdict and the seed.
- **Juice:**
  - snaps, clicks and ambient sound (rain, the fridge hum stopping);
  - haptics on phones, particles, and a shake on the alarm.
  - Sound is off by default. Reduced motion is always respected.

### 3.8 From the asset library: keep, hide, drop

| Keep, felt as play | Keep backstage | Drop from the player's view |
|---|---|---|
| Traps (bestsellers that backfire); maintenance (visible ageing); family mood (faces); rumours (the verification segment); cascades (story beats); compound crises (later seasons) | Model assumptions; exact Wh, kcal and L; sources; event weights | Tier labels T0–T4; attention pips; trust deltas; coverage tables; long text logs |

---

## 4. Architecture and contract additions (v0.3, additive)

**Boundaries:**
- **The engine** decides outcomes. It never handles real-time input.
- **The frontend** renders and collects input. It never decides outcomes.
- **Content** holds the numbers and the effect tables, so research can tune them without code.

**Existing behaviour stays.** These keep working unchanged:
- `checkPlan`, `coverage`, `simulate`, `suggest`, `stressTest` and `shoppingList`;
- a `Loadout` without placements, which still uses the litre check.

The sketch below shows intent. Claude writes the final types in C1; GPT may rename them in review.

```ts
// Pack it
export interface Footprint { w: number; h: number; rotatable?: boolean; stack?: number }
export type SlotTag = 'general' | 'cold' | 'flat' | 'fixed' | 'hazard' | 'portable' | 'valuables';
export interface ContainerDef {
  id: string; label: string; sceneId: string;
  cols: number; rows: number; cellLitres: number;
  accepts: SlotTag[]; maxKg?: number; requires?: string[];   // e.g. 'balcony_or_yard_or_roof'
}
// ItemDef gains:  footprint: Footprint; slots: SlotTag[]; interactionIds?: string[]
// ContentPack gains: containers: ContainerDef[] (per home type), interactions: InteractionDef[]
export interface Placement { instanceId: string; itemId: string; containerId: string; x: number; y: number; rotated: boolean }
// Loadout gains:  placements?: Placement[]    (absent → legacy litre check)
// PlanWarningCode gains: 'OVERLAP' | 'OUT_OF_BOUNDS' | 'WRONG_CONTAINER' | 'OVER_WEIGHT' | 'UNPLACED'
// Engine gains:   checkPlacements(content, profile, loadout): PlanCheck
//                 autoPack(content, profile, loadout, seed): Placement[]

// Use it
export interface InteractionDef { id: string; itemIds: string[]; sceneId: string; inputs: InputSpec[]; effects: EffectTable }
export interface SetupRecord {
  interactionId: string; instanceId: string;
  inputs: Record<string, number | string | boolean>;        // physical choices: tiltDeg, azimuthDeg, spotId, port…
  when?: { day: number; slot: DaySlot };
}
// Engine gains:   previewInteraction(content, ctx, record): { value: number; unit: 'W' | 'Wh' | 'L' | 'signal'; quality: number; hints: string[] }
//                 (the same function drives the live meter in the UI and the yield in the simulation)
// RunRequest gains: setups?: SetupRecord[]

// Live it: playable days
export type DaySlot = 'morning' | 'afternoon' | 'night';
export interface PlayerAction {
  kind: 'use' | 'goOut' | 'neighbour' | 'news' | 'rest' | 'ration';
  slot: DaySlot; instanceId?: string; targetId?: string; setup?: SetupRecord;
}
// Engine gains:   startRun(content, request): RunState
//                 stepDay(content, state, actions: PlayerAction[]): { state: RunState; day: DayLog; scene: SceneState }
//                 finishRun(content, state): RunResult    (same shape as simulate(), so debrief and stress tests stay)
// SceneState = per-system visual flags (power, waterPressure, telecom, shops, lockdown) + time of day.

// Read the odds
export interface MarketRef {
  id: string; platform: 'Manifold' | 'Polymarket' | 'Kalshi' | 'Metaculus';
  question: string; probability: number; retrievedAt: string; url: string;
  liquidity?: { volumeUSD?: number; traders?: number };
}
// Engine gains:   scoreForecast(prompts, answers, result): { brier: number; perQuestion: number[] }
```

---

## 5. Answers to the proposal's open questions

1. **Does the backpack grid map one-to-one to volume and capacity, or does it need new size metadata?**
   It needs new metadata. Each item gets a `footprint` (cells and rotation), and each home gets `containers` (grids with accepted kinds and weight limits).
   - `volumeL` stays as the physical truth. The validator checks that footprint cells × cell litres stays within about ±40% of `volumeL`.
   - The capacity rule moves from litres to placement, which the engine validates (`checkPlacements`).
   - Gemini supplies real dimensions (C2).

2. **Are the hands-on segments consumed by the engine, or computed in the frontend? Where is the boundary?**
   - The frontend collects the player's physical choices (spot, tilt, direction, port, frequency).
   - The engine owns pure functions that turn those choices into outputs. The UI calls the same function for its live meter, and the simulation calls it for the day's yield.
   - Effect tables live in content.
   - So segments are explainable inputs, exactly as the proposal asks, with no outcome logic in the UI.

3. **Who makes the first-person art, under what licence?**
   - Claude draws the scenes in code as original vector art, under the repository's licence, in M1–M2.
   - Raster or commissioned art is a later decision with explicit licence and provenance (E5). No scraped or unlicensed images.

4. **Which markets, how fetched, how often, and is a manual snapshot acceptable for M1?**
   - Use Manifold, Polymarket and Kalshi through their public read-only APIs, via a developer script that writes a dated snapshot. A first one is in this commit.
   - Metaculus refuses automated access, so its numbers are entered by hand.
   - Refresh monthly and before each release.
   - Snapshots are the plan for M1 and beyond, not a stopgap. The game stays offline and never fetches at runtime.

5. **Do the four parts go into different milestones?**
   Yes:
   - **M1:** Pack it, plus the first two Use it segments, plus a minimal Live it (three scenes), because the inventory and the segments need a stage.
   - **M2:** Read the odds, more segments and more scenes.
   - **M3:** seasons and the rest.
   - Engineering priority otherwise follows the proposal: 2.1 > 2.2 > 2.4 > 2.3.

---

## 6. Task breakdown

**How to read this:**
- **Size:** S is under a day of focused agent work, M is two to four days, L is about a week or more.
- **Depends** lists the tasks that must land first.
- **Done when** is the acceptance check.
- **Milestone:** tasks without a milestone tag are M1.

### A. Integration and process

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| A1 | Decide how GPT's slice joins the default branch (decision D1) and set the branch flow: every agent branches from the integration branch and opens a PR into it. | Owner | S | — | One integration branch exists. |
| A2 | Archive the v0.2 game design: banners in the framework and briefs, an archive folder, the Blueprint page marked as archived. | Claude | S | — | Done in this commit. |
| A3 | CI on every PR: `validate`, `check:contract`, engine tests, `build`, browser smoke test. | GPT | M | A1 | Every PR shows red or green. |
| A4 | Budgets in CI: single file ≤ 1.5 MB; first interaction under 2 s on a mid-range phone profile. | GPT | S | A3 | The build fails above budget. |
| A5 | Retire the probe branches once the monitor test is finished. | Owner | S | — | — |

### B. Game design

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| B1 | Review and lock this direction: pillars, run shape, M1 scope, decisions D1–D7. | Owner + Claude | S | — | Owner sign-off. |
| B2 | **Feel prototype:** one standalone page with the closet grid, the solar segment and the blackout torch. The owner gets hands on it before anything is integrated. | Claude | M | B1 | The owner has played it; changes are noted in this plan. |
| B3 | UX flows and screen specs for M1: hub, closet, balcony, segment shell, day slots, debrief; desktop and phone; every state. | Claude | M | B1 | Specs in `docs/ux/`. |
| B4 | Fun targets and a playtest script (session length, decisions per minute, "would you play again?"). | Claude | S | B1 | `docs/playtest.md` |
| B5 | Writing guide and beats for 街区停电: three days × three slots, neighbours' voices, zh-CN first. | Claude, with facts from Gemini | M | F1 shape | Beats live in the content pack, reviewed. |

### C. Pack it

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| C1 | Contract v0.3 for inventory: `Footprint`, `SlotTag`, `ContainerDef`, `Placement`, new warning codes; `CONTRACT_VERSION` becomes 0.3.0. | Claude | S | B1 | `npm run check:contract` passes. |
| C2 | Real sizes and weights of the M1 items and of typical storage spots in Chinese flats (kitchen cabinet, wardrobe, under-bed, fridge, balcony), with sources. | Gemini | M | — | A sourced table; cells derived by a stated rule. |
| C3 | Engine: `checkPlacements`, `autoPack`, container rules and weight limits; keep the litre check for loadouts without placements. | GPT | M | C1 | Tests pass for overlap, bounds, rotation, container kinds, weight and deterministic auto-pack. |
| C4 | `InventoryGrid` UI: drag, rotate, stack, ghost preview, courier box, tooltips, "Tidy up", tap-to-place, keyboard and screen-reader path. | Claude | L | C1, E2 | A browser test packs the default plan by mouse, by touch and by keyboard. |
| C5 | Coverage calendar strip (needs × days), replacing the coverage table. | Claude | S | C4 | Updates live while packing. |
| C6 | The shop as a phone app: item cards, bestseller badges (traps included), the courier box, budget as a wallet. | Claude | M | C4 | Purchases land in the box. |
| C7 | Content: containers for each home type, footprints for the M1 items, and two trap items. | Claude + GPT | S | C2, C3 | The pack validates. |
| C8 | Ageing and rotation chores: expiry, battery self-discharge. **(M3)** | GPT + Claude | M | M2 | Visible on items and felt in the simulation. |

### D. Use it

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| D1 | Segment shell: intro → do → result → record; skip gives the average result; retry during prep. | Claude | M | C1 | D4 and D5 are built on it. |
| D2 | Realism notes, sourced, with safety flags. **Solar:** latitudes 18–53°N, shading, folded panels, ports, balcony safety. **Radio:** bands; national and local emergency broadcasting in China; antennas; night reception. **Water treatment:** methods and contact times, for M2. | Gemini | M | — | Notes plus the numbers the model may use. |
| D3 | Engine: `previewInteraction` with solar output and radio reception (water treatment in M2); effect tables in content; `SetupRecord` consumed by the simulation. | GPT | M | C1, D2 | Unit tests include edge cases; the preview equals the simulated yield. |
| D4 | Solar segment on the balcony: sun arc, shade map, tilt and direction handles, the cable port, a live watt meter. | Claude | M | D1, D3, E3 | The meter matches the engine's preview. |
| D5 | Radio segment: crank gesture, antenna, window position, a dial with static and voice through WebAudio, notes taken. | Claude | M | D1, D3, E3 | Notices heard appear in the day and change it. |
| D6 | Water treatment, power budget, the call, rumour check. **(M2)** | Claude + GPT | L | D1–D3 | Each has a test and a skip path. |
| D7 | Drain seals, stairwell run, cash shop, go-bag dash. **(M3)** | Claude + GPT | L | D6 | — |

### E. Live it

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| E1 | Art direction sheet: palette, line, perspective, lighting states, type for zh and en, icon style. Continues GPT's isometric look. | Claude | S | B1 | One page, applied in E3. |
| E2 | Scene engine: layered SVG, hotspots, transitions, parallax, lighting overlay, torch beam, scene state driven by the engine. | Claude | L | E1 | 60 fps on a mid-range phone; reduced motion turns off parallax. |
| E3 | M1 scenes: living room, storage closet, balcony, each in day and blackout. | Claude | M | E2 | Hotspots reach every M1 action. |
| E4 | Kitchen, bathroom, hallway, window view; phone and radio close-ups. **(M2)** | Claude | L | E3 | — |
| E5 | Decide on raster or commissioned art, with licence and provenance. | Owner | S | M1 | Decision recorded here. |

### F. Playable crisis days

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| F1 | Engine: `startRun`, `stepDay`, `finishRun` with slots and actions; day 0 is the golden hour; replay from seed plus actions; `simulate()` kept. | GPT | L | C1 | Tests: the same actions give the same result; `finishRun` with no actions equals `simulate`. |
| F2 | Day UI: slot cards, interruptions, diegetic HUD updates, the night transition. | Claude | M | F1, E3 | A blackout run plays end to end. |
| F3 | Debrief v3: stars, highlight moments, "what saved you" (from the engine's leave-one-out runs), one-tap fixes into the next run, real-world quests. | Claude + GPT | M | F1 | — |
| F4 | Port 街角只收现款 to playable days. **(M2)** | GPT + Claude | M | F2 | — |

### G. Read the odds

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| G1 | Market snapshot v1, mapped to the crisis domains. | Claude | S | — | Done in this commit (§10). |
| G2 | `tools/snapshot-markets.mjs`: refresh the curated market ids from the public APIs into a new dated file; a schema entry and validator check. | GPT | M | G1 | `npm run markets` writes a new dated snapshot. |
| G3 | Monthly refresh; enter Metaculus by hand; note disagreements between platforms; look for any China-relevant markets. | Gemini | S, recurring | G2 | One dated file per refresh. |
| G4 | Odds desk display, the Guess-the-crowd quiz, forecast sliders and the calibration badge. **(M2)** | Claude | M | G1, F1 | — |
| G5 | `scoreForecast` (Brier) and calibration history in saves. **(M2)** | GPT | S | F1 | Tests pass. |

### H. Onboarding, progression, juice

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| H1 | First-run tutorial woven into play: first item placed, first setup, first night. | Claude | M | C4, D4, F2 | A new player finishes without opening help. |
| H2 | Juice kit: sounds, haptics, particles, shake; settings for sound and motion. | Claude | M | E2 | Settings persist across reloads. |
| H3 | Saves on the device: slots, unlocks, seeds, action logs for replays. | GPT | M | F1 | Survives a reload. |
| H4 | Stars and unlocks; field-note cards; case files. **(M2)** | Claude + Gemini | M | H3 | — |
| H5 | Achievements, daily seed, share-card image. **(M3)** | Claude + GPT | M | H4 | — |

### I. Research and content (Gemini)

C2 and D2 above are Gemini's M1 research tasks.

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| I3 | Check the blackout model's assumptions for Chinese high-rises: the floor where water pressure is lost, lifts, phone networks, shop opening, payments. | Gemini | M | — | Sourced notes; GPT updates the pack values. |
| I4 | Twenty field-note cards: zh-CN first, about 60 characters each, sourced. **(M2)** | Gemini | M | — | The validator passes. |
| I5 | Eight case files from the incident log, written as collectibles. **(M2)** | Gemini | M | — | Each is linked to a crisis. |
| I6 | Terminology and tone review of the zh-CN strings. | Gemini | S | M1 strings | — |

### J. Quality

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| J1 | Engine tests for every new API, plus property tests for placement. | GPT | M | C3, D3, F1 | — |
| J2 | Browser tests: pack by mouse, touch and keyboard; both segments; a full blackout run. | GPT + Claude | M | M1 UI | They run in CI. |
| J3 | Accessibility pass: every drag or gesture has a button and keyboard path; labels; contrast; reduced motion. | Claude | M | M1 UI | The checklist passes. |
| J4 | Performance pass: bundle size and frame rate. | Claude | S | M1 UI | Within the A4 budgets. |
| J5 | Playtest with five people; fix the top five issues. | Owner + Claude | M | M1 | At least four of five want to play again. |

---

## 7. Milestones and order

| Milestone | Playable result | Exit check |
|---|---|---|
| **M1 "Pack it"** | 街区停电 end to end: closet, fridge and balcony grids; solar and radio segments; living room, closet and balcony scenes; three playable days; debrief with stars; zh-CN. | J5: four of five testers want another run, and a run takes 15 minutes or less. |
| **M2 "Use it, read the odds"** | Kitchen, bathroom and hallway scenes; four more segments; odds desk, quiz and forecasts; 街角只收现款 playable; field notes and case files; sound. | Playtest repeat; calibration badge earned by testers. |
| **M3 "Seasons"** | Three-crisis seasons with signals, cascades and compound crises; more homes and households; traps and ageing; four more segments; achievements, daily seed, share card; English locale. | Average session ≥ 20 minutes for returning players. |
| **M4 "Release"** | Accessibility and performance polish; content expanded from research; release build and landing page. | Release checklist. |

**Order for M1.** Work runs in parallel lanes:

1. **Owner:** A1 and B1.
2. **Claude:**
   - C1 (contract), E1 (art sheet) and B2 (feel prototype, published as a page for the owner to play);
   - then B3, E2, E3, C4–C6, D1, D4, D5, F2, H1 and H2.
3. **GPT:** C3, D3 and F1 against the C1 types; then H3, J1, A3 and A4.
4. **Gemini:** C2, D2 and I3 in parallel from day one.
5. **Together:** J2, J3, J4, then the owner's J5 playtest.

**Critical path:** B1 → C1 → F1 → F2 → J5.

---

## 8. Decisions for the owner

| # | Decision | Recommendation |
|---|---|---|
| D1 | How GPT's slice joins the default branch. | Create `main` from GPT's commit `ebfc169` plus this plan. Make it the default, and have every agent open PRs into it. |
| D2 | Language order. | zh-CN first, English second. The slice, the proposal and the setting are Chinese. |
| D3 | Tech stack. | Keep React + Vite with the single-file offline build. Quick feel prototypes come first as standalone pages. |
| D4 | Ownership of `frontend/`. | Claude leads what the player sees and touches. GPT keeps the app shell, session, build and tests. Both review each other's PRs. |
| D5 | Honesty about frequency. | Game crises are compressed and more frequent than real life, and the game says so. Real-world odds are shown separately, with dates. |
| D6 | Art. | Code-drawn vector scenes for M1–M2. Revisit raster art, with licence and provenance, after M1. |
| D7 | M1 scope. | Exactly as listed in §7. Anything else waits. Start the scene system (2.3) early, because 2.1 and 2.2 need a stage. |

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| Too many mini-games, none polished | Two in M1. Each must pass a "want to retry" check in testing before the next one starts. |
| Drag and drop on phones and for keyboard users | Tap-to-place, a keyboard path and "Tidy up" from day one. |
| Realism versus fun disputes | Rule 4: real mechanics, game pacing. Gemini flags safety-critical facts; the owner arbitrates. |
| Art consistency without an artist | One style sheet, a small palette, shared drawing components. |
| Market numbers read as facts, or as predictions about the game | Labels with source and date; "crowd forecast, not a fact" wording; never used as dice. |
| Four agents drifting apart | One integration branch, contract first, CI on every PR, reviews. |
| Bundle size and frame rate | CI budgets; SVG scenes; segments loaded on demand. |

---

## 10. Prediction-market snapshot, 2026-11-30

**Source:** collected through the public read-only APIs at 11:37 UTC. All values with links, ids for refresh, and domain mapping are in [`content/reference/market-snapshot-2026-11-30.json`](../content/reference/market-snapshot-2026-11-30.json).

**How the prices were read:**
- Kalshi: the bid/ask midpoint.
- Polymarket: the listed Yes price.
- Manifold: the market probability, in play money.

**The game uses these only** for the odds desk, the quiz, the debrief contrast and trend-signal flavour text. They are never dice, and never a forecast for a player's city.

**AI trajectory** (the backdrop of the plateau, steady and fast worlds)

| Question | Platform | Probability | Liquidity |
|---|---|---|---|
| Any company achieves AGI before 2028 (Kalshi's rules) | Kalshi | 53.5% | $37K traded |
| OpenAI achieves AGI before 2028 | Kalshi | 42.8% (bid 40 / ask 45.7) | $315K |
| OpenAI achieves AGI before 2030 | Kalshi | 66.9% | $212K |
| OpenAI announces AGI before 2027 | Polymarket | 6.5% | $431K |
| AGI before 2028 (creator's definition) | Manifold | 32.2% | 355 traders |
| AGI before 2030 | Manifold | 52.0% | 355 traders |

**Warning shots and incidents**

| Question | Platform | Probability | Liquidity |
|---|---|---|---|
| AI incident causing $1B in losses or 100 deaths, by end of 2026 / 2027 / 2028 / 2030 | Manifold | 6% / 35.8% / 38.5% / 50.6% | 81 traders |
| A major company seriously damaged by an AI agent in 2026 | Manifold | 12.2% | 52 traders |
| A major AI lab reports model weights stolen in a cyberattack, before 2027 | Manifold | 16.8% | 45 traders |
| A major US blackout caused by a cyberattack, by 2027 (domain I) | Manifold | 7.0% | 49 traders |

**Health (domain III)**

| Question | Platform | Probability | Liquidity |
|---|---|---|---|
| New pandemic in 2026 | Polymarket / Kalshi | 1.5% / 1.5% | $1.33M / $1.07M |
| New pandemic before 2028 | Polymarket / Kalshi | 9.0% / 19.5% | $44K / $15K |
| WHO declares an H5N1 pandemic before 2030 | Manifold | 15.0% | 73 traders |

**Fraud (domain IV)**

| Question | Platform | Probability | Liquidity |
|---|---|---|---|
| Instant deepfakes of anyone, by the end of 2027 | Manifold | 78.1% | 509 traders |

**Money and jobs (domain V)**

| Question | Platform | Probability | Liquidity |
|---|---|---|---|
| US recession in 2027 | Kalshi / Polymarket | 25.5% / 35.0% | $1.16M / $43K |
| AI pushes US unemployment above 10% before 2030 | Manifold | 26.6% | 178 traders |
| A visible AI-driven break in US economic trend lines, by 2028 | Manifold | 30.2% | 673 traders |
| More white-collar layoffs in 2026 than in 2025 | Kalshi | 27.5% | $64K |

**Institutions responding** (debrief flavour)

| Question | Platform | Probability | Liquidity |
|---|---|---|---|
| US enacts an AI safety bill before 2027 | Polymarket | 7.0% | $213K |
| AI biosecurity safeguards become US law before 2027 | Kalshi | 34.5% | $4.9K (thin) |
| US creates a national AI regulator before 2028 | Kalshi | 41.5% | $619 (very thin) |

**What these numbers already teach**, as quiz material:
- **The annual base rate.** A new pandemic in any given year is priced at about 1–2%.
- **Definitions drive the number.** "AGI before 2028" ranges from 32% to 54% depending on whose definition resolves it.
- **Thin markets disagree.** "New pandemic before 2028" is 9% on Polymarket but 19.5% on Kalshi. "US recession in 2027" is 25.5% on the deeper Kalshi market but 35% on Polymarket.

**Gaps:**
- **No China-specific markets.** No liquid markets were found on household-level risks in Chinese cities. Most questions concern the United States or the world, so they are directional references only.
- **Metaculus is blocked.** It refuses automated access (HTTP 403). Four Metaculus forecasts seen in search results wait in the snapshot's `manualQueue` for a hand check, so this plan quotes none of them as current.

---

## Appendix: hand-off notes

**For GPT (Codex)**

1. Read §4 and §6 of this plan.
2. Your M1 tasks are A3, A4, C3, D3, F1, H3 and J1, plus J2 together with Claude.
3. Rules:
   - Keep `simulate()` and the existing 13 tests green.
   - Every contract change is additive and starts from Claude's C1 types.
   - Branch from the integration branch chosen in D1 and open a PR.
   - No outcome logic in the frontend; no real-time input in the engine.

**For Gemini**

1. Your M1 tasks are C2, D2 and I3. Then I4, I5 and the monthly G3 refresh.
2. Deliver sourced tables. Until GPT extends the schema, put them as Markdown in `research/notes/`. The validator only reads JSON, so Markdown there is safe.
3. Flag every safety-critical claim (fuel, electricity, water treatment, health) for review.
4. Write zh-CN first.
