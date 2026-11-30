# Brief for GPT (Codex): M1 engine work

Paste this brief into GPT, or point Codex at the repository. It is self-contained.

---

## Context

Your v0.2 slice, "灯灭之后" ("After the lights go out"), is now on `main`. It is the base of the game: engine, content pack, React frontend, offline build, 13 passing tests. Thank you; it's solid work.

The owner has approved a new direction, **game-like mechanics, hardcore reality** (`docs/PLAN-v0.3-game-first.md`):
- **What changes:** how a run plays.
  - **Play the same night twice.** The first run is a cold open with what a typical family already has. After the debrief, the player shops with a real budget and replays the same night (same seed), then compares the two runs.
  - **Items are shown, not packed.** Items sit on shelves for display and interaction. There is no packing puzzle; capacity stays the v0.2 litre check. Where an item is kept matters in one realistic case: a light on the door hook is in your hand at 19:40.
  - **Hands-on moments** at the dramatic beat: find a light, catch the water as the pressure falls, tune the radio at bulletin time, set up the solar panel as a morning task.
  - **A real clock with a light day loop:**
    - one morning plan of up to three tasks, each played as a short scene with a person and one trade-off;
    - at most two interruptions;
    - an evening family scene.
- **What stays:** the engine stays pure, deterministic and sourced. Every number comes from content with source IDs.

**Read first:**
1. `docs/PLAN-v0.3-game-first.md`:
   - §2 (the two-layer rule);
   - §3 (realism charter);
   - §4.3 (the day loop);
   - §5 (the M1 scenario sketch);
   - §7 (interaction specifications);
   - §8 (architecture);
   - §10 (your tasks).
2. `schema/game-contract.ts`, the **v0.3 section at the end**: the types and `EngineV03`. Every v0.2 type and method is unchanged; new fields are optional.

## How to work

- **Branching.** Branch from `main` (for example `gpt/v03-engine`) and open pull requests into `main`. Small PRs, each green.
- **Keep v0.2 working.** `simulate()`, `checkPlan`, `coverage`, `suggest`, `stressTest`, `shoppingList` and all 13 existing tests stay green. Export `engine` typed as `EngineV03`.
- **Purity.** No DOM, network, storage or wall clock in the engine. Same request, setups, plans and answers → same result.
- **No magic numbers.**
  - Every model parameter, duration and threshold comes from content.
  - Until research lands, put provisional values in `engine/fixtures/m1-provisional.ts` with `sourceIds: ['PROVISIONAL']`. The shipping pack must not depend on them.
  - Gemini's research notes (`research/notes/W*.md`) replace them later.
- **Contract changes.** If the contract blocks you, change `schema/game-contract.ts` additively in its own PR, explain why, and bump nothing beyond 0.3.x. Claude reviews it.
- **Frontend.** Claude leads what the player sees and touches. You keep the app shell, session, build and tests. Don't put outcome logic in the UI.

## Tasks, in order

### 1. Fixtures (do first; it unblocks everything)

`engine/fixtures/m1-provisional.ts` extends the demo pack with everything below, all marked provisional.

**The home:**
- `HomeDef` `HOME-qihe-t3-14f`:
  - 14th floor, latitude about 30°N;
  - features: balcony, gas hob, bathtub, floor drains, booster-pumped water, roof tank, lift.

**Keep spots** (`KeepSpotDef`):

| Keep spot | Reachable in the dark | Notes |
|---|---|---|
| `KEEP-door-hook` | yes | A light kept here is in your hand at T0 |
| `KEEP-bedside` | yes | |
| `KEEP-closet` | no | The default when `Loadout.keepAt` doesn't say |
| `KEEP-freezer` | no | Ice packs only work if they were frozen here |

**Starting items** (`HomeDef.startingItems`, the cold open): what a typical family here already has.
- A cheap torch with an old battery, a few candles, a lighter.
- Instant noodles, a 6 × 550 ml case of bottled water, one 5 L jug.
- A 10,000 mAh power bank at about half charge.
- No radio, no buckets, no stored cash.

Gemini's W7 replaces these with sourced values.

**Spots:** three balcony spots, each with a `shadeByHour`:
- east end: the laundry rack shades it in the morning;
- middle;
- west end: the neighbouring tower shades it after 15:00.

**Items** (`ItemDef` with `volumeL` for the v0.2 litre check; v0.3 adds `priceBand`, `keepSpots` and `interactionIds`):
- water: a 1.5 L × 12 case, a folded 10 L container, two 10 L buckets;
- food: self-heating rice × 6, canned food;
- power: a 500 Wh power station, a 200 W folding panel, a power bank;
- light: a headlamp (may be kept at `KEEP-door-hook`);
- comms: a crank radio;
- cooling: a cool bag with ice packs (kept at `KEEP-freezer`) for Grandma's insulin;
- sanitation kit; a cash envelope;
- *traps:* an "80,000 mAh" bargain power bank, and 40 cases of water (fails the litre check).

**Interactions:**
- `INT-find-light`, model `find_light`;
- `INT-water-catch`, model `water_catch`;
- `INT-radio-tune`, model `radio`;
- `INT-solar-setup`, model `solar`;
- plus two radio stations: a local FM news station and a national MW station, with bulletin times.

**Tasks:**
- Task scenes with a person and one trade-off (`personId` plus two or three `options`):
  - check on Grandma (6F);
  - queue at the corner shop with cash;
  - fetch water at the gate;
  - help Old Song (17F) carry water.
- Moment tasks (`interactionId`): set up the solar panel; listen to the noon bulletin.
- Plain tasks: cook on the gas hob; rest through the hottest hours.

**House rules:**
- water, for drinking and cooking: normal 3, careful 2.5, minimum 2 L per person per day (provisional, as in the feel prototype). Hygiene draws on utility water first;
- plan-for-days options: 1, 3 and 7.

**People:** Zhou (property), Chen (grid worker), Old Song (17F), Fang (9F, nurse), A-Jie (3F), Wang (shop), Grandma (6F).

**A `ScenarioScript` for 盛夏停电**, following the sketch in plan §5:
- T0 at 19:40 in July;
- the timeline: power; booster pressure above floor 6 starts falling at about T0 + 12 min and is gone within about an hour; telecoms degraded after 1–4 h; payments; restoration on day 3 drawn from a distribution;
- moments: find a light at T0, catch the water at about 19:52, the radio at the 21:00 bulletin;
- three to four interruptions: a knock from Chen about Grandma, a group-chat rumour about the tap water, the smell of smoke from 11F;
- facts and messages on several channels, including one false rumour;
- the aftermath summary.

### 2. C3: keep spots and starting items (small)

There is no grid and no placement check. Storage capacity stays the v0.2 litre check (`OVER_STORAGE`), unchanged.

**Keep spots:**
- `Loadout.keepAt` maps an item id to a `KeepSpotDef` id. Absent means `KEEP-closet`.
- `checkPlan` rejects a keep spot the item doesn't allow (`ItemDef.keepSpots`). Reuse `LOADOUT_INVALID`.
- At T0, a light counts as in hand only if it is kept at a spot with `reachableInDark`. Otherwise the run pauses on the `INT-find-light` moment.
- Ice packs only cool if they were kept at `KEEP-freezer` before T0.

**Starting items:**
- `HomeDef.startingItems` is the cold open's loadout. The frontend passes it as `request.loadout` for the first run.
- Bought items add to it in the replay. Spend and the budget check count only the units above the starting items of the profile's home (`profile.home.homeId`). Starting items still take closet space.

**Tests:**
- A headlamp at `KEEP-door-hook` means no find-light moment.
- The same headlamp in the closet brings the moment back.
- Ice packs outside the freezer don't protect the insulin.
- A disallowed keep spot is rejected.
- Starting items cost nothing; bought units do.
- The litre check is unchanged.

### 3. D3: interaction models (`previewInteraction`)

A moment is real-time in the frontend, but the engine never handles real-time input.
- The frontend records what the player did as a `SetupRecord`, with actions timed in seconds into the moment.
- The engine turns the seconds into game minutes with a content parameter (`gameMinutesPerSecond`) and computes the outcome.
- The live meter calls `previewInteraction` with the inputs so far; `perform` uses the same function for the result.

**Find a light** (`find_light`, at T0)
- **Applies** only if no light is kept at a spot with `reachableInDark`. Otherwise there is no prompt: the light is in hand.
- **Inputs:** `itemId` (the light picked up; absent = the phone's torch), `searchS` (seconds spent sweeping the beam).
- **Output:** minutes in the dark (`unit: 'min'`). `quality` is how usable the light is: a hands-free headlamp is best, a phone torch worst.
- **Failures:**
  - `DIM_BATTERY` (the cheap torch's old battery: fewer `lightHours`);
  - `OPEN_FLAME` (candles: a fire-risk flag for the night, which the smoke interruption can use);
  - `PHONE_DRAIN` (the phone torch drains the household's only working phone).

**Catch the water** (`water_catch`, as booster pressure falls)
- **Inputs:**
  - `stopper` (boolean: the tub is plugged);
  - `tubOpenAtS` and `kitchenOpenAtS` (seconds into the moment, −1 = never). The kitchen needs a second adult at home.
- **Pressure:** p(t) falls from 1 to 0 between the script's drawn start and end for the home's floor.
- **Flows:** tap litres per minute × p(t), from params (`tubLpm`, `kitchenLpm`).
- **Limits:**
  - Kitchen water is **drinking water**, capped by the free capacity of the household's containers: `ItemProvides.containerL` plus pots and kettles (`householdPotsL`).
  - Tub water is **utility water** for flushing and washing, capped by `tubL`, and zero without the stopper.
  - Containers, not flow, should be the limit for a household that acts in time.
- **Output:** total litres, with `parts: { drinkingL, utilityL }`.
- **Failures:** `NO_STOPPER`, `CONTAINERS_FULL`, `PRESSURE_GONE`, `NO_HELPER`.
- **In the run:** drinking litres join the water stock. Utility litres form a separate pool that covers hygiene (`waterHygieneLPerDay`) before any drinking water is used for it.

**Solar** (a morning task with `interactionId`)
- **Inputs:** `spotId`, `port` (`solar_in` | `usb_c` | `ac_out`), `secured`. Optional: `tiltDeg` (default: the kickstand angle from params), `azimuthDeg` (default: the spot's `facingDeg`), `unfolded` (default true).
- **Sun:** position from standard solar geometry (declination, hour angle) for the home's latitude, the month and the minute of day.
- **Plane-of-array irradiance:**
  - beam × cos(incidence) × (1 − shade(spot, hour));
  - plus diffuse × (1 + cos tilt) / 2.
- **Output:** watts = ratedW × POA / 1000 × realWorldFactor × temperature factor × (unfolded ? 1 : foldedShare) × (port is `solar_in` ? 1 : 0).
- **Failures:**
  - `PARTIAL_SHADE` (shade > 0.2 now);
  - `WRONG_PORT`;
  - `NOT_UNFOLDED`;
  - `NOT_SECURED` (a safety risk in the simulation, not a loss of output);
  - `OVER_VOLTAGE` (only if a series option exists).
- **Parameters:** names are yours to choose, for example `ratedW`, `realWorldFactor`, `tempCoeffPerC`, `cellTempRiseC`, `foldedShare`, `beamClearWm2`, `diffuseWm2`.
- **Simulation:** the daily yield integrates the same function hour by hour, with the weather variant's cloud factor.

**Radio** (at bulletin time; applies only with a radio on hand)
- **Inputs:** `band`, `frequency`, `antenna` (`extended` | `retracted`), `position` (`window` | `room` | `bathroom`), `orientationDeg` (MW), `nearInverter`, `crankedS`, `settledAtS` (the second of the player's last change).
- **Model:** the station's strength × band match × tuning error (FM ±0.1 MHz, MW ±4.5 kHz) × antenna, position and orientation factors × a night boost for MW × interference.
- **Output:** a 0..1 signal. With `perform`: if the final signal clears the threshold (a param), the bulletin's messages that air after `settledAtS` are delivered to the knowledge model; earlier ones are missed.
- **Failures:** `WRONG_BAND`, `MISTUNED`, `WEAK_SIGNAL`, `INVERTER_NOISE`, `NO_POWER`.

**Tests:**
- Boundaries: the sun below the horizon, full shade, the wrong port; the pressure already gone; no containers; no stopper.
- Monotonic responses: acting earlier never catches less water; a closer frequency never gives a weaker signal.
- The preview equals the simulation: the panel's hourly yield, the litres caught.
- A headlamp kept on the door hook skips the find-light moment.

### 4. F1, K1, F5 and O4: the clocked run (`startRun`, `dayOptions`, `planDay`, `answer`, `perform`, `finishRun`)

**Clock and timeline**
- A minute clock from T0; negative minutes are the warning, if the script has one. Day 0 is the short "hours before" plan with at most two tasks.
- At `startRun`, draw every timeline distribution from the seed. `floors` limits a change to part of the building.
- **The first evening.** M1 starts at 19:40, so the first plan is empty: `planDay` with no tasks plays the evening and its moments.

**Same night, twice**
- Draw everything about the world from the seed alone: the timeline, message minutes, task durations, interruption windows and risk rolls.
- Never let the loadout or earlier choices shift the random stream. Use a separate stream per draw site, keyed by the seed and a stable label (for example `seed + ':task:TASK-fetch-water-gate:day2'`).
- Then the cold open and the prepared replay meet the same night, and the debrief compares them fairly.

**Prompts** pause the clock (`DayProgress.prompt`, `RunState.pendingPrompt`):
- `task`: a task with `options` starts. It plays as a scene with its person; `answer` applies the chosen option's effects and minutes.
- `interrupt`: as below; `answer` resumes.
- `moment`: a script moment at its drawn minute, or a task with `interactionId`; `perform(record)` applies the model's result and resumes.
- A moment whose model doesn't apply (a light already in hand, no radio) is skipped with a beat, not a prompt.
- Answers and setups are recorded in `RunState.inputs` for replay.

**The day loop**
- **Planning.** Waking minutes come from `tuning.dayLoop`; default 06:00–22:00, with 3 tasks and 2 interruptions.
  - Fixed-time tasks go to their time; the rest run in the order given, each with a drawn duration.
  - A task that can't finish before the evening is `too_late`.
  - `dayOptions` reports availability with a `whyNot`.
- **Routines** run hourly from the house rules: water by the ration (utility water first for hygiene), meals, medicine, sleep at night. They draw on real stock.
- **Interruptions**
  - Candidates: those whose window meets the day and whose `when` holds.
  - The highest `priority` fire, up to the daily limit. The rest become beats on the evening card.
  - The clock pauses at an interruption. `answer` applies the chosen option and resumes.
- **The evening** at 22:00 returns an `EveningSummary`. The night runs when the next `planDay` call arrives.

**K1: knowledge**
- **Delivery.** A message arrives at its drawn minute only if its `needs` hold at that minute:
  - network up;
  - radio tuned during a listening task or a bulletin routine;
  - the household at home or in the lobby.

  Otherwise it is missed. Document the rule.
- **House rule `info`:**
  - `followGroup` acts on group-chat claims;
  - `verifyFirst` waits for a second channel or a check;
  - `officialOnly` ignores unofficial channels.
- **Timelines:** keep `known` up to date, and produce `truthTimeline` and `knowledgeTimeline`.

**F5: bodies and people**
- **Members** are updated hourly, with every threshold coming from content and no clinical claims:
  - indoor temperature drifts towards outdoor plus solar gain when the air conditioning is off;
  - thermal stress and hydration follow from the conditions and the ration;
  - fatigue comes from stairs and carrying;
  - sleep debt comes from hot nights.
- **People:** availability windows; relationships change with tasks and answers.
- **Grandma's insulin:** at risk if the fridge has been off past the content threshold without a cooling item.

**O4: forecast**
- `forecast` compares `planForDays` with the actual day power returned to the home.
- The tolerance for `about_right` comes from content (provisional ±0.5 day).

**`finishRun`**
- Aggregates into the v0.2 `RunResult` shape (one `DayLog` per day) plus the `ClockedRunResult` fields.
- For the M1 fixture, a run of empty plans should agree with `simulate()` on outcome and first failure. Document any intentional difference.

**Tests**
- The same inputs give an identical state (replay).
- The same seed with a different loadout gives the same timeline, message minutes and interruption windows.
- The clock only moves forward.
- No more than the interruption limit per day.
- `answer` refuses a prompt that isn't pending, and `perform` refuses a record for the wrong interaction.
- A message is never known before it is delivered.
- Threshold edges.
- Performance: `planDay` for an M1 day takes under 5 ms.

### 5. H3: saves

- `RunState` serialises to JSON.
- One autosave per run (ironman). A checkpoint at each evening.
- Replay from the request plus `inputs` reproduces the state exactly (test it).

### 6. A3 and A4: CI and budgets

- **The workflow:** `.github/workflows/ci.yml` runs on pull requests and on pushes to `main`: `npm ci`, `npm run validate`, `npm run check:contract`, `npm run check:demo`, `npm test`, `npm run build`, and the browser smoke test.
- **The build fails if:**
  - `dist/index.html` exceeds 1.5 MB;
  - the engine performance tests exceed their limits.

## Done means

- Each task's PR is green in CI, with tests for every new API.
- `engine/README.md` documents the models, their parameters and the provisional values still to be replaced.
- Tell the owner which provisional values matter most, so Gemini can prioritise them.
