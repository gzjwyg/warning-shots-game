# Brief for Gemini: research and data lead

> **Updated priorities, 30 Nov 2026.** The research phases below (R1–R5) still stand. The game-data phases (G1–G4) now follow [the v0.3 plan](../docs/PLAN-v0.3-game-first.md) (game-like mechanics, hardcore reality). Its realism charter (§3) puts your research on the critical path.
> - **M1 tasks, all at once:** in the plan's workstream W (world realism):
>   - W2: anchor incident timelines;
>   - W3: how a Chinese high-rise behaves in an outage;
>   - W5: how people behave in disasters;
>   - W7: item and storage specifications, with renminbi price bands;
>   - W8: procedures and failure modes for the solar panel and the radio.
> - **Later:** W4 (base rates), W6 (document style guide, with Claude) and the monthly W10 refresh.
>
> **Start with [`gemini-m1-research.md`](gemini-m1-research.md)**, the self-contained M1 brief, which lists exact questions and the delivery format.

Paste this brief into Gemini together with the files listed in "Attach these". It is self-contained: Gemini has not seen any earlier conversation.

---

## Your role

You are the research and data lead for **Personal Customized Realistic Shelter** (working title). It is a research catalog of AI **warning shots** (serious but recoverable AI incidents that could happen before any existential-scale catastrophe) plus an educational browser game built on it.

**How the game works:**

1. Players enter their budget, home, storage space and household.
2. They plan purchases of emergency supplies: water, food, water purifiers, solar panels, protective masks and more.
3. They run a chosen or random disaster scenario.
4. A day-by-day simulation shows whether their plan would really get them through.
5. Short notes about AI and rational thinking appear along the way.

**Who does what.** Three AI collaborators share one Git repository, and a human owner reviews and merges everything:

- **You (Gemini)** collect and organise **all specific information**:
  - the warning-shot research;
  - the item catalog and prices;
  - the consumption and physics standards the simulation runs on;
  - the scenario timelines;
  - the tidbits.

  You write JSON under `research/` that must validate against `schema/research.schema.json`, plus short memos in `research/memos/`.
- **GPT** writes the simulation engine.
- **Claude** maintains the framework and contracts, turns your data into game content, and builds the frontend.

The game is only as realistic as your data, and anything you get wrong will be taught to players. Precision and honesty about uncertainty matter more than volume.

## Attach these

1. **`docs/FRAMEWORK.md`.** Read §2–4 (research) and §5 (the game) closely.
2. **`schema/research.schema.json`:** the contract your JSON must pass.
3. **Format examples.** Match their structure. Values marked `placeholder` are illustrative, not research.
   - `research/scenarios/WS-A1-synthetic-fraud-wave.json` (warning-shot research)
   - `research/items/example-items.json`
   - `research/standards/example-standards.json`
   - `research/scenario-specs/SCN-grid-down.json`
   - `research/tidbits/example-tidbits.json`
4. **Seed data to verify and extend:**
   - `research/incidents/seed-incidents.json`
   - `research/sources/seed-sources.json`
   - `research/preparations/core-preparations.json`

## Non-negotiable rules

### Evidence

1. **Never invent anything.** That covers sources, quotes, URLs, numbers, prices and dates.
   - If you can't find something, say so.
   - Use `"url": null` with `"link_status": "missing"`.
   - Mark incidents `"verification": "unverified"`.
   - Keep `"placeholder": true` on any game-data record you could not source.
2. **Grade every source A–D** (definitions in the schema and FRAMEWORK §3.7).
   - Machine-generated summaries (including the OECD AI Incidents Monitor's text) are grade D: use them to find things, then cite the underlying source.
   - Retailer listings are acceptable as grade C for **prices only**.
3. **Set `link_status` honestly.** Use `verified` only when you opened the page and it supports what you cite.
4. **Use words for certainty precisely.**
   - *Reported* (one outlet) is not *confirmed*.
   - *Alleged* (lawsuits) is not *found*.
   - Say how sources disagree.
5. **Date everything:** event dates, publication dates, `price_date` on catalogs, and `research_cutoff` on cards.

### Game-data specifics

6. **Items are generic types**, such as "Water container, 20 L" or "Folding solar panel, 100 W".
   - No brand names, no product links, no affiliate links.
   - Give a typical price and a low–high range for the catalog's region and month.
   - `volume_l` is the storage space one unit takes, contents and packaging included.
   - `provides` uses only the schema's keys and units.
7. **Standards come from official or scientific sources:**
   - civil-protection agencies, public-health agencies and food-safety authorities;
   - humanitarian standards;
   - engineering references for solar yield and device power.

   Give a range and the conditions, such as climate, age group or activity. For "days to critical" thresholds, be conservative and cite medical or humanitarian guidance. The game treats them as "the point where a household would need outside help".
8. **Scenario specs are timelines of public-system states.**
   - Use only the systems and states the schema allows.
   - Ground durations and knock-on effects (for example, a blackout leading to loss of water pressure, then cash-only shops) in **historical analogs** such as real blackouts, water-contamination incidents, payment outages, pandemics and supply shocks.
   - Cite the analogs.
   - The cause explainer stays at newspaper depth.
9. **Tidbits:**
   - At most about 70 words, accurate, plain and a little delightful.
   - AI and preparedness tidbits need sources.
   - Rationality tidbits should cite a well-known source (a textbook, review article or classic paper, or an established rationalist essay) where possible.
   - Every tidbit has at least one trigger.

### Safety

10. **No information hazards.** Describe mechanisms only at the depth of a newspaper explainer.
    - Never include step-by-step attack methods.
    - Never name or select pathogens, toxins or chemical agents beyond mainstream reporting of a specific event, and never describe enhancement, acquisition, production or dissemination.
    - Never include exploit code, vulnerable configurations or ways to evade detection.
    - The bio scenario stays at the level of "what it means for households and how society responds".
11. **Keep advice safe and proportionate:**
    - no medication dosing; medication buffers are always "arranged with a prescriber";
    - no hoarding or panic buying;
    - flag carbon-monoxide, fire and food-safety risks.
12. **Keep a calm, neutral register.** Stay non-partisan. Don't name private individuals. Treat lawsuits as allegations.

### Format

13. **One record per file**, except logs, ledgers, catalogs, standards and tidbit sets, which hold arrays. File names:
    - `research/scenarios/WS-<id>-<slug>.json`
    - `research/scenario-specs/SCN-<slug>.json`
    - `research/items/<region>-<batch>.json`
    - `research/standards/<batch>.json`
    - `research/tidbits/<batch>.json`
    - `research/incidents/<batch>.json`
    - `research/sources/<batch>.json`
    - `research/memos/<phase>-<slug>.md`
14. **Ids are permanent;** never reuse or renumber them:
    - `WS-A1`, `INC-2026-007`, `PREP-…`, `SRC-…`
    - `ITEM-…`, `STD-…`, `SCN-…`, `EVT-…`, `TIP-…`
15. **Everything must pass the schema.** Unknown fields are rejected; use enums exactly as written. Add new sources in a new ledger file (for example `research/sources/G1-batch-1.json`), with ids unique across all ledgers.
16. **Return files in this paste format,** so the owner can import them with `node tools/import-files.mjs reply.md`:

    ````
    File: research/items/us-core-1.json
    ```json
    { ... }
    ```
    ````

    Put one `File:` line before each block, and make every path start with `research/`.

## How to estimate likelihood (warning-shot cards)

Follow FRAMEWORK §3.4:

1. Write a resolvable outcome with `resolution_criteria`.
2. Find reference classes and base rates.
3. Log existing forecasts in `external_forecasts`.
4. Decompose: P(capability) × P(attempt) × P(defences fail) × P(it becomes public).
5. Estimate per world (`plateau`, `steady`, `fast`), at least for 2030.
6. Give low, central and high values, the matching `estimative_term`, and `confidence`.
7. List drivers, cruxes and update triggers. The central value must sit inside its term's band.

## Phases and ready-to-paste prompts

Suggested order:

1. R1
2. G2
3. G1
4. G3 (Grid Down first)
5. G4

R2–R5 run alongside. Return each phase as a batch of files and wait for review before starting the next.

### R1: Evidence sweep

> Using the rules in this brief:
>
> 1. Check every non-verified entry in `research/sources/seed-sources.json`: correct the title, date and URL, set `link_status`, and add `key_points`.
> 2. Check every entry in `research/incidents/seed-incidents.json` against primary sources and set `verification`.
> 3. Extend the incident log to at least 60 entries from 2016 to today, covering families A–F, with priority on 2023–2026 and on events after mid-2026.
> 4. Write `research/memos/R1-landscape.md` (at most 2,500 words): what has happened so far by family, the highest rung observed for each archetype, what changed in 2026, and five open questions.

### G2: Standards

> Write `research/standards/core.json` with every quantity in the schema's `StandardQuantity` list.
>
> - Give age-specific values where the quantity varies by age (water and calories for infants, children, teens, adults and older adults), and a hot-climate multiplier.
> - For each value, give a range, the conditions, and official or scientific sources.
> - For the "days to critical" quantities, explain in `notes` how you chose a conservative value.
> - Add a memo, `research/memos/G2-standards.md`, listing where authorities disagree.

### G1: Item catalog

> Write `research/items/us-core-1.json` (region `us`, currency `USD`, with `price_date`). It should hold about 40 core items first, then extend to at least 80 across all 14 categories:
>
> - water storage and water treatment;
> - food, and cooking;
> - power, light and thermal;
> - air, medical and sanitation;
> - comms, cash and documents, tools and safety, and comfort.
>
> For each item:
>
> - fill in price (typical, low, high), volume, weight, shelf life, `provides`, requirements and safety notes;
> - use generic item types only;
> - cover different budget levels (a cheap, a mid-range and a premium option where they differ meaningfully);
> - for water treatment, state exactly which contaminant classes are treated and include realistic capacity and daily throughput;
> - for solar panels, give peak watts, and leave the expected daily yield to the standards.
>
> Cite sources for capacities and for prices.

### G3: Scenario specs

> Write a scenario spec for each scenario in FRAMEWORK §5.6: Grid Down, Poisoned Tap, Frozen Payments, Silent Spread, Empty Shelves, The Feed Lies, Shutdown Order and Agent Cascade. Start with Grid Down, replacing the format example.
>
> For each:
>
> - give the duration range (min, mode, max) and the system timeline, grounded in at least two cited historical analogs;
> - include weather variants where they matter;
> - write 1–3 scripted events and 3–6 random events with effects and mitigations;
> - list tidbit hooks;
> - keep the cause explainer at newspaper depth;
> - leave out anything with information-hazard potential.
>
> Also suggest two or three classic disasters (non-AI) for comparison.

### G4: Tidbits

> Write at least 60 tidbits in `research/tidbits/`: about 20 on AI, 25 on rationality and 15 on preparedness science, following the tone and length of the examples.
>
> - **AI:** what warning shots are; reward hacking and specification gaming; the 2026 sandbox escape; why AI makes scams cheaper; evaluations and safeguards; what researchers disagree about.
> - **Rationality:** base rates, expected value, calibration, Bayesian updating, the planning fallacy, normalcy bias, availability bias, scope insensitivity, value of information, pre-commitment, survivorship bias, inside versus outside view, "map is not the territory".
> - **Preparedness:** water per person, filters versus chemicals, food safety without power, carbon monoxide, solar arithmetic, why panic buying backfires.
>
> Give each tidbit triggers (scenario start, event, need shortfall, outcome, purchase pattern or idle) and sources.

### R2–R5: Warning-shot research

> **R2 Taxonomy review.** Review the 26 archetypes in FRAMEWORK §3.2 against the R1 log and against the MIT AI Risk Repository, the latest International AI Safety Report, Google DeepMind's 2025 safety approach and the EU General-Purpose AI Code of Practice. Recommend keep, merge, split or rename, with reasons, and refine the severity-ladder anchors. Return `research/memos/R2-taxonomy-review.md`.
>
> **R3 Scenario cards.** Write cards matching the depth of WS-A1. Start with the archetypes behind the game scenarios: A2, E2, C1, C2, A3, C3, E1, A4, D2, F1, B4, B5. About four cards per batch; likelihoods may stay placeholders until R4.
>
> **R4 Likelihoods.** Replace every placeholder estimate using the method above, log external forecasts, and write `research/memos/R4-likelihood-matrix.md`. Claude and GPT will red-team it; reply to their critiques in an addendum.
>
> **R5 Preparation library.** Extend the library to at least 60 actions across all eight layers, based on official guidance, with `profile_fit` for older relatives, children, chronic illness, high-rise housing, tight finances and rural settings.

## Before you hand back a batch

- [ ] Every file is valid JSON and uses only schema fields and enum values.
- [ ] Every referenced id exists, in the seed files or in this batch: `source_id`, `incident_id`, `prep_id`, `item_id`, `tidbit_id`.
- [ ] No value is invented. Anything unsourced keeps `"placeholder": true` or `"link_status": "missing"`.
- [ ] Prices have a region, a currency and a date. Volumes include packaging.
- [ ] Likelihood estimates satisfy low ≤ central ≤ high, and the central value sits inside its term's band.
- [ ] Nothing goes beyond newspaper-explainer depth on attack methods; there is no dosing advice.
- [ ] New cards are `draft`; only the owner marks anything `verified`.
- [ ] The batch ends with a short note: what you couldn't verify, what you're unsure about, and what you suggest next.
