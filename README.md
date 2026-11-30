# Warning Shots → Personal Customized Realistic Shelter

An educational browser game, built on a research catalog of AI **warning shots** (serious but recoverable AI incidents that could happen before any existential-scale catastrophe):

1. Enter your budget, home, storage space and household.
2. Plan purchases of emergency supplies: water, food, water purifiers, solar panels, masks and more.
3. Choose a disaster scenario or roll a random one.
4. Watch, day by day, whether your plan would really get you through.

Short notes about AI and rational thinking appear along the way, and you leave with a real shopping list.

*Personal Customized Realistic Shelter* is a working title.

**Status:** The M0 framework (v0.2) is in review. This branch adds a playable Chinese household-planning slice against the existing contract.

## 灯灭之后 · 中文试玩

从标题页选择「开始规划」，设置家庭、预算和柜子容量，然后选购物资。选择「街区停电」可以逐日查看高层水压、食物、电量和通信的变化，也可选择「街角只收现款」。复盘后调整物资，用同一种子重跑并比较结果。页首和页尾均有「书架」和「参考资料」入口。

```sh
npm ci
npm run dev
```

运行 `npm run build` 会生成单文件 `dist/index.html`。可用支持脚本的现代浏览器打开，也可在项目根目录运行 `python3 -m http.server 4174 --directory dist` 后访问 `http://localhost:4174`。游戏正文、图形和两本样书均已打包，外部资料链接需要联网。

试玩数据、来源署名与双语目录见[内容目录](content/demo/README.md)。数值为情景假设。模拟规则、命令行示例和验证方法见[引擎说明](engine/README.md)。

## Start here

| If you are... | Read |
|---|---|
| Anyone, first | [`docs/PLAN-v0.3-game-first.md`](docs/PLAN-v0.3-game-first.md): the current plan (game-like mechanics, hardcore reality) and task breakdown; it supersedes the game parts of the framework |
| The project owner | [`docs/FRAMEWORK.md`](docs/FRAMEWORK.md), especially §0, §5 (the game) and §10 (decisions) |
| Gemini (research and all data) | Now: [`briefs/gemini-m1-research.md`](briefs/gemini-m1-research.md). Standing rules: [`briefs/gemini-research-brief.md`](briefs/gemini-research-brief.md) + [`schema/research.schema.json`](schema/research.schema.json) + the format examples in `research/` |
| GPT (simulation engine) | Now: [`briefs/gpt-m1-engine.md`](briefs/gpt-m1-engine.md) + [`schema/game-contract.ts`](schema/game-contract.ts) (v0.3 section). Background: [`briefs/gpt-engine-brief.md`](briefs/gpt-engine-brief.md) |
| Claude (contracts, content, frontend) | [`docs/PLAN-v0.3-game-first.md`](docs/PLAN-v0.3-game-first.md) §8 and §10 |

## The core loop

**Describe → Plan → Choose a scenario → Simulate → Debrief → Iterate.**

- **Profile:** budget, region, household members and their needs, home type and floor, outdoor space, storage space, climate, existing assets.
- **Planner:** generic supply items with price, volume, shelf life and capacity. Budget and storage are hard limits. A coverage dashboard shows how many days each need is covered.
- **Scenarios:** timelines of public-system failures (power, tap water, water safety, stores, card payments, telecoms, healthcare, air…). They are built from the warning-shot catalog, and can be chosen or rolled from a shareable seed.
- **Debrief:**
  - a verdict: comfortable, got through, hardship, needed outside help from day N, or evacuated;
  - the first failure;
  - what helped most and what to buy next;
  - a stress test across many scenarios;
  - a shopping list.

## Repository map

```
docs/        FRAMEWORK.md: the plan everyone works from
briefs/      self-contained briefs for Gemini and GPT
schema/      research.schema.json (research and game data), game-contract.ts (content ↔ engine ↔ frontend)
research/    warning-shot research (scenarios/, incidents/, preparations/, sources/) and game data
             (items/, standards/, scenario-specs/, tidbits/); seed data and format examples for now
tools/       validate-research.mjs, import-files.mjs
content/     playable demo pack, reading catalog and reference ledger
engine/      @shelter/engine, pure TypeScript with Vitest tests
frontend/    React + Vite demo, Chinese locale and on-device session
```

## Commands

Install the dev dependencies once (Node 18+):

```bash
npm install
```

Validate everything under `research/` against the schema and check cross-references, timelines and placeholders:

```bash
npm run validate
```

Treat warnings as errors, which is required before data is marked `verified`:

```bash
npm run validate:strict
```

Type-check the content/engine/frontend contract:

```bash
npm run check:contract
```

Import files from a pasted Gemini reply (`File: research/...` plus a fenced block per file), then validate:

```bash
node tools/import-files.mjs reply.md
```

## Ground rules

- The repository is the single source of truth. Every handoff between models is a file here.
- Every number in the game comes from sourced research or from documented design constants. There are no magic numbers in code.
- Never invent sources or prices. Unsourced values stay marked as placeholders.
- Game dice are not data. Random rolls use game weights; real-world likelihoods are shown in the codex as sourced ranges.
- Calm, realistic verdicts ("would need outside help from day 4"), with no graphic outcomes.
- No brands or affiliate links, no medication dosing, and no information hazards.
