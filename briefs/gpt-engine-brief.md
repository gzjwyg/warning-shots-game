# Brief for GPT: simulation engine

> **v0.2 brief, superseded for new work on 30 Nov 2026.**
> - This brief produced the tested slice on `engine/zh-household-demo`.
> - New engine work comes from [the v0.3 plan](../docs/PLAN-v0.3-game-first.md) (game-like mechanics, hardcore reality):
>   - §3: the realism charter;
>   - §8: contract additions;
>   - §10: your tasks C3, D3, F1, K1, F5, O4, H3, J1, A3, A4 and J2;
>   - the appendix.
> - Everything here about purity, determinism and tests still applies.
> - **Start with [`gpt-m1-engine.md`](gpt-m1-engine.md)**, the self-contained M1 brief.

Paste this brief into GPT (or point Codex at the repository) together with the files listed in "Read first". It is self-contained.

---

## Your role

You build the **simulation engine** for **Personal Customized Realistic Shelter** (working title), an educational browser game.

**How the game works:**

1. Players enter their budget, home, storage space and household.
2. They plan purchases of emergency supplies (water, food, water purifiers, solar panels, masks and more) and set household strategies.
3. They run a chosen or random disaster scenario, mostly AI "warning shot" scenarios such as an AI-driven cyberattack on the power grid.
4. The simulation shows, day by day, whether the plan would really get the household through.
5. Short notes about AI and rational thinking appear along the way.

**Who does what.** Three AI collaborators share the repository, and a human owner merges all work:

- **Gemini:** all research and specific data in `research/` (items and prices, consumption standards, scenario timelines, tidbits).
- **You (GPT):** the engine in `engine/`.
- **Claude:** the contracts in `schema/`, content packs in `content/` and the frontend in `frontend/`.

The frontend imports your package and calls only the `Engine` interface.

## Read first

1. `schema/game-contract.ts`. **Binding.** Implement the `Engine` interface exactly, and import its types instead of copying them.
2. `docs/FRAMEWORK.md`, especially §5 (game design) and §6 (architecture).

## What to build

- **Package:** in `engine/`, named `@shelter/engine`. TypeScript in strict mode, ES2022 modules, **zero runtime dependencies**, tests in Vitest.
- **Exports:** `engine: Engine`.
- **Workspace:** add `"workspaces": ["engine"]` to the root `package.json`.
- **Scripts:**
  - `npm run test -w engine`
  - `npm run sim -w engine -- --profile <file> --scenario SCN-grid-down --seed abc`, which prints a readable day log.
  - `npm run stress -w engine -- --profile <file> --runs 500`, which prints a stress report.
- **`engine/README.md`:** a usage example, every model constant you introduced, and a **Decisions** section for anything the contract leaves open.

## Non-negotiables

1. **Pure and deterministic.**
   - Same inputs, same outputs; never mutate inputs.
   - All randomness comes from seeded PRNGs (for example sfc32 seeded by hashing `seed` and a stream name).
   - Keep separate streams for the scenario roll, random events and the stress test, so that changing a loadout never changes which events happen.
   - No `Math.random`, `Date.now` or I/O. `shoppingList` receives `today` as an argument.
2. **Data-driven.**
   - Every quantity comes from `content.standards`, `content.items` or `content.scenarios`.
   - Design constants come from `content.tuning`.
   - No scenario-specific code paths.
3. **Codes, not prose.** Return `LogCode`s and numbers; the frontend writes the sentences.
4. **Fast:**
   - `checkPlan` and `coverage`: under 2 ms each (they run on every click in the planner).
   - `simulate`: under 5 ms for 30 days.
   - `stressTest`: 500 runs in under 2 s in a browser.
5. **No UI, network or storage code.**

## Simulation rules v0.2

These are the defaults. Where a detail is open, choose the simplest behaviour that passes the tests and record it under Decisions.

**Units:**

| Need | Unit |
|---|---|
| Water | litres |
| Food | kcal |
| Power | Wh |
| Air | person-days of protection |
| Medical | member-days |
| Sanitation | person-days |
| Thermal | a 0–3 capability score compared with a daily requirement |
| Information | yes/no per day |
| Cash | currency |

`daysLeft` in `DayLog` converts each stock into days of need, so needs can be compared.

### checkPlan

1. **Totals.** Sum cost (item price × region multiplier, or a regional override, × quantity), volume, weight, and totals by category.
2. **Warnings:**
   - `OVER_BUDGET` and `OVER_STORAGE`.
   - `REQUIREMENT_UNMET`:
     - `balcony_or_yard_or_roof` or `outdoor_space` when `home.outdoor` is empty;
     - `own_home` when the player rents.
   - `EXPIRES_IN_HORIZON`: shelf life shorter than `tuning.planHorizonMonths`.
   - `NO_WATER_STORED`.
   - `TREATMENT_MISSES_CHEMICALS`: there is treatment, but no stored water and no treatment for chemicals.
   - `MEDICATION_NOT_COVERED`: a member needs medication and nothing provides `medicalDays`.
   - `COLD_CHAIN_GAP`: refrigerated medication with neither cold storage nor enough power for the fridge.
   - `NEEDS_COOKING_WITHOUT_STOVE`.
   - `GENERATOR_PLACEMENT_UNSAFE`: a generator without the `outdoors` strategy option or no outdoor space.
   - `MASK_FIT_CHILDREN`: masks owned and the household has children.

### coverage

- **Daily need.** Compute it with every public system down:
  - water: drink and cook by age, plus hygiene, times the hot-climate multiplier if `climate === 'hot'`, plus pets;
  - kcal: by age, plus pets;
  - power: phones × members aged teen and up, plus lighting, medical devices and the fridge (if refrigerated medication);
  - air: one person-day per member;
  - medical: members with medication needs;
  - sanitation: one person-day per member;
  - thermal, information and cash: as defined in Decisions.
- **Days covered.** Stock ÷ daily need, after strategy multipliers.
- **Water** counts stored water only, unless the profile has `well_or_spring`; then treatment capacity counts too.
- **Power.** If solar is usable (outdoor space, panel owned) and daily yield at `mixed` sun covers the essential load, add `power` to `sustained`.
- **`limiting`** is the need with the fewest days, ignoring `null` and `sustained`.

### rollScenario

1. **Pick the scenario.** Use the explicit id, or draw at random using `randomWeight[world ?? 'steady']` among the region's `scenarioIds`.
2. **Pick the variant** by weight.
3. **Duration:** draw from the triangular distribution (min, mode, max) and round.
4. **System states for each day:** start from `normal`, then apply timeline phases in order (`'end'` means the last day). Later phases override earlier ones.
5. **Scripted events:** place each on a seeded day between `dayMin` and `dayMax`.
6. **Random events:** roll each day with `probabilityPerDay` on the event stream.

### simulate: one step per day

1. **Systems.** Read today's states.

2. **Needs.** As in coverage. The strategy's `waterUseMultiplier` applies from day 0 or from the first day tap water fails.

3. **Water:**
   - **Tap available:** `water_supply !== 'down'` and not (`home.floor ≥ standards.highRisePressureLossFloor` and `power === 'down'`).
   - **Tap safe:** `water_safety === 'normal'`. If tap water is available and safe, the need is met and stored water is untouched.
   - **`water_safety === 'boil'`:** treat tap water with items that treat bacteria, protozoa and viruses, or by boiling (needs cooking fuel), up to their daily throughput and remaining capacity. Cover the rest from storage.
   - **`chemical`:** only stored water, or treatment that lists `chemicals`.
   - **No tap:** stored water. Treatment counts only with a raw water source (`well_or_spring`).

4. **Food:**
   - On the first day of a power outage, perishables cover part of the day: `fridgeSafeHoursWithoutPower / 24` of one day's kcal.
   - A `full_freezer` asset covers up to `freezerSafeHoursWithoutPower / 24` more days.
   - Then pantry stock, eating no-cook food first when there is no way to cook. Food that needs cooking uses cooking fuel.
   - Then shops, if `stores !== 'down'` and the household can pay (card payments not down, or enough cash). When stores are `degraded`, buy at most `tuning.stores.degradedDaysOfNeedPerTrip` days of need, at `crisisPriceMultiplier`.

5. **Power:**
   - When the grid is up, needs are met and batteries recharge.
   - When it is down, the supply is battery charge plus solar (`solarWp × standards.solarYieldWhPerWp[weather.sun]`, only with outdoor space) plus any generator (fuel hours × W, with a carbon-monoxide risk event if placement is unsafe).
   - Allocate in the strategy's power-priority order.

6. **Air.** When `air_quality` is not `normal`, use up masks that protect against that hazard. A purifier running on power removes `tuning.purifierIndoorShare` of the mask need.

7. **Medical:**
   - Members with medication use one medical day each per day.
   - Refrigerated medication also needs cold: fridge power or `coldStorageHours`.
   - A gap counts toward `daysToCritical.medication`.

8. **Thermal.** Heating fails when it is electric or district and the power is down. Cooling fails when the power is down. If the weather is `heat` or `cold` and capability does not meet the requirement, count stress days, weighted for infants, older adults and members with limited mobility.

9. **Sanitation.** When `water_supply === 'down'`, use up sanitation person-days.

10. **Information.** When telecom is degraded or down, a broadcast radio meets it; otherwise phones meet it if they have power. Without information, misinformation events are not mitigated.

11. **Events.** Apply event effects, or the mitigation effects if a mitigation applies (item owned, strategy option chosen, or asset present).

12. **Health and morale.**
    - A day counts toward critical when a need's met share is below `tuning.severeShortfallMet`.
    - A need is critical when its counter reaches `standards.daysToCritical.*`.
    - Health and morale (0–100) move by the `tuning.health` and `tuning.morale` weights.
    - Record `NEED_CRITICAL` the first time.

13. **Evacuation.** If the strategy says `critical_need`, leave on the first critical day with outcome `evacuated`. If it says `official_order`, leave when the scenario issues one (an event effect).

14. **Logging.** Write `LogEntry` codes and trigger tidbits.

**Verdict:**

- **`needed_help`:** any critical need. `selfSufficientDays` is the first critical day.
- **`evacuated`:** see step 13.
- **`comfortable`:** every applicable need met at `tuning.verdict.comfortableMinMet` or better every day.
- **`got_through`:** every day at `gotThroughMinMet` or better.
- **`hardship`:** anything else.

### helpedMost, suggest, stressTest, shoppingList

- **`helpedMost`:** for each item category in the loadout, remove it and re-run on the same instance. Report `daysGained` and `outcomeWithout`. Sort by the largest effect.
- **`suggest`:**
  1. For each item that fits the remaining storage, has its requirements met and costs no more than `extraBudget`, add the most useful quantity within budget (at least 1) and re-run.
  2. Rank by outcome improvement first, then by days gained per unit of currency.
  3. Return the top 5.
- **`stressTest`:**
  - Run `runs` random scenarios with seeds `${seed}:${i}`.
  - Report verdict shares, the median of self-sufficient days, which need failed first, and the five weakest runs (with their seeds, so the frontend can replay them).
- **`shoppingList`:** lines at regional prices; rotation dates are `today` plus shelf life.

### Tidbits

- Triggered by `scenarioStart`, `event`, `needShortfall`, `outcome`, `purchasePattern` and `idle`.
- Never return the same tidbit twice in one run.
- Cap the number at `tuning.maxTidbitsPerRun`.
- Prefer event and shortfall triggers over idle ones.

## Fixture content

Real content comes later from Claude's content build. Until then, create `engine/fixtures/mini-pack.ts` and label every number as a placeholder. Include:

- 1 region: `us`.
- 14 items, taken from `research/items/example-items.json`.
- Standards from `research/standards/example-standards.json`, filling missing quantities with clearly marked placeholders.
- 7 strategies: one per group in FRAMEWORK §5.5.
- 3 scenarios: Grid Down (`research/scenario-specs/SCN-grid-down.json`), plus Poisoned Tap and Frozen Payments built from the table in FRAMEWORK §5.6.
- 4 events.
- 7 tidbits, from `research/tidbits/example-tidbits.json`.
- 3 storage presets, 2 challenges, and tuning.

## Tests (Vitest)

**General:**

- **Determinism:** the same request gives deep-equal results, and `rollScenario` is stable for a seed.
- **Bounds:** met shares in 0–1; health and morale in 0–100; no negative stock; money never negative.
- **Validation:** `validateContent` catches dangling ids, impossible timelines, missing standards and unknown strategy options.
- **Arithmetic:** `checkPlan` and `coverage` match hand-worked examples for a 2-adult household.
- **Monotonicity (property test):** adding any item never lowers `selfSufficientDays` on the same instance.
- **Reproducibility:** `stressTest` with the same seed gives the same report.

**Sanity scenarios that must hold:**

1. Poisoned Tap (chemical) with a filter and no stored water ends in `needed_help` within `daysToCritical.water` + 1 days. With enough stored water, it gets through.
2. Grid Down: a 14th-floor apartment loses tap water; a 2nd-floor one keeps it.
3. A solar panel with no outdoor space gives a `checkPlan` warning and zero yield.
4. Refrigerated medication without cold storage in Grid Down turns critical at `daysToCritical.medication`.
5. Running a generator indoors triggers the carbon-monoxide event.
6. Frozen Payments with no cash and an empty pantry gives a food shortfall. With cash, food gets bought.

## Design sanity targets

These describe how the game should feel. They are not forecasts; report how close the fixtures come.

- A household that follows basic official guidance (about 3 days of water and food, light, a radio and first aid) gets through most 2–3 day scenarios, but needs help in long Grid Down variants in tall buildings.
- Spending most of the budget on one category fails most of a stress test.
- For a plan with no water, the top "what to buy next" suggestion is water.

## Milestones

| Milestone | Scope | Done when |
|---|---|---|
| E1 | Package, PRNG streams, `validateContent`, `checkPlan`, `coverage`, fixtures | Tests pass |
| E2 | `rollScenario`; `simulate` for water, food, power, cash and systems; CLI | Grid Down plays end to end in the CLI |
| E3 | Air, medical, thermal, sanitation, information, events, strategies, health and morale, verdicts, tidbits | All sanity scenarios pass |
| E4 | `helpedMost`, `suggest`, `stressTest`, `shoppingList` | Tests pass; performance budgets met |
| E5 | `docs/engine-report.md`: sanity targets, performance, decisions | Owner reviews |

**The vertical slice needs E1–E3 with Grid Down.** The frontend starts against the fixtures.

## Contract changes

If something in `schema/game-contract.ts` is missing or ambiguous, don't work around it silently. Open a small PR that:

- edits only that file;
- bumps `CONTRACT_VERSION`;
- adds a changelog line to `docs/FRAMEWORK.md` §11;
- explains the reason in two or three sentences.

Keep engine work on branches named `engine/<topic>`, with small PRs.
