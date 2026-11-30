# Brief for GPT (Codex): M1 engine work

Paste this brief into GPT, or point Codex at the repository. It is self-contained.

---

## Context

Your v0.2 slice, "灯灭之后" ("After the lights go out"), is now on `main`. It is the base of the game: engine, content pack, React frontend, offline build, 13 passing tests. Thank you; it's solid work.

The owner has approved a new direction, **game-like mechanics, hardcore reality** (`docs/PLAN-v0.3-game-first.md`):
- **What changes:** how a run plays. The player packs real storage spaces as inventory grids, does short hands-on setups (aiming a solar panel, tuning a radio), and lives the crisis on a real clock through a light day loop:
  - one morning plan of up to three tasks;
  - at most two interruptions;
  - an evening card.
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

**Containers** (in cells):

| Container | Grid | Accepts | Load limits |
|---|---|---|---|
| Closet top shelf | 8×2 | general | 8 kg |
| Closet middle shelf | 8×2 | general | 15 kg |
| Closet bottom shelf | 8×2 | general | 40 kg |
| Fridge | 4×5 | cold | — |
| Balcony | 6×4 | fixed, hazard, solar | — |
| Wallet | 4×1 | valuables | — |

**Spots:** three balcony spots, each with a `shadeByHour`:
- east end: the laundry rack shades it in the morning;
- middle;
- west end: the neighbouring tower shades it after 15:00.

**Items with footprints:**

| Item | Footprint | Weight |
|---|---|---|
| 1.5 L × 12 water case | 3×2 | 18.5 kg |
| Folded 10 L container | 1×1 | — |
| Self-heating rice ×6 | 2×1, stack 2 | — |
| Canned food | 2×1 | — |
| 500 Wh power station | 2×2 | 6 kg |
| 200 W folding panel | 3×1, rotatable, slot `flat`/`solar` | 6 kg |
| Headlamp | 1×1 | — |
| Crank radio | 1×1 | — |
| Power bank | 1×1 | — |
| Sanitation kit | 2×1 | — |
| Cash envelope | 1×1, slot `valuables` | — |
| *Trap:* 80,000 mAh bargain power bank | 1×1 | — |
| *Trap:* 40 cases of water | 6×3 | — |

**Interactions:**
- `INT-solar-setup`, model `solar`;
- `INT-radio-tune`, model `radio`;
- plus two radio stations: a local FM news station and a national MW station, with bulletin times.

**Tasks:** fetch water at the gate; queue at the shop with cash; check on Grandma (6F); listen to the noon bulletin; cook on the gas hob; help Old Song (17F) carry water; rest through the hottest hours; fill the bathtub (only in the first hour, while pressure lasts).

**House rules:**
- water: normal 6, careful 4, minimum 3 L per person per day (provisional);
- plan-for-days options: 1, 3 and 7.

**People:** Zhou (property), Chen (grid worker), Old Song (17F), Fang (9F, nurse), A-Jie (3F), Wang (shop), Grandma (6F).

**A `ScenarioScript` for 盛夏停电**, following the sketch in plan §5:
- T0 at 19:40 in July;
- the timeline: power; water above floor 6 lost within about 60 min; telecoms degraded after 1–4 h; payments; restoration on day 3 drawn from a distribution;
- three to four interruptions: the tap running dry, a knock from Chen about Grandma, a group-chat rumour about the tap water, the smell of smoke from 11F;
- facts and messages on several channels, including one false rumour;
- the aftermath summary.

### 2. C3: placement

**`checkPlacements`:**
- **Grids:** each container is its own grid; `rotated` swaps `w` and `h`.
- **Container kinds:** an item's `slots` (default `['general']`) must meet the container's `accepts`.
- **Weight:**
  - `maxKgPerRow` is indexed from the top row. An item spanning several rows spreads its weight equally across them.
  - `maxKg` caps the whole container.
- **Units:**
  - Each placement holds `units` (default 1), never more than `footprint.stack`.
  - Units in `loadout.items` without a placement are `unplaced`.
- **Output:** report issues with codes and per-container usage. Under 2 ms for 50 units.

**`autoPack`:** deterministic.
1. Sort by weight descending, then area descending.
2. Place heavy items in the lowest rows first, first fit, trying rotation where allowed.
3. Use the seed only to break ties.
4. Return placements for everything that fits.

**Tests:** overlap, bounds, rotation, container kinds, row and container weight, stack limits, determinism, a property test (accepted placements never overlap).

### 3. D3: interaction models (`previewInteraction`)

**Solar**
- **Inputs:** `spotId`, `tiltDeg`, `azimuthDeg`, `unfolded`, `port` (`solar_in` | `usb_c` | `ac_out`), `secured`.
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

**Radio**
- **Inputs:** `band`, `frequency`, `antenna` (`extended` | `retracted`), `position` (`window` | `room` | `bathroom`), `orientationDeg` (MW), `nearInverter`.
- **Model:** the station's strength × band match × tuning error (FM ±0.1 MHz, MW ±4.5 kHz) × antenna, position and orientation factors × a night boost for MW × interference.
- **Output:** a 0..1 signal.
- **Failures:** `WRONG_BAND`, `MISTUNED`, `WEAK_SIGNAL`, `INVERTER_NOISE`, `NO_POWER`.

**Tests:** boundaries (sun below the horizon, full shade, wrong port), monotonic responses, and the preview equalling the simulation's hourly yield.

### 4. F1, K1, F5 and O4: the clocked run (`startRun`, `dayOptions`, `planDay`, `answer`, `finishRun`)

**Clock and timeline**
- A minute clock from T0; negative minutes are the warning, if the script has one. Day 0 is the short "hours before" plan with at most two tasks.
- At `startRun`, draw every timeline distribution from the seed. `floors` limits a change to part of the building.

**The day loop**
- **Planning.** Waking minutes come from `tuning.dayLoop`; default 06:00–22:00, with 3 tasks and 2 interruptions.
  - Fixed-time tasks go to their time; the rest run in the order given, each with a drawn duration.
  - A task that can't finish before the evening is `too_late`.
  - `dayOptions` reports availability with a `whyNot`.
- **Routines** run hourly from the house rules: water by the ration, meals, medicine, sleep at night. They draw on real stock.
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
- The clock only moves forward.
- No more than the interruption limit per day.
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
