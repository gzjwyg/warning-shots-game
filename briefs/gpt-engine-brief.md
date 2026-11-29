# Brief for GPT: game engine

Paste this brief into GPT (or point Codex at the repository) together with the files listed in "Read first". It is self-contained.

---

## Your role

You build the **game engine** for **Personal Customized Realistic Shelter** (working title), an educational browser game about AI **warning shots**: serious but recoverable AI incidents that could come before any existential-scale catastrophe. The player lives through 2027–2036 as themselves, builds a "shelter" of eight real-world resilience layers, responds to events, and ends with a personal preparedness plan.

The repository is shared by three AI collaborators, and a human owner merges all work:

- **Gemini:** research data in `research/`
- **You (GPT):** the engine in `engine/`
- **Claude:** contracts in `schema/`, content packs in `content/`, and the frontend in `frontend/`

The frontend will import your package and call only the functions in the `Engine` interface.

## Read first

1. `schema/game-contract.ts`: **binding.** Implement the `Engine` interface exactly. Import the types from this file; don't copy them.
2. `docs/FRAMEWORK.md`: §5 (game design) and §6 (architecture).

## What to build

A headless, deterministic engine package:

- Location `engine/`, package name `@shelter/engine`.
- TypeScript in strict mode, ES2022 modules, **zero runtime dependencies**. Vitest for tests.
- Export `engine: Engine`, plus the helper functions you write.
- Add npm workspaces to the root `package.json` (`"workspaces": ["engine"]`).
- Scripts:
  - `npm run test -w engine`
  - `npm run play -w engine`: a text-mode CLI to play the fixture pack in a terminal.
  - `npm run sim -w engine`: the balance bot (below).
- `engine/README.md` with a usage example and a **Decisions** section for anything the contract leaves open.

## Non-negotiables

1. **Pure functions.** Never mutate inputs; `step()` returns a new state. On error, return the unchanged state plus `error`.
2. **Determinism.**
   - All randomness comes from seeded PRNGs whose state lives in `GameState.rng` (for example sfc32 or xoshiro128\*\*, seeded from `seed` + stream name).
   - Use three streams: `world` for world sampling, track rolls and event picks; `feed` for signals; `choices` for anything random inside choices.
   - Player choices must never change which world events occur, except through the society meter, which is designed to.
   - No `Math.random`, `Date.now`, locale formatting or I/O in engine logic.
3. **No hidden-information leaks.** Before `phase === 'ended'`, `view()` must never expose:
   - `hidden.world`,
   - exact track levels beyond `publicSeverity`,
   - the society number (only the coarse `publicConcern`, derived from fired events),
   - or anything else that lets the UI infer them.
4. **Content is data.** No scenario-specific code. If content needs a behaviour the contract can't express, propose a contract change (see "Contract changes").
5. **No UI, network or storage code.** `serialize` and `deserialize` are plain JSON with a version check.

## Simulation rules v0.1

These are the defaults. Where you need to choose something, choose the simplest option that passes the tests and record it under Decisions.

### newGame

1. Sample the world from `worlds[].prior` (or use `options.forcedWorld`).
2. Set every track to `startLevel`.
3. Set `society` to `tuning.societyStart`.
4. Set meters from `tuning.startingMeters`.
5. Set `money` to `startingMoney[finances]`, `time` to `timePerTurn`, and `incomePerTurn` from `incomePerTurn[finances]`.
6. Draw the first feed, then set phase `planning` and turn 0.

### Planning actions

- **`BUY_PREP`:**
  - Check that it isn't already owned, that its `requires` are met, and that the player can afford it.
  - Pay the cost, apply its `sideEffects`, and set `expiresTurn` from `shelfLifeTurns`.
  - Add the money spent to this turn's prep spend.
- **`DROP_PREP`:** removes the preparation. No refund.
- **`VERIFY_SIGNAL`:** pays `verifyCost` and sets `revealedKind`.
- **`SET_BELIEF`:** the probabilities must sum to 1 ± 1e-6. Store the belief and append it to `beliefHistory`.

### END_TURN (from planning)

1. **Record prep spend** for the turn in `prepSpendHistory`. If the average over the last four turns, divided by `incomePerTurn`, exceeds `tuning.overprepShare`, apply stress and isolation costs to wellbeing and connection that scale with the excess.
2. **Advance the turn.** At `tuning.turns` (or the drill's `turns`), end the game.
3. **Upkeep:** pay each preparation's upkeep, or it **lapses** (removed, logged, `prepLapsed`).
4. **Expiry:** remove preparations whose `expiresTurn ≤ turn` (`prepExpired`).
5. **Ongoing effects:** apply `ongoing` damage using the current protection, then decrement `turnsLeft`.
6. **Income:** `money += incomePerTurn + Σ incomeModifiers`, and decrement temporary modifiers. Refill `time`.
7. **Society:** `society = clamp(society − societyDecayPerTurn + Σ held preps' societyPerTurn, 0, 100)`.
8. **Tracks** (campaign mode):
   - Roll each track in an order shuffled with the `world` stream.
   - The per-turn escalation probability is `escalation[world][level] × (1 − societyEscalationDamping × society/100 × responseSensitivity)`.
   - On success, the level goes up by 1. Pick an `EventDef` for (track, new level) that fits `options.intensity`, using the `world` stream. Add its `societyShock` to `society`, compute `projectedDamage`, and enqueue it.
   - Stop once `maxEventsPerTurn` tracks have escalated this turn.
   - In **drill mode**, tracks don't roll; enqueue the drill's beats for this turn instead.
9. **Feed:** draw `signalsPerTurn` eligible signals, weighted and without replacement, using the `feed` stream. Avoid repeating a signal from the last four turns.
10. **Meter recovery:** meters not hit this turn drift toward their starting values by `meterRecoveryPerTurn`.
11. **Phase:** `event` if the queue is non-empty, otherwise `planning`.

### Damage

- `exposure[c]` = the product of multipliers from every `tuning.profileExposure` entry and every `event.exposure` entry whose factor matches the profile (default 1).
- `protection[c] = min(maxProtection, 1 − Π_owned (1 − prep.protection[c]))`.
- `projectedDamage[c] = event.channels[c] × exposure[c] × (1 − protection[c]) × damageScale`.

### CHOOSE (from event)

1. The choice must be available: requirements met and cost affordable. Every event must have at least one choice with no requirements and no cost (enforced by `validateContent`).
2. Pay the cost, then apply effects in order. `mitigate` reduces the remaining damage on its channels by `fraction`.
3. Land the damage. For each channel and each `(key, weight)` in `channelToMeters[c]`, subtract `damage × weight` from the meter or resource. Clamp meters to 0–100.
4. If money would go negative, set it to 0 and convert the shortfall into a wellbeing loss (debt stress).
5. If `durationTurns > 1`, add an `OngoingEffect` at 50% of the landed damage for the remaining turns.
6. Record `damage` in `firedEvents`, set `lastResolution`, and dequeue the event.
7. If a cliff level was reached and `options.cliff === 'epilogue'`, end the game. Otherwise go to `planning` when the queue is empty.

### Endings

Use the mean and the minimum of the five meters.

**Personal outcome:**

- thriving: mean ≥ 70 and min ≥ 50
- holding: mean ≥ 55 and min ≥ 30
- strained: mean ≥ 40
- overwhelmed: otherwise

**Society outcome:**

- cliff: a cliff level was reached
- drifting: any track ≥ 6, or society < 25 in the fast world
- course_corrected: society ≥ 60 and no track ≥ 5
- muddling: otherwise

Select the `EpilogueDef` for (personal, society).

### Debrief

- **Timeline:** from `firedEvents`.
- **Shadow run:** replay the same fired events on the same turns for the same profile with no preparations, choosing the default (no-requirement, no-cost) option each time. Report the final meters, resources and personal outcome; `damageAvoided` is the shadow damage minus the actual damage.
- **`mostValuablePreps`:** leave-one-out over owned preparations, per event. Return the top 5.
- **`calibration`:** the mean Brier score over `beliefHistory` against the true world.
- **`overprep`:** set when the average spend share exceeded the threshold.

### Plan

1. **Score every preparation:** `Σ_c exposure[c] × channelImportance[c] × protection[c] + 0.5 × noRegret`. Here `channelImportance` is each channel's share of total event intensity in the pack, weighted by world priors.
2. **Group by layer:** take the top 3–5 in each layer, and mark the ones held at the end as `done`.
3. **`thisWeek`:** the three highest-scoring preparations with `cost.money === 0`, falling back to the cheapest.
4. **Disclaimer:** `content.meta.planDisclaimer`.

## Fixture content

Real content comes later from Claude. Until then, create `engine/fixtures/mini-pack.ts`. Label every number in it as a placeholder.

- **Size:** 3 worlds (placeholder priors 0.30 / 0.45 / 0.25), 3 tracks (fraud WS-A1, cyber WS-A2, agents WS-B2), 9 events, 15 signals and 12 preparations spread over at least 6 layers, including one antenna preparation with `societyPerTurn`.
- **Endings and drills:** 4 epilogues and 1 drill.
- **Source for the preparations:** use the 13 entries in `research/preparations/core-preparations.json` as the real-world anchor (ids, names, summaries).

## Tests (Vitest)

- **Determinism:** the same seed and the same actions give identical serialized states.
- **Serialization:** `serialize` → `deserialize` round-trips exactly.
- **No leaks:** a deep scan of `view()` JSON before the end finds no `hidden`, no world id outside the player's own belief, and no exact society value.
- **Bounds:** meters stay within 0–100; money is never negative.
- **Content validation:** `validateContent` catches dangling ids, priors that don't sum to 1, events without a free choice, and choices that need missing preparations.
- **Legal actions:** every action from `legalActions()` is accepted by `step()`, and illegal actions return errors without changing state.
- **Drill mode** plays its beats in order.
- **Shadow run:** it equals a manual replay without preparations.

## Balance bot

`npm run sim -w engine -- --games 5000` plays automated policies in every world. It prints, for each world × policy:

- the distribution of personal outcomes,
- mean final meters,
- events at L≥3,
- the cliff rate,
- the distribution of society outcomes.

**Policies:**

- `idle`: never prepares.
- `no_regret`: buys only `noRegret ≥ 2`.
- `balanced`: covers the top exposures and keeps spend near 30–40% of income.
- `prepper`: spends the maximum, mostly on pantry and locks.
- `civic`: balanced plus antenna.

**Design targets.** These are game numbers for learning, not forecasts.

1. `balanced` beats `idle` on mean final meters in every world.
2. `prepper` doesn't beat `balanced` on average, and is worse in the plateau world.
3. `civic` clearly improves society outcomes (about +10–20 points of `course_corrected` in steady and fast worlds) at a small personal cost.
4. No policy is best in all three worlds.
5. **Events per campaign:**
   - Plateau: 2–4 events at L2+, rarely L3+.
   - Steady: 4–7 at L2+, 1–3 at L3+.
   - Fast: 6–10 at L2+, with L4+ common.
   - The cliff rate in the fast world is 10–25% while society stays low.
6. In the steady world, the shadow-run gap for `balanced` averages at least 10 meter points.

Write the results to `docs/balance-report.md`.

## Milestones

| Milestone | Scope | Done when |
|---|---|---|
| E1 | Package skeleton, PRNG streams, `newGame`, `view`, `serialize`/`deserialize`, fixtures | Determinism and leak tests pass |
| E2 | Planning actions, END_TURN, tracks, events, choices, damage, text CLI | The fixture pack is playable end to end in the terminal |
| E3 | Signals and verification, beliefs, ongoing effects, upkeep, expiry, society, over-preparation | All tests pass |
| E4 | Endings, debrief (shadow run, calibration, most valuable preparations), plan, drills | The drill and a full campaign play in the CLI |
| E5 | Balance bot and report | Targets met or deviations explained |

**The first vertical slice** needs only E1, E2 and the drill part of E4. The frontend will start against it.

## Contract changes

If something in `schema/game-contract.ts` is missing or ambiguous, don't work around it silently. Open a small PR that edits only that file, bumps `CONTRACT_VERSION`, adds a changelog line to `docs/FRAMEWORK.md` §11, and explains the reason in two or three sentences. Keep engine work on branches named `engine/<topic>` with small PRs.
