# Warning Shots → Personal Customized Realistic Shelter

A research catalog of AI **warning shots** (serious but recoverable AI incidents that could happen before any existential-scale catastrophe) and an educational browser game built on it. In the game you live through 2027–2036 as yourself, build a "shelter" of eight real-world resilience layers, and leave with a personal preparedness plan you can actually use.

*Personal Customized Realistic Shelter* is a working title.

**Status:** M0, the framework, is in review. No game code yet.

## Start here

| If you are... | Read |
|---|---|
| The project owner | [`docs/FRAMEWORK.md`](docs/FRAMEWORK.md), especially §0 and §10 (decisions) |
| Gemini (research) | [`briefs/gemini-research-brief.md`](briefs/gemini-research-brief.md) + [`schema/research.schema.json`](schema/research.schema.json) + the [WS-A1 example card](research/scenarios/WS-A1-synthetic-fraud-wave.json) |
| GPT (engine) | [`briefs/gpt-engine-brief.md`](briefs/gpt-engine-brief.md) + [`schema/game-contract.ts`](schema/game-contract.ts) |
| Claude (contracts, content, frontend) | `docs/FRAMEWORK.md` §5.9 and §6 |

## The core model

**Many causes → ten personal impact channels → eight shelter layers.**

- **26 archetypes** in 6 families: A misuse, B misalignment and loss of control, C accidents, D structural shifts, E geopolitics, F response shocks.
- **10 channels**, the ways harm reaches a person: utilities, money, income, information, health, safety, supplies, wellbeing, rights, services.
- **8 layers** of the shelter: foundation, pantry, locks, windows, workshop, porch, hearth, and antenna. Antenna is civic voice, the only layer that acts on causes.
- **Severity ladder L0–L7.** Warning shots are L0–L6; L7 is the cliff.
- **Likelihoods** are ranges, conditioned on three worlds: plateau, steady climb or fast takeoff.

## Repository map

```
docs/        FRAMEWORK.md: the plan everyone works from
briefs/      self-contained briefs for Gemini and GPT
schema/      the contracts: research.schema.json (research data), game-contract.ts (engine ↔ frontend)
research/    scenarios/, incidents/, preparations/, sources/, memos/ (seed data now; Gemini extends it)
tools/       validate-research.mjs, import-files.mjs
content/     game content packs built from research (later, Claude)
engine/      @shelter/engine, pure TypeScript (later, GPT)
frontend/    the web app (later, Claude)
```

## Commands

Install the dev dependencies once (Node 18+):

```bash
npm install
```

Validate everything under `research/` against the schema and check cross-references:

```bash
npm run validate
```

Treat warnings as errors, which is required before a card is marked `verified`:

```bash
npm run validate:strict
```

Type-check the engine/frontend contract:

```bash
npm run check:contract
```

Import files from a pasted Gemini reply (`File: research/...` + a fenced block per file), then validate:

```bash
node tools/import-files.mjs reply.md
```

## Ground rules

- The repository is the single source of truth. Every handoff between models is a file here.
- Never invent sources. Every source carries a reliability grade and a link status.
- No information hazards: mechanisms are described at newspaper-explainer depth only.
- Game dice are not data. In-game probabilities are tuned for learning; real-world estimates are shown in the codex with sources.
- Calm, proportionate, community-minded preparation. No bunker fantasies.
