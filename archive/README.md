# Archive

Earlier designs, kept for reference. Nothing here is current. The current direction is [the v0.3 game-first plan](../docs/PLAN-v0.3-game-first.md).

| Version | What it was | Where | Why it was superseded |
|---|---|---|---|
| v0.1 | A 20-turn narrative game built on the warning-shot catalog | Commit `6c127a2` (`docs/FRAMEWORK.md` at that commit) | The owner redirected the game to a realistic supply planner and disaster simulator. |
| v0.2 | Planner and simulator: profile → plan → scenario → day-by-day playback → debrief | Commit `5f7c7cb`: `docs/FRAMEWORK.md` §5, `briefs/`, [`v0.2-planner-simulator/shelter-blueprint.html`](v0.2-planner-simulator/shelter-blueprint.html) (the overview page) | It worked as a model but felt like a form and a report. GPT's tested slice on `engine/zh-household-demo` implements it, and v0.3 keeps that engine while rebuilding the player-facing layer. |
| v0.3 card-shop prototype | A card-shop season game built from the Demo Asset Library ([`docs/demo-asset-library.md`](../docs/demo-asset-library.md)): tiers T0–T4, slot types, attention, trust and morale meters, signals and rumours, 24 event prototypes, cascades, traps | [`v0.3-card-shop-prototype/shelter-demo.html`](v0.3-card-shop-prototype/shelter-demo.html), never published | It plays a full season without errors, but put rules and numbers in front of the player. Its content survives in the plan's §3.8. |

## About the two archived pages

- **Not standalone documents.** Both files are artifact pages: no `<!doctype>`, and the body starts with `<title>`. To view one locally, wrap it in a minimal HTML document, or paste it into any page that loads it as the body.
- **The blueprint** is the v0.2 overview page as published before it was archived. The live page now carries an "Archived" banner pointing to the v0.3 plan.
- **The prototype is useful as a content reference.** Its `CONTENT` block encodes the asset library as data: 35 modules plus 7 traps, 24 events, 4 cascades, 3 compound crises, titles and 16 tidbits. Its `RULES` block is a reference engine stub.

**Known issue in the prototype:** answering a rumour changes the meters immediately, which gives away whether the rumour is true before the quarter resolves. The fix is to hold truth-dependent effects until the quarter resolves. It was designed but not applied, because the prototype was halted first.
