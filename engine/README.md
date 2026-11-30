# @shelter/engine

The export `engine: Engine` implements the existing [v0.2 contract](../schema/game-contract.ts). It has no runtime dependencies, I/O, DOM, wall clock or storage. The Chinese slice supplies its catalog and scenarios from [content/demo](../content/demo/README.md).

~~~ts
import { engine } from '@shelter/engine';
import { pack, defaultLoadout, defaultProfile } from '../content/demo/pack';

const result = engine.simulate(pack, {
  profile: defaultProfile, loadout: defaultLoadout, strategy: {},
  scenario: { scenarioId: 'SCN-grid-down' }, seed: 'QIHE-72'
});
~~~

From the repo root after `npm ci`:

~~~sh
npm run test -w engine
npm run sim -w engine -- --scenario SCN-grid-down --seed QIHE-72
npm run stress -w engine -- --runs 500 --seed QIHE-72
~~~

Pass `--profile path/to/profile.json` and `--loadout path/to/loadout.json` for custom contract inputs. The CLI performs file I/O outside the engine.

## Grid storage and event times

Run `npm run demo:modules -w engine -- QIHE-72` from the repository root to see each placement, shelf load, remaining purchase and notice time as JSON. The example uses a small [provisional household and three notices](./fixtures/m1-provisional.ts). All example dimensions, weights and notice windows are playtest values. The shipping pack supplies its own catalog.

~~~ts
import { autoPack, checkPlacements, sampleMinute, scheduleEvents } from '@shelter/engine';

const placements = autoPack(content, profile, loadout, seed);
const check = checkPlacements(content, profile, { ...loadout, placements });
const notices = scheduleEvents(seed, script.scenarioId, script.messages);
const duration = sampleMinute(seed, [script.scenarioId, 'task', task.id, day, occurrence], task.minutes);
~~~

- **Grid edits.** Set `profile.home.homeId` to the authored home. Pass the proposed complete placement list for each drag, rotation or move. Replace the moved stack in that list, keeping its `instanceId`. Each accepted stack consumes cells and purchased units. The result gives issue codes, occupied cells and load by container, and counts still in the courier box. A missing `placements` field preserves the v0.2 litre-based planner. An explicit empty list starts a grid with every purchase in the box.
- **Placement rules.** Coordinates start at the upper left. Each container has its own grid. Slots default to `general`. A rotated stack swaps width and height. Stacks share cells up to their item limit and distribute their total weight equally across occupied rows. The checker reports the first issue for each invalid placement in input order. A repeated or empty instance ID and a nonpositive stack quantity raise `LOADOUT_INVALID`.
- **Automatic packing.** Heavier units go first, then larger footprints. The seed breaks equal-priority ties. The engine tries containers in authored order, bottom row first within each container and left to right, checking the natural and allowed rotated orientations. It places the first feasible stack, splits it at load limits, and leaves the balance in `unplaced` when checked. A second tidy with the same inputs keeps reusable stack IDs for equipment setups. This first-fit rule can leave space that a manual rearrangement could use.
- **Clock.** `sampleMinute` returns an inclusive integer minute. Omit the mode for a uniform draw or supply one for a rounded triangular draw. Negative offsets represent warning time. `scheduleEvents` resolves each ID in its own seed stream and sorts by minute, then ID. Inserting or reordering notices preserves the time of existing notices. The day loop decides whether a household can receive a scheduled message.

The two grid methods are also available as `engine.autoPack` and `engine.checkPlacements`. The grid and clock use only content, caller state and the seed. The frontend owns rendering, draft drag state and translated labels.

## Playable model

| Input or rule | Demo value or decision |
| --- | --- |
| Region and stock | One fictional region, generic budgeting points (`XXX`), adults in rented apartments, mild weather. Unit cost, volume, weight, capacity, shelf life and purchase cap live on each item. |
| Default household | Two adults on floor 14, 100 points, 54 L, no balcony. The player can change all of these. |
| Consumption | Each adult uses 3 L for drinking/cooking plus 1 L for hygiene, 2,000 kcal, 15 Wh of phone power, and the household adds 10 Wh of lighting per day. One sanitation person-day per person when the tap is unavailable. |
| Outage effects | In this model floors 6 and higher lose pressure in a blackout. On lower floors normal-quality tap water continues. During disrupted telecom a broadcast radio receives notices. |
| Food and shopping | The opening fridge allowance is 4/24 of a day once per outage. Eat stocked food then try open shops. Degraded shops sell at most half a day's demand per trip at 1.5 times the pack's cheapest ready-food price per kcal. A working card can spend the unused planning budget. A cash-only shop draws from cash actually put aside. |
| Power | A 70 Wh pack starts charged. A usable panel contributes same-day yield and surplus can recharge purchased storage. Mixed sun yields 2.5 Wh per Wp in the demo. |
| Verdict | A need below 50% for two consecutive days is critical for the playable essential food or water needs. Assistance begins on that day. Otherwise the minimum daily need share must reach 95% for comfortable and 60% for got-through. A shortfall below that yields hardship. |
| Morale and health | Abstract 0–100 indicators. Stocked comfort, checking information, neighbours and unmet needs use the weights in `pack.tuning`. Events change these indicators through their definitions. They carry no clinical interpretation. |
| Calendar | Public-system phases and scheduled event windows use zero-based inclusive offsets. Player-facing day logs and the first critical day use one-based days. Self-sufficient days counts whole days before a critical need. |
| Coverage and notes | All-systems-down dashboard estimates can differ from actual outage-day logs. Planning horizon 6 months, interface comparison targets 3/14 days, maximum 3 notes per run. A need with no daily draw has null coverage. |
| Seeds and weighting | FNV-derived independent PRNG streams for scenario selection, variant, triangular duration and events. Both scenarios have equal game weights. The main outage is three days. Payments vary from two to four with a mode of three. |
| Debrief and comparisons | Remove each purchased category and rerun the same resolved instance. For suggestions, consider feasible quantities within remaining budget and space. Prioritize outcome, gained days per cost, relief of the first critical need, then aggregate shortfalls. A player can compare two plans with the same household, scenario and seed. |
| Lists and stress | The date for stock rotation is supplied by the caller. End-of-month dates clamp to the last valid day. A stress report uses `seed:i` for each draw and returns reproducible weakest runs. |

The illustrative numbers and other contract fields are in [pack.ts](../content/demo/pack.ts). This vertical slice exercises civil power, food, water, sanitation, cash, information and neighbourhood events. The wider research brief's additional hazards, generator/fuel and detailed medical or thermal profiles remain future scenario work. The pack intentionally restricts selectable households and items to the tested slice.

## Decisions and verification

The renderer plays existing day logs forward and back. Reading never steps the simulation. Physical storage and budget are hard planner limits. Existing items can be removed if a smaller profile makes the old plan too large. No in-game assumptions require purchasing real equipment.

The default plan costs 46 points and occupies 17.5 L. Under `QIHE-72` the household requests help on day three for food. Two additional ready-meal packs cost 28 points, fit in 6 L, and eliminate that critical failure. Power, communications and hygiene can still be scarce. Repeating with a 150-point budget and adequate coverage for all five playable needs reaches the comfortable outcome.

Run the browser regression from the repo root after `npm run build`. It runs the final HTML from an ephemeral loopback server, disables network after the document loads, and walks the same entry point a player uses.

~~~sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tools/test-demo-browser.py
~~~

Use `--chromium /path/to/chromium` for an existing installation. The test covers both scenarios, restarting the same seed, mobile budgets, two linked opinion references, both readers, actual touch gestures in Chromium emulation, visible close controls, Escape, focus, page position, saved state and on-device session restore.

### 2026-11-29 acceptance run

All 13 Vitest cases passed. Desktop Chromium (1280 × 820) and Playwright WebKit 26.5 on Linux completed both scenarios and a same-seed revision. Chromium's 390 × 844 touch emulation scrolled both books, closed each with the visible button, and returned to the same game state and page position. WebKit also completed the 390 px touch-button flow with Page Down scrolling. A 320 px Chromium run covered custom budgets, storage and seeded random selection. The standalone build served exactly one local HTML document and completed play with networking switched off. The managed Chromium browser blocked direct `file://` navigation. Physical iOS/Android devices and external in-app file viewers were not tested. The original research validator reported zero errors and four existing research warnings.
