# v0.3 Plan: game-like mechanics, hardcore reality

> **Status:** revision 4 (30 Nov 2026). **Approved by the owner**, with decisions D1–D11 as recommended. Work has started.
>
> **What it replaces:** the game design in [FRAMEWORK.md §5](FRAMEWORK.md) and the v0.2 briefs, for all game work. The research sections of the framework (§1–4), the research schema and the v0.2 engine contract stay valid. The contract grows additively (§8).
>
> **Revisions:**
> - **Revision 2** applies the owner's instruction: *"Keep it as realistic as possible: game-like in its mechanics, but hardcore and realistic in its story, interactions, and events."*
> - **Revision 3** applies the follow-up: *"Simplify the single-match flow slightly; the actions each day in the game should not be too cumbersome."*
> - **Revision 4** applies: *"I'm not trying to force full backpack-management gameplay mechanics into it—it's just to make items easier to display and interact with."* It also reworks the design for engagement after an honest review of the feel prototype. The new prototype is [here](https://claude.ai/artifact/D4dWPpWyiijzEXNsPiwC7o).
>
> §1 lists what changed in each.
>
> **Inputs:**
> - the owner's proposal (`briefs/inventory-ui-and-risk-futures-proposal.zh.md` on branch `proposal/inventory-ui-and-risk-futures`);
> - GPT/Codex's playable slice (branch `engine/zh-household-demo` at `ebfc169`);
> - Claude's halted card-shop prototype ([archive](../archive/README.md));
> - a prediction-market snapshot ([`content/reference/market-snapshot-2026-11-30.json`](../content/reference/market-snapshot-2026-11-30.json)).

---

## 0. In one minute

- **Two layers, two rules.**
  - *How you play* is a game: items you can see and touch, a light daily plan, hands-on moments that take skill, clear feedback, goals and progression.
  - *What you play* is reality, played hard: the story, every interaction and every event follow how the world actually works, with sources, real timelines and consequences that stay.
  - When the two collide, the mechanic bends, never the reality.
- **Five pillars:**

  | Pillar | What it means |
  |---|---|
  | **Show it** | Your real shelves show what you have; tap an item to see it or use it. No packing puzzle. |
  | **Use it** | Real procedures as short hands-on moments, at the moment they matter. |
  | **Live it** | Your real-looking flat, in first person, through hours that unfold on a real timeline. |
  | **Know it** | You know only what reaches you, through the channels a real household has. |
  | **Read the odds** | Real-world crowd forecasts and base rates. These stay outside the story, in the briefing and the debrief. |

- **Play the same night twice.**
  - The first run starts cold, with what a typical family already has.
  - Then you prepare with a real budget and replay the same night.
  - The debrief compares the two.

  The loop is struggle, prepare, replay. It is also how preparedness changes in real life.
- **Hardcore by default.** No undo and one autosave. Information is partial, every action costs real time, bodies and money are real, and outcomes can be serious. They are told plainly, never graphically.
- **Built on GPT's engine.** It keeps its tested core and gains an hour-by-hour clock, a model of what the household knows, and people with bodies.
- **First milestone (M1, "Summer blackout, for real"):** one scenario, 栖河里 Tower 3, 14th floor, a July evening.
  - Played twice: unprepared, then prepared, on the same night.
  - Three days on a real clock. Each day is one morning plan of up to three tasks (each a short scene with a person), at most two interruptions, and an evening family scene.
  - Four scenes: living room, storage closet, balcony, stairwell and lobby.
  - Hands-on moments: finding light in the dark, catching water as the pressure drops, tuning the radio at bulletin time, and setting up the solar panel as a morning task.
  - Notices, group chat, SMS alerts and radio bulletins.
  - A debrief that shows what you knew next to what was actually happening.

**The first minute of M1**

> 19:40, a Thursday in July. It is 33 °C outside. The air conditioner clicks off mid-cycle and the fridge falls silent. Down in the courtyard someone shouts that the lift is stuck between 8 and 9.
>
> The family group chat lights up, then your phone drops to one bar. The headlamp is on its hook by the door, where you put it during prep. The crank radio hasn't been charged since spring.
>
> In the bathroom the tap coughs air. On the 14th floor the building's booster pumps are down, and the roof tank is draining.
>
> Fill the bathtub from what is left? Or go down eight floors in the dark to check on Grandma, whose insulin is in a fridge that has just stopped?

---

## 1. What changed

### Revision 4: engagement, and items for display rather than puzzles

**An honest review of the first feel prototype:**

| Part | Verdict |
|---|---|
| Packing the closet | A chore with no stakes. "Tidy up" made it trivial, and the drama came much later. |
| The solar setup | A slider toy: satisfying for a minute, then done, with abstract stakes. |
| The blackout night | The strongest part. |
| The day | Collapsed into a menu and a text log: no faces, obvious choices, invisible consequences. |

**What revision 4 changes:**

| Area | Revision 3 | Revision 4 |
|---|---|---|
| Items and storage | A grid inventory with footprints, rotation and shelf weights | Items shown on real shelves, easy to see and tap; space is a simple capacity bar. No packing puzzle. (The owner's intent: the backpack-style view is for display and interaction, not a mechanic.) |
| First run | Prep first, then the crisis | A cold open: the first run uses what a typical family already has. Then prepare with a real budget and replay the same night, with a side-by-side debrief. |
| Hands-on | Setups done during prep | Moments at the dramatic beat: find a light in the dark, catch water as the pressure drops, tune the radio at bulletin time. The solar panel is a morning task. |
| Day tasks | Resolved into log lines | Each task is a short scene with a person and one real trade-off. |
| Stakes | Numbers on an evening card | A family strip (you, partner, child, Grandma) with live status. The goal and stars are always visible. The evening is a family scene. |
| Water | One pool | Drinking water and bathtub water (flushing and washing) are tracked separately, as in reality. |
| Where things are kept | Grid coordinates | One realistic choice, such as whether the light hangs by the door. It matters in the dark. |

### Revision 3: a lighter run

| Area | Revision 2 | Revision 3 |
|---|---|---|
| Run flow | Six beats: briefing, prep, the hours before, crisis, aftermath, debrief | Four steps: **set up**, **prep**, **the crisis**, **aftermath and debrief**. The hours before become the crisis's opening plan when a scenario gives warning. |
| A day | Four slots, each choosing an action card, plus interruptions | **One morning plan** of up to three tasks that must fit the day's waking hours. The day then plays itself. At most two interruptions. One evening card. |
| Routine needs | Chosen as actions | Automatic: meals, drinking water, sleep, hygiene and medicine follow the house rules set in prep (adjustable each evening). |
| Hands-on segments | Whenever an item is used | The first time an item is used, or when conditions change. After that, the result applies automatically. |
| Decisions | Many small ones | About three to five meaningful ones per in-game day. |
| Length | 25–35 min | About 20–30 min |

### Revision 2: realism

| Area | Revision 1 | Revision 2 |
|---|---|---|
| Core rule | "Fun first; accuracy backstage." | "Game-like mechanics, real-world substance." Realism moves to the front of story, interactions and events. |
| Time | Three action slots a day; crises more frequent than life | A real hour clock; every action costs real minutes or hours; crises follow real base rates in campaign mode. |
| Failure | Fail forward, with outside help arriving | Real consequences that last. No rescue on cue. One autosave; outcomes can be serious. |
| Story | Not specified beyond tone | A story bible: a real-feeling compound, a cast of people with lives, real channels and documents, aftermath reports that tie each crisis to an AI warning shot. |
| Events | Asset-library event cards | Hour-by-hour cascades built from real incidents and standards, with ranges and sources. |
| Information | Rumours as a mini-game | A full model of what you know: notices, chats, SMS, radio, neighbours, with delay and error. The debrief compares what you knew with what was true. |
| Prediction markets | In-world TV ticker and quiz | Outside the story only (briefing and debrief). A Chinese household's TV wouldn't show Polymarket. In-world, you forecast what matters to you: "how long do we plan for?" |
| Money | Points | Renminbi with sourced price bands, if decision D5 agrees. |
| Feedback | Juice: particles, shake, cosmetic decorations | Diegetic sound and touch: the AC clicking off, the stairwell echo, radio static. Progression is in skills, relationships and knowledge, not decorations. |
| Research | Supporting | On the critical path. Gemini's sourced timelines and procedures come before scenario writing (workstream W). |

---

## 2. The rule: game-like mechanics, real-world substance

| Layer | Rule | Examples |
|---|---|---|
| **Mechanics:** how you play | Game-like. Clear rules, visible feedback, skill expression, goals, scoring, progression. | Items on shelves you can see and tap; hands-on moments; a daily plan of up to three tasks; segments you can get better at; stars; a calibration score; skills and relationships that carry over |
| **Substance:** what you play | Hardcore realistic. Every story beat, interaction and event follows how the world actually works, and has a source. | Solar physics; the real Chinese broadcast bands; blackout cascades timed from real incidents; people who behave as disaster research says they do; consequences that persist |

**When they collide, the mechanic bends:**
- **Space** is one capacity bar in litres, but item volumes and closet sizes come from real measurements.
- **Play time** is compressed by *skipping* hours, never by shortening them. The clock always shows real time.
- **Scores** summarise outcomes; they never replace them. The household's state is the outcome.

---

## 3. Realism charter

Ten rules for every story beat, interaction and event. A scenario ships only after its realism review (task W9) passes them all.

1. **A real anchor for every event.** Each one traces to a documented incident, an official standard or guideline, or an engineering fact, recorded with a source ID in the research ledger. Fiction is allowed only for names, places and people.
2. **Real timelines.** Sequences and durations follow sources, with ranges. The clock shows real hours. Play is compressed by skipping time, never by speeding up physics.
3. **Real procedures.** Interactions follow how the task is actually done, including how it actually fails:
   - partial shade on a panel;
   - the wrong input port;
   - an antenna in the wrong place;
   - too little contact time for a water tablet;
   - stairs in the dark.
4. **Real numbers.**
   - Items carry real specifications (W, Wh, L, kcal, kg, shelf life) and sourced price bands.
   - No magic items, no crafting from nothing, no instant healing.
   - No brands.
5. **Real information.** The household knows only what reaches it, with realistic delays, gaps and errors. Official notices lag, rumours move faster, and some truths arrive weeks later or never. The channels are:
   - the lobby board, the property-management and owners' WeChat groups;
   - SMS alerts, radio and official accounts;
   - neighbours at the door.
6. **Real people.** Neighbours, property staff and community workers behave as disaster research says people behave. Most are calm and helpful. Some are stubborn, overstretched or opportunistic. No mass panic as a trope, and no villains for drama.
7. **Real consequences.** Harm, debt, spoiled food, lost trust and health effects persist through the run and, in campaign mode, into the next crisis. Within a run there is no undo.
8. **Real stakes, no spectacle.** Outcomes can be serious: hospitalisation, evacuation to relatives, savings lost to a scam. They are told plainly, never graphically. The fatality policy is decision D8.
9. **Real odds, outside the story.** The story world never shows prediction markets. Crowd forecasts and base rates live in the briefing and the debrief, labelled with source and date.
10. **Real safety.** Realism never becomes instructions for dangerous acts:
    - Generators indoors, charcoal braziers and overloaded power strips appear only as consequences carrying the correct lesson.
    - Medical content is non-prescriptive: recognise, keep safe, get help, and follow the product's own instructions.

### What "hardcore" means in play

- **Realistic difficulty is the default.**
  - The game gives no hints beyond what a real person would know.
  - One autosave per run (ironman). Failure can come early.
- **Guided mode is optional,** for classrooms and accessibility. The physics are the same, plus an adviser's hints and pause-to-learn cards. It never uses easier numbers.
- **Time is the scarcest resource.** Some real costs (placeholder values, to be sourced in W3):
  - 14 floors down and up with 20 litres: a long time and a sore back.
  - A shop queue: one to three hours.
  - Cooking without power: slow, or impossible on an induction hob.
- **Bodies are real, modelled without clinical claims.** Heat and cold exposure, hydration, fatigue, sleep loss, chronic medication on hand, falls on dark stairs.
- **Scarcity is real.** Shelves empty in realistic order (water, batteries and candles first), prices rise, cash runs out, deliveries stop.

---

## 4. The game

### 4.1 Modes and the shape of a run

| Mode | What it is | Length |
|---|---|---|
| **Scenario** (M1) | One realistic crisis, start to finish, in four steps (below). | About 20–30 min, with a checkpoint each in-game morning |
| **Campaign** (M3) | Years of ordinary life in the same flat. Quiet months pass in a few decisions: budget, maintenance, expiry, rotating stock. Crises arrive at real base rates: scams and short outages often, multi-day blackouts rarely, pandemics very rarely. AI-linked incidents are weighted by the world track (plateau, steady or fast). | 60–90 min per campaign, in sittings |

**A scenario run, in four steps:**

| Step | Layer | The player | Time |
|---|---|---|---|
| **1. Set up** | Meta | One screen: household, home, scenario. A briefing card shows real-world base rates and crowd forecasts for this kind of crisis; "Guess the crowd" is optional. | ~1 min |
| **2. Prep** | Story | **Skipped in the first run.** Shops on the phone with a real budget and limited closet space; deliveries take realistic days, which are skipped. Decides where the light is kept and how much cash stays at home. Picks the house rules (§4.3). | ~3–5 min |
| **3. The crisis** | Story | Three days (in M1). Each day: a morning plan, the day playing itself, at most two interruptions, an evening card (§4.3). If the scenario gives warning (a heat-wave grid alert, a typhoon, a maintenance notice), it opens with a short plan for the last hours: up to two tasks. Sudden crises give no warning. | ~12–18 min |
| **4. Aftermath and debrief** | Story, then meta | Restoration and cleanup. Weeks later, the investigation summary arrives: what really happened, and the AI warning shot behind it. Then the debrief:<br>• what you knew next to what was true;<br>• the household's outcomes;<br>• what helped;<br>• your forecast score;<br>• the case file;<br>• real-world odds;<br>• "try again with changes". | ~3 min |

**The core loop: struggle, prepare, replay.**
1. **The first run** starts at 19:38 with no prep. The family has what a typical urban household has: a half-charged power bank, birthday candles, an old torch in a drawer, a few bottles of water, instant noodles, ¥23 in cash.
2. **After the debrief,** the player prepares with this month's spare money (renminbi, sourced price bands) and replays **the same night with the same seed**.
3. **The second debrief** compares the two runs side by side: water at the end of day 1, power left, Grandma's insulin, stars.

What makes the loop pay off (learned from prototype v3):
- **The first debrief names what was missing,** in the player's own story: "the torch in the drawer died after ten", "the pots were full and the tap still ran".
- **The shop remembers.** Each item that would have helped carries a "last time" note from the player's own run.
- **The second debrief names cause and effect:** "buckets → 40 litres of drinking water caught (last time 20)". It is just as honest about purchases that did nothing: "the solar panel: bought, but no time was set aside to put it out"; "the 80,000 mAh bargain: half a charge, then it got hot". 

Players feel why a headlamp by the door, a cool bag for Grandma's insulin or ¥300 in cash matters, because they lived the night without them.

### 4.2 The five pillars, with their realism specifications

**Show it: your shelves**

*Mechanic:*
- What you own sits visibly on the shelves of a real closet, drawn as the real objects.
- Tap an item to see what it is, what it does and how to use it.
- New purchases are marked. A simple bar shows how full the closet is. **There is no packing puzzle:** items arrange themselves.

*Reality:*
- **Space is a real limit.** Closets in Chinese flats are small, so 20 litres of bottled water crowds out other things (W7). The v0.2 litre check is the whole rule.
- **Where something is kept matters, in one realistic place: light.** A headlamp on the hook by the door is in your hand at 19:40. One in the closet means searching with a phone light. Frozen ice packs live in the freezer, and cash at home is only there if you chose to keep it.
- **Shelf life and charge are visible and real.** The power bank you never recharged is half empty.

*Traps, realistic:*
- A counterfeit "80,000 mAh" power bank: lighter than a real 20,000 mAh one; barely charges a phone and gets hot.
- Bulk bargains that eat the closet.
- Candles as your only light, which ties into the building fire.

Their consequences follow real incident patterns (W2).

**Use it: hands-on moments**

*Mechanic:* a moment is 10–30 seconds of doing, at the dramatic beat, never as homework in prep.

| Moment | When | What you do |
|---|---|---|
| **Find a light** | 19:40, if your light isn't by the door | Sweep a phone beam over the closet and pick what to use. The torch is dim and will die; candles are bright but a fire risk; the headlamp is right. |
| **Catch the water** | 19:52, as booster pressure falls | Plug the bathtub first, open the tap, and send your partner to fill pots and buckets in the kitchen. Kitchen water is drinkable; bathtub water is for flushing and washing. Containers, not flow, are the limit. |
| **Tune the radio** | 21:00, bulletin time | Crank, extend the antenna, move to the window, and find the station through static before the bulletin ends. |
| **Set up the panel** | A morning task | Pick the spot that avoids the laundry rack in the morning and the neighbouring tower after 15:00, pick the right port, and tie it down on the 14th floor. |

The result stands and the time is spent. A moment doesn't repeat once its result is known.

*Reality:* each segment is a real procedure with its real failure modes (§7). Guided mode explains; realistic mode lets you find out.

**Live it: first-person scenes**

*Mechanic:*
- Hotspots, navigation, and a slow, gentle parallax.
- Lighting is game state: day, dusk, night, blackout. In a blackout your pointer is the beam of whatever light you actually have.
- The HUD lives in the room: the wall clock and calendar, the phone's status bar, the water jug's level, family faces, the wallet.

*Reality:*
- **Realistic interiors** of a 2010s Chinese high-rise: two bedrooms and a living room, a balcony with a laundry rack, a gas or induction hob, a floor drain in the bathroom, an electric water heater. The stairwell has fire doors and emergency lighting, and the lobby has a notice board and the property office.
- **The view outside is part of the state.** Neighbouring towers go dark block by block; the stairwell's emergency lights fade when their batteries do (W3).

**Know it: information**

*Mechanic:*
- The phone, the lobby board, the radio and the door are where information arrives.
- Each piece of information has a source, a time, and a truth that may be hidden.
- Verifying costs time or battery; acting on bad information costs more.

*Reality:*
- **Real channels and formats** (style guide W6):
  - property notices, in officialese, on A4 paper on the lobby board;
  - owners' group threads: the organiser, the rumour-sharer, the complainer, the quiet expert;
  - SMS alerts;
  - radio bulletins on a real cadence;
  - community workers at the door.
- **Fictional names, no real seals.** All names, agencies and logos are fictional. Documents carry no real official seals, and in-game documents carry a subtle "游戏内容" (game content) mark (see risks).
- **The debrief** puts the household's knowledge timeline next to the true timeline.

**Read the odds: the meta layer only**

- **Briefing.**
  - Real-world base rates for this kind of crisis (from research, W4).
  - Two or three crowd forecasts (from the snapshot, §14), each with platform, date and link.
  - "Guess the crowd": guess the price, then see it and learn why markets disagree.
- **In the story, the forecast is yours.** "How long do we plan for?" sets the household's rationing plan. It is scored against what happened, a Brier-style calibration score, which teaches normalcy bias and the planning fallacy through your own decisions.
- **Debrief:** your calibration history, plus "here is how often this happens in the real world".

### 4.3 The day loop

A day asks for a few meaningful decisions, not a stream of small ones. The target is about three to five per in-game day.

**1. Morning: plan the day.** One screen, the whiteboard on the fridge.
- Pick **up to three tasks** from the day's short list, usually five to seven options that fit the situation.
- A time bar shows the waking hours. Each task shows its real typical duration (a range), what it gets you, and what it risks. The plan must fit the bar.
- The order is automatic, and fixed-time tasks (the noon bulletin, the water distribution at 14:00) go to their time.
- "Same as yesterday" pre-fills the plan.
- M1 examples:
  - fetch water from the gate (1.5–2.5 h with 14 floors of stairs; heavy);
  - queue at the corner shop with cash (1–3 h; stock uncertain);
  - check on Grandma on 6F (30–60 min);
  - listen to the noon bulletin (15 min; needs a charged radio);
  - cook a hot meal on the gas hob (about 1 h);
  - help Old Song carry water (1 h; he remembers);
  - rest through the hottest hours.

**2. The day plays out as short scenes.**
- **Each chosen task is a short scene with a person and one real trade-off.** M1 examples:
  - **Grandma's flat:** she is 33 °C and says "I'm fine". Move her up eight floors, leave water and cool her flat, or ask the 9F nurse to call by.
  - **The corner shop:** cash only. Use cash, ask Wang to let you pay later, or try a QR code with one bar of signal.
  - **The gate:** someone takes four cases and the volunteer lets it go, while A-Jie sells water at four times the price. Queue, buy, or speak up.
  - **Old Song on 17F:** helping him costs an hour and your back. He lends you his radio.
- Between scenes, the clock skips and the room changes: light moves, the water jug drops.
- **Routine needs are automatic.** Meals, drinking water, sleep, hygiene and medicine follow the house rules and draw on real stock.
- **The family strip is always visible:** you, your partner, your child and Grandma, each with a live status, plus the goal ("get through until the power returns; look after Grandma") and four stars:
  - everyone well;
  - Grandma safe;
  - didn't fall for a rumour;
  - helped a neighbour.

**3. Interruptions: at most two a day.** A knock at the door, a call, a rumour in the group, the smell of smoke. Each is one decision with two or three options and a real cost in time, money or risk. Lesser events go into the evening card instead.

**4. Evening: a family scene.**
- A few lines from the family, such as the child saying "I'm thirsty" or your partner asking about a rumour.
- What changed, in plain words, shown also in the room itself.
- Tomorrow's outlook, as far as the household knows.
- A chance to change the house rules.
- Then the checkpoint.

**House rules.** Set in prep and adjustable each evening; they carry the realistic trade-offs, so routines don't need clicks.

| Rule | Options |
|---|---|
| Water | Normal, careful, minimum (litres per person per day, from sources) |
| Who checks on whom | Grandma, the 6F neighbours; how often |
| Information | Official channels only, verify before acting, or follow the group |
| We plan for … days | The household's own forecast: it sets rationing, and the debrief scores it |

**The clock underneath.** The engine still runs a minute clock from T0. Tasks take real durations drawn from research, and events fire at their real minute. The player simply doesn't have to drive it slot by slot.

**The hours before.** When a scenario gives warning, the crisis opens with a short plan on the same loop: up to two tasks in the time left, such as filling water, charging, getting cash or checking on relatives.

### 4.4 Bodies, people and money

- **Household members** carry plausible, non-clinical state, with thresholds from sources and review:
  - hydration, heat or cold stress, fatigue, sleep;
  - medication on hand, and the cold chain where it applies;
  - mobility (Grandma can't do stairs; a child can't carry water);
  - mood, and trust in your decisions.
- **NPCs** have availability (on shift or at home), state (their own shortages) and a relationship with your household that remembers help and slights. Behaviour rules come from disaster research (W5).
- **Money is renminbi**, if D5 agrees, with sourced price bands and no brands.
  - Budgets come from the household's realistic monthly spare money.
  - Prices rise in a crisis within what regulation allows. Cash is physical and runs out. Mobile payment works only when the network does.

### 4.5 Progression and sound

- **Progression is realistic.** Between scenarios, and over a campaign, you gain:
  - **skills**, which take time and money: a first-aid course, learning the radio, knowing the stairwell;
  - **relationships**: the 17th-floor neighbour who helps because you helped;
  - **knowledge**: field notes and case files;
  - **better equipment**, bought with money that is real.

  No cosmetics. Stars per scenario: everyone healthy; no money lost; neighbours helped; nothing wasted.
- **Diegetic sound** carries the feedback:
  - the AC clicking off, the fridge compressor stopping;
  - the lift's alarm bell, the stairwell echo;
  - gurgling pipes, radio static and voices;
  - phone vibrations, a distant siren.

  Haptics on phones for cranking and tuning. Sound is off until turned on. Reduced motion is respected.

### 4.6 From the asset library: keep, hide, drop

| Keep, felt as play | Keep, made realistic | Drop |
|---|---|---|
| Traps; maintenance (visible ageing); household mood and trust; cascades; compound crises (campaign) | Rumours become the knowledge model; signals become real precursors that are easy to miss; family mood follows real causes (heat, sleep, worry) | Tier labels T0–T4; attention pips; trust deltas; coverage tables; cosmetic decorations; crises at unrealistic frequency |

---

## 5. Story bible (outline)

**Setting: 栖河里, a fictional riverside compound in a fictional Chinese city.**
- **The buildings:** a dozen 2010s high-rise towers, 18 to 33 floors. The upper floors depend on secondary water supply and booster pumps.
- **Who runs it:**
  - a property-management company, understaffed at night;
  - an owners' committee;
  - the community residents' committee, with grid workers.
- **Nearby:**
  - a community health station;
  - a corner shop at the gate, a supermarket a kilometre away, a district hospital three kilometres away;
  - a river that floods in some years.
- **Time:** the near future, 2027.

**Household.** Selectable, realistic profiles drive the needs, for example:
- the Lin family on 14F: two working parents, a six-year-old, and Grandma, who has diabetes and uses insulin;
- a young renter on 21F doing gig work;
- a retired couple on 6F.

**Cast.** Each has a life outside the player's needs:

| Person | Their role in a crisis |
|---|---|
| **Zhou**, property maintenance lead | Practical and stretched thin. Writes the notices, knows the pump room, can't be everywhere. |
| **Chen**, community grid worker | Goes door to door for the elderly. Relies on a phone with dying battery and instructions from above that arrive late. |
| **Old Song**, 17F, retired electrician and radio amateur | Knows what is going on before anyone. Gruff. Trades knowledge for help with the stairs. |
| **Fang**, 9F, nurse | Often at the hospital on a long shift. Sound, non-prescriptive advice when she's home. |
| **A-Jie**, 3F, delivery rider | Knows which shops are open. Sometimes resells water at a markup: realistic opportunism, not villainy. |
| **Wang**, corner-shop owner | Cash only when the network fails. Rations sales per family. Honest but under pressure. |
| **The owners' group** | A chorus: the organiser, the rumour-sharer, the complainer, the quiet expert, the elderly member who sends voice messages. |
| **Family members elsewhere** | The relative who calls. In M2, a cloned voice will use exactly that relationship. |

**Tone:** plain, specific and sensory; humane, not sentimental. No exposition dumps: the world speaks through documents and people. Chinese first, with officialese for notices and colloquial speech for chats.

**Shape of each scenario:**

| Phase | What happens |
|---|---|
| **Precursors** (days to weeks) | Easy to miss: a flicker, a news item from abroad, a maintenance notice, odd chatter. |
| **Trigger** | The event itself. |
| **Cascade** | Hour by hour, systems fail in the order they really fail. |
| **Plateau** | Days of making do. |
| **Uneven recovery** | Block by block, with false starts. |
| **Aftermath** | Weeks later, the investigation summary. |

**The aftermath summary is where the AI warning shot becomes concrete.** For example: an AI-assisted dispatch system acted on poisoned data; an agent pushed a bad configuration to a payment-clearing service; a cloned voice was made from a short video.
- Each cause is modelled on real capability evidence from the research catalog.
- Each is labelled as a plausible scenario.
- Each is linked in a case file to the real incidents it echoes.

### M1 scenario sketch: 盛夏停电 (summer blackout)

All times and thresholds below are **placeholders**. They become real numbers only after W2 and W3 deliver sources; B6 writes the final script from them.

| When | What really happens | Systems | What reaches the household | Decisions |
|---|---|---|---|---|
| T−3 d | A brief flicker. A news item about a grid incident abroad, AI suspected. | — | Group-chat jokes; a phone headline | Notice it or not; check your stock |
| T−1 d | Heat-wave alert. The grid company asks for orderly power use. | Grid under strain | SMS alert; property notice | The hours before (if heeded): water, charging, cash, Grandma's medicine |
| T0, 19:40 | District-wide outage. Residents don't know the cause. | Power down; lifts stop; AC off; traffic lights out | Darkness; shouting; the group chat spikes | Light; check on family; a lift entrapment two towers over |
| T+0–1 h | Booster pumps stop; the roof tank drains; upper floors lose water (threshold floor from sources). | Water pressure down above floor N | The tap sputters; the chat | Fill containers or the bathtub from what is left |
| T+1–4 h | Some base stations exhaust their backup batteries; the network congests. | Telecom degraded | Messages fail; one bar | Save the phone; turn to the radio |
| ≈T+4 h | The fridge passes its food-safety window. | — | — | Triage the fridge; keep Grandma's insulin cool, following the product instructions |
| Night 1 | Flats heat up; sleep fails. Candles come out across the tower, and a small fire starts on 11F. | — | Smell of smoke; Zhou knocking | Fire safety; check on elderly neighbours |
| Day 2 morning | The corner shop opens, cash only, rationed. Water sells out before ten. | Payments down | A queue; a handwritten sign | Go down 14 floors? How much cash? Time in the queue |
| Day 2 midday | Water distribution starts at the gate; the schedule is posted. | — | A notice; a loudspeaker; the radio | Carry water up; help 6F or not |
| Day 2 evening | A rumour that tap water will be contaminated when it returns. Partly true: a precautionary boil advisory follows. | — | The chat says one thing, the radio another | Verify; decide |
| Day 3 | Partial restoration block by block. Your tower's time is uncertain. | Power partial | SMS; radio; lights in the next tower | Ration according to your own forecast |
| Week 3 | The investigation summary. | — | A news article | Case file; debrief |

---

## 6. Event model

**Event card template.** Content defines each card; GPT validates them.

| Field | What it holds |
|---|---|
| `anchors` | Source IDs: incidents, standards, measurements. |
| `trigger` | A time window, a condition, or a chain from another event. |
| `timing` | A distribution from sources, not a single number. |
| `systems` | Effects on power, water pressure and quality, telecoms, payments, transport, shops, health services. |
| `information` | Which facts are released, through which channel, with what delay, and how accurate. |
| `people` | NPC reactions, chosen by the behaviour rules. |
| `options` | Player responses, each with a duration, a cost, a risk and its consequences. |
| `followUps` | Chained events and the cascades they open. |

**Cascades** are sequences timed from real incidents, such as booster pumps → upper-floor water → toilets → hygiene, or base-station batteries → payments → cash-only. Each step carries its own timing distribution, not a fixed number of days.

**Variance** comes from documented ranges. A seed picks within those ranges, so two runs of the same scenario differ the way two real nights would.

**Base rates.** Campaign mode draws crises at real frequencies (W4):
- telecom fraud attempts and short power interruptions are common;
- extreme-weather stress is seasonal;
- multi-day blackouts, floods and outbreaks are rare;
- AI-linked incidents follow the world track and the research catalog, and are shown next to crowd forecasts in the briefing.

**Candidate anchor incidents** (W2). These are candidates only. Gemini sources and verifies each before anything uses it, and in the story they appear fictionalised:

| Incident | What it anchors |
|---|---|
| 2025 Iberian blackout | Sudden regional outage: lifts, transport, cash, radios |
| 2008 southern China ice storm (e.g. Chenzhou) | A city without power and water for many days |
| 2021 Zhengzhou flood | Power, water and telecoms lost together in a Chinese city |
| 2021 Texas winter storm | Cold, boil-water notices, CO poisoning |
| 2003 Amoy Gardens SARS outbreak | Spread between flats through dry floor drains |
| 2022 Shanghai lockdown | Household food supply and group buying |
| 2024 CrowdStrike outage | Payments, airlines and hospitals stopped by one bad update |
| 2024 Hong Kong deepfake video-call fraud | Synthetic people in a corporate call |
| 2023 Baotou AI face-swap fraud | AI impersonation used to steal money in China |
| 2022 Sichuan heat-wave power rationing | Rationed power under extreme heat |

---

## 7. Interaction specifications

Each segment lists the real procedure, the variables the player controls, the ways it really fails, the model that turns inputs into outcomes, and the research it needs. Numbers come from W8; none are final here.

| Segment | Real procedure and variables | Real failure modes | Model (GPT, D3) | When |
|---|---|---|---|---|
| **Solar panel** (folding panel + power station) | Choose a spot (shade from the railing and neighbouring towers, hour by hour); azimuth and tilt; unfold fully; read the station's input label; connect with the right adapter to the solar input; series or parallel within the input limits; secure it against wind. | Partial shade collapses output; wrong port or polarity; series wiring over the voltage limit; heat derating; dust; the station overheating in the sun; building rules against hanging things outside the railing. | Rated W × irradiance(hour, season, latitude, cloud) × angle × shade × temperature × conversion efficiency, giving W per hour and Wh per day. The live meter and the simulation use the same function. | M1 |
| **Crank radio** | Charge by cranking (realistic crank-to-listening ratio); pick the band (FM; MW at 9 kHz steps in China; shortwave); extend the antenna for FM, rotate the whole radio for MW; move near a window; tune through static; listen at the bulletin times; write down what matters. | Wrong band; the station drifts; noise from the power station's inverter; concrete blocking the signal; a flat battery; missing the bulletin time. | Reception(band, antenna, position, hour, interference) gives which bulletins are heard, and how clearly. | M1 |
| **Find a light** | Sweep a phone beam over the closet in the dark; choose the torch, candles, headlamp or radio light. | A dead torch battery; candles near curtains; a phone flashlight draining the only phone. | Light quality and duration per source; fire risk for open flame; phone drain | M1 |
| **Water: catch, carry, treat** | Catch: plug the tub, open the tap, send someone to fill drinkable containers in the kitchen while pressure lasts. Carry: from the distribution point up the stairs. Treat (M2): by boiling (if the gas works), a hollow-fibre filter, or tablets, keeping clean and dirty sides apart and labelling containers. | No plug in the tub; too few containers; the pressure ends mid-fill; a fall on dark stairs; filters stop germs but not chemicals; too little contact time; a dirty container. | Litres from pressure over time and container capacity, split into drinking and utility water; carrying time and fatigue by floors and kg; safe litres; illness risk. | Catch: M1. Carry: M1 day task. Treat: M2. |
| **Power budget** | Plug devices into the station within continuous and surge watts; watch the runtime; schedule by priority. | A fridge's compressor surge; inverter losses; a phone draining faster while it searches for signal. | Wh accounting with conversion losses and surge checks | M2 |
| **The call** (cloned voice) | A relative's voice asks for money now. Use the family codeword, hang up and call back on a known number, check with another relative, use the anti-fraud channels (W2 confirms which). | Time pressure; a plausible story; the real relative unreachable because the network is down. | Each script step sets the money at risk; real fraud scripts from W2 | M2 |
| **Rumour check** | Check the timestamp and origin; spot recycled photos; compare with the notice board and the radio; ask Zhou or Chen directly. | A forwarded screenshot of a screenshot; an old disaster photo; a real notice with a wrong date. | The knowledge model updates; acting on false information costs time and money | M2 |
| **Drain and door seals** | Refill the water traps of floor drains, seal unused drains, close the bathroom door, run the exhaust fan only when it helps. | Traps dry out again within days; a missed drain. | Exposure between flats in outbreak scenarios | M3 |
| **Lift entrapment** (if it is you) | Press the alarm, use the intercom, stay calm, don't force the doors; wait for property staff or the fire service. | The intercom is dead in the blackout; the phone has no signal. | Waiting time from sources; stress | M2 |
| **Heat or cold care** | Recognise the danger signs; cool water, shade and airflow (or layers, in winter); fluids; get help from the community health station when it is needed. | Missing the signs in an elderly person who says "I'm fine". | Body state thresholds, non-clinical and reviewed | M1, as tasks and house rules |

---

## 8. Architecture and contract additions (additive)

**Boundaries:**
- **The engine** decides outcomes. It never handles real-time input.
- **The frontend** renders and collects input. It never decides outcomes.
- **Content** holds the numbers, timelines, sources and effect tables.

**Existing behaviour stays.** These keep working unchanged:
- `checkPlan`, `coverage`, `simulate`, `suggest`, `stressTest` and `shoppingList`;
- storage capacity, which stays the v0.2 litre check (`OVER_STORAGE`).

The sketch below shows intent. Claude writes the final types in C1; GPT may rename them in review.

```ts
// Show it (revision 4: display, not a packing puzzle; capacity stays the v0.2 litre check)
export interface KeepSpotDef { id: string; label: string; sceneId: string; reachableInDark: boolean }   // 'door-hook', 'closet', 'freezer', 'bedside'
// HomeDef gains: keepSpots, startingItems (what a typical household already has: the first run's loadout)
// ItemDef gains: interactionIds?, priceBand {min, max, currency, sourceIds}, keepSpots? (where it may be kept)
// Loadout gains: keepAt?: Record<itemId, keepSpotId>      // e.g. the headlamp on the door hook

// Use it
export interface SetupRecord {
  interactionId: string; itemId?: string;
  inputs: Record<string, number | string | boolean>;   // physical choices and their timing: spotId, port, frequency, tubOpenAtS…
  atMinute?: number;
}
// Engine gains: previewInteraction(content, ctx, record): { value: number; unit: string; quality: number; failures: string[] }
//               (the same function drives the live meter and the simulated yield)

// Live it: the day loop on a real clock (revision 3)
export interface HouseRules { water: 'normal' | 'careful' | 'minimum'; checkOn: string[]; info: 'officialOnly' | 'verifyFirst' | 'followGroup'; planForDays: number }
export interface TaskDef { id: string; minutes: Distribution; fixedAtMinuteOfDay?: number; needs?: string[]; effects: EffectRef[]; options?: OptionDef[]; personId?: string; risks?: RiskRef[]; sourceIds: string[] }
export interface DayPlan { day: number; taskIds: string[]; houseRules?: HouseRules }          // at most tuning.tasksPerDay (3)
// A prompt pauses the clock: a task's scene or an interruption (one choice), or a hands-on moment.
export interface Prompt { kind: 'task' | 'interrupt' | 'moment'; id: string; atMinute: number; optionIds: string[] }
// Engine gains: startRun(content, request): RunState                          // no loadout → the home's startingItems (the cold open)
//               dayOptions(content, state): TaskOption[]                       // the day's short list, with typical durations as the household knows them
//               planDay(content, state, plan): DayProgress                     // runs the clock until a prompt or the end of the day
//               answer(content, state, promptId, optionId): DayProgress        // resumes the day
//               perform(content, state, record: SetupRecord): DayProgress      // completes a 'moment' prompt and resumes
//               finishRun(content, state): RunResult                           // same shape as simulate(), so debrief and stress tests stay
// DayProgress = { state, beats, scene: SceneState, prompt?, evening? }; at most tuning.interruptsPerDay (2) interruptions
// Night moments (find a light, catch the water, tune the radio) sit in the script at their minute; the engine pauses on a
// 'moment' prompt, and the frontend sends back what the player did as a SetupRecord.
// Replays: the same request and seed with a different loadout reproduce the same night, so two runs compare exactly.
// RunState gains: clockMinute; houseRules; members[] (hydration, thermal, fatigue, sleep, meds, mobility, mood);
//                 npcs[] (availability, needs, relationship); money (cash, digital, available?)

// Know it
export interface Fact { id: string; truth: boolean | number | string; revealAt?: number }
export interface Message { factId: string; channel: 'notice' | 'groupChat' | 'sms' | 'radio' | 'person' | 'news'; atMinute: number; claims: unknown; accurate: boolean; sourceIds: string[] }
// RunState gains: known: Record<factId, { value; channel; atMinute; verified }>;  RunResult gains: truthTimeline, knowledgeTimeline

// Read the odds (meta layer)
// MarketRef as in the snapshot; Engine gains: scoreForecast(forecast, outcome): { brier: number }
```

---

## 9. Answers to the proposal's open questions

1. **Does the grid map one-to-one to volume and capacity?**
   *Revision 4:* there is no grid. The backpack-style view is for display and interaction only.
   - Items are drawn on real shelves and arrange themselves.
   - Capacity stays the v0.2 litre check (`OVER_STORAGE`), with real dimensions from W7.
   - The one placement that matters is modelled as a keep spot (`Loadout.keepAt`): where the light is kept, the ice packs in the freezer, cash at home.
2. **Where is the boundary between the segments and the engine?**
   - The frontend collects physical choices.
   - The engine owns pure, sourced models that turn choices into outputs. The same function drives the live meter and the simulation.
   - Effect tables and their sources live in content.
3. **Who makes the first-person art, under what licence?**
   - Claude draws it in code for M1–M2, aiming at graphic realism: accurate layouts, proportions and light, in the repository's licence.
   - Realism raises the stakes of decision D6 (realistic raster art with clear licence and provenance) after the feel test.
4. **Markets: which ones, how fetched, how often?**
   Unchanged: Manifold, Polymarket and Kalshi via a developer script into dated snapshots; Metaculus by hand; monthly; never at runtime. They now feed only the briefing and the debrief.
5. **How do the four parts split across milestones?**
   - **M1:** Pack it, the first two segments, Live it (four scenes) and Know it (the channels for one scenario).
   - **M2:** more segments and scenes, the briefing's crowd odds and the second scenario.
   - **M3:** campaign mode.
   - **Research** comes first in every milestone.

---

## 10. Task breakdown

**How to read this:**
- **Size:** S is under a day of focused agent work, M is two to four days, L is about a week, XL is more.
- **Depends** lists the tasks that must land first.
- **Done when** is the acceptance check.
- **Milestone:** tasks without a milestone tag are M1.

### A. Integration and process

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| A1 | Decide how GPT's slice joins the default branch (D1); set the PR flow. | Owner | S | — | One integration branch exists. |
| A2 | Archive the v0.2 game design. | Claude | S | — | Done. |
| A3 | CI on every PR: validate, contract check, engine tests, build, browser smoke test. | GPT | M | A1 | Every PR shows red or green. |
| A4 | Size and speed budgets in CI. | GPT | S | A3 | The build fails above budget. |
| A5 | Retire the probe branches. | Owner | S | — | — |

### W. World realism and sources (new; on the critical path)

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| W1 | Realism charter (§3). | Claude | S | — | Done in this revision. |
| W2 | Anchor incident timelines: for each candidate in §6, an hour-by-hour sequence of what failed, when, for whom, what people did and what was said. Plus real fraud scripts for the M2 call. | Gemini | L | — | Sourced timelines in `research/notes/`, entered as incidents in the ledger. |
| W3 | How a Chinese high-rise behaves in an outage:<br>• secondary water supply and roof tanks;<br>• lift rescue practice;<br>• stairwell emergency-lighting duration rules;<br>• base-station backup power;<br>• gas supply and ignition;<br>• property-management duties;<br>• community emergency organisation;<br>• SMS alert and emergency-broadcast systems;<br>• offline payments and cash. | Gemini | L | — | Sourced notes with ranges; every M1 placeholder replaced. |
| W4 | Base rates for household risks in Chinese cities (power interruption statistics, telecom fraud, extreme weather, water and payment outages), plus AI incident frequencies from the catalog. | Gemini | M | — | A sourced table that campaign weights can use. |
| W5 | How people behave in disasters: the panic myth, helping behaviour, rumour dynamics, the elderly staying put, price gouging and how it is regulated. | Gemini | M | — | Behaviour rules with sources for NPCs. |
| W6 | Style guide for documents: property notices, owners' group threads, SMS alerts, radio bulletins, community workers' speech (zh-CN), fictionalised. | Claude + Gemini | M | W3 | A guide with templates and examples. |
| W7 | Real dimensions, weights and specifications of the M1 items; the storage space of typical flats, in litres; what a typical household already has (the cold open's starting items); renminbi price bands, without brands. | Gemini | M | — | A sourced table; item volumes in litres by a stated rule. |
| W8 | Procedures and failure modes for the M1 moments: the solar panel, the radio, light sources in the dark (torch, candles, headlamp, phone) and catching water as booster pressure falls. Then water treatment, power budget and lifts (M2): steps, variables, typical numbers, safety flags. | Gemini | M | — | Notes good enough for D3's models. |
| W9 | Realism and sensitivity review of each scenario against the charter; spot checks by outside experts where possible (an emergency manager, an electrician, a nurse, a radio amateur). | Claude + Gemini, with optional experts | M per scenario | B6 | A checklist signed off; issues fixed. |
| W10 | Monthly refresh of base rates and the market snapshot; enter Metaculus by hand. | Gemini | S, recurring | O2 | One dated file per refresh. |

### B. Game and story design

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| B1 | Review and lock this plan, including D1–D11. | Owner + Claude | S | — | Owner sign-off. |
| B2 | **Feel prototype.**<br>• v1 (closet grid, solar sliders, a day as a log) was reviewed honestly in §1.<br>• v2: cold open, prepare and replay, night moments, task scenes, family strip.<br>• **v3** (a real search in the dark, tappable item cards, a shop that remembers the last run, a debrief of cause and effect) is [published](https://claude.ai/artifact/D4dWPpWyiijzEXNsPiwC7o). | Claude | M | B1 | Done; the owner plays v3 and notes changes. |
| B3 | UX flows and screen specs for M1, desktop and phone, every state: set up, prep, the day loop (morning plan, interruption, evening card), debrief. | Claude | M | B1 | Specs in `docs/ux/`. |
| B4 | Playtest script with two scales: "Was it fun?" and "Did anything feel unrealistic?" | Claude | S | B1 | `docs/playtest.md` |
| B5 | Story bible: setting, cast with lives, tone, channels, scenario arc, aftermath template. | Claude | M | W5, W6 | `docs/story/bible.md` |
| B6 | M1 script on the real clock: events and messages at their minute; each day's task list with durations and consequences; at most two interruptions a day; evening cards; the aftermath summary. | Claude | L | W2, W3, W5, B5 | Script in the content pack; passes W9. |
| B7 | Case-file and investigation-summary template that links each in-game cause to real incidents. | Claude + Gemini | S | W2 | — |

### C. Show it

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| C1 | Contract v0.3 (§8). Revision 4 removes grid placement and adds keep spots, starting items, task scenes and prompts. | Claude | S | B1 | `check:contract` passes. |
| C3 | Engine: keep spots (reachable in the dark or not), the home's starting items for the cold open; capacity stays the v0.2 litre check. | GPT | S | C1 | Tests: a light on the door hook is usable at T0; a light in the closet costs the "find a light" moment. |
| C4 | Shelf view: items drawn on real shelves and auto-arranged; tap to inspect or use; new purchases marked; a capacity bar; keyboard and screen-reader path. | Claude | M | C1, E2 | Every item is reachable without a pointer. |
| C5 | Prep summary on the closet door: what the purchases cover, in days per need. | Claude | S | C4 | Updates live while shopping. |
| C6 | The shop as a phone app: this month's spare money in renminbi, closet capacity, cash kept at home, where the light is kept, traps with "bestseller" badges, and "last time" notes from the player's previous run. | Claude | M | C4, W7 | — |
| C7 | Content: the M1 household's starting items, keep spots, M1 item specs and price bands, two realistic traps. | Claude + GPT | S | W7, C3 | The pack validates. |
| C8 | Ageing and rotation: expiry dates, battery self-discharge. **(M3)** | GPT + Claude | M | M2 | — |

### D. Use it

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| D1 | Moment shell: 10–30 seconds at the dramatic beat; the result stands; Guided-mode explanations. | Claude | M | C1 | D4, D5 and D8 are built on it. |
| D3 | Engine models, each sourced from W8, with failure modes:<br>• M1: light sources (quality, duration, fire risk), catching water (pressure over time × container capacity, split into drinking and utility water), solar output, radio reception;<br>• M2: water treatment, power budget, lift waiting time. | GPT | L | C1, W8 | Unit tests at the boundaries; preview equals simulation. |
| D4 | Solar panel as a morning task: the spot against shade by hour, the right port, tying it down on a high floor. | Claude | M | D1, D3, E3 | The result matches the engine. |
| D5 | Radio moment at the 21:00 bulletin: crank, antenna, window, a dial through real static to the station before the bulletin ends. | Claude | M | D1, D3, E3 | What you hear enters the knowledge model. |
| D8 | The "find a light" and "catch the water" moments at 19:40 and 19:52. | Claude | M | D1, D3, E3 | Both run in the M1 scenario and feed the engine. |
| D6 | Water, power budget, the call, rumour check, lift entrapment. **(M2)** | Claude + GPT | XL | D1–D3, W2, W8 | Each has a test and a safety review. |
| D7 | Drain seals, campaign maintenance chores. **(M3)** | Claude + GPT | L | D6 | — |

### E. Live it

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| E1 | Art direction for realistic Chinese interiors: layouts, materials, light at each hour, stairwell and lobby, the view of other towers. | Claude | S | B1 | One sheet, applied in E3. |
| E2 | Scene engine: layered SVG, hotspots, gentle parallax, light as state (the beam of your actual light), the view outside driven by engine state. | Claude | L | E1 | 60 fps on a mid-range phone; reduced motion respected. |
| E3 | M1 scenes: living room, storage closet, balcony, stairwell and lobby (with the notice board). Day, night and blackout for each. | Claude | L | E2 | Hotspots reach every M1 action. |
| E4 | Kitchen, bathroom, hallway, close-ups of phone and radio. **(M2)** | Claude | L | E3 | — |
| E5 | Decide on realistic raster art (D6). | Owner | S | B2 | Decision recorded. |

### K. Know it (new)

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| K1 | Engine knowledge model: facts, messages, channels, delays, accuracy, verification; truth and knowledge timelines in the result. | GPT | L | C1 | Tests show a fact is never known before it reaches a channel. |
| K2 | Channel UIs: lobby board, owners' group, SMS, radio bulletins, people at the door. | Claude | L | K1, W6 | Every M1 message renders in its own channel. |
| K3 | M1 documents and chat threads, written to the style guide. | Claude | M | B6, W6 | Passes W9. |
| K4 | Debrief view: what you knew next to what was true, hour by hour. | Claude + GPT | M | K1, F3 | — |

### F. Time, people, consequences

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| F1 | Engine day loop on a minute clock: `startRun`, `dayOptions`, `planDay`, `answer`, `finishRun`.<br>• Prompts for task scenes and interruptions.<br>• Task durations as distributions; routine needs driven by house rules; events at their minute; at most two interruptions a day.<br>• The cold open from the home's starting items.<br>• Replay from seed plus plans and answers; `simulate()` kept. | GPT | XL | C1 | The same plans and answers give the same result. The same seed with a different loadout replays the same night. |
| F2 | Crisis UI:<br>• the morning plan on the fridge whiteboard with a time bar;<br>• task scenes with people and one trade-off each;<br>• interruption cards;<br>• the evening as a family scene with house rules;<br>• the family strip with goal and stars;<br>• a checkpoint each morning. | Claude | L | F1, E3 | The M1 scenario plays end to end with three to five decisions per day. |
| F3 | Debrief: what you knew next to what was true; stars; a run-against-run comparison for replays; what made the difference and what went unused (cause and effect per purchase, from the engine's leave-one-out runs); what to change; case file; quests. | Claude + GPT | M | F1, K4 | — |
| F5 | Bodies and people: member state (non-clinical, thresholds from W3 and W5, reviewed); NPC availability, needs and relationships; behaviour rules. | GPT | L | W3, W5 | Tests for each threshold and behaviour rule. |
| F4 | The cash-only scenario on the hour clock. **(M2)** | GPT + Claude | L | F2 | — |
| F6 | Consequences that carry between crises in campaign mode. **(M3)** | GPT | M | F5 | — |

### O. Read the odds (meta layer)

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| O1 | Market snapshot v1. | Claude | S | — | Done (§14). |
| O2 | `tools/snapshot-markets.mjs`, plus schema and validator support. **(M2)** | GPT | M | O1 | `npm run markets` writes a dated file. |
| O3 | Briefing (base rates, crowd odds, Guess the crowd) and debrief contrast. **(M2)** | Claude | M | O1, W4 | — |
| O4 | `scoreForecast` for the in-story "how long do we plan for?" forecast, with calibration history. | GPT | S | F1 | Tests pass. |

### H. Onboarding, progression, sound

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| H1 | Onboarding is the cold open: the first run teaches by doing (the dark at 19:40, the falling tap, the knock), with guided hints on by default the first time. The first prep teaches the shop and the shelves. | Claude | M | C4, D8, F2 | A new player finishes both runs without opening help. |
| H2 | Diegetic sound design and haptics; settings for sound and motion. | Claude | M | E2 | Settings persist across reloads. |
| H3 | Ironman saves: one autosave per run, checkpoints each morning, replays after the run. | GPT | M | F1 | Survives a reload; no undo. |
| H4 | Progression: skills, relationships, knowledge (field notes, case files). **(M2)** | Claude + Gemini | M | H3 | — |
| H5 | Campaign mode with base rates and the world track. **(M3)** | All | XL | M2 | — |

### J. Quality

| ID | Task | Owner | Size | Depends | Done when |
|---|---|---|---|---|---|
| J1 | Engine tests for every new API; property tests for the clock, same-seed replay and the water catch. | GPT | M | C3, D3, F1, K1 | — |
| J2 | Browser tests: the shop and shelves, the four moments, a full M1 run played twice. | GPT + Claude | M | M1 UI | They run in CI. |
| J3 | Accessibility pass. | Claude | M | M1 UI | The checklist passes. |
| J4 | Performance pass. | Claude | S | M1 UI | Within the A4 budgets. |
| J5 | Playtest with five people, using both scales. | Owner + Claude | M | M1 | At least four of five want to replay, and no unresolved "unrealistic" flags. |
| J6 | Safety review: no step-by-step instructions for dangerous acts; medical text non-prescriptive; in-game documents can't pass for real ones. | Claude + Gemini | S per scenario | B6, K3 | Signed off. |

---

## 11. Milestones and order

| Milestone | Playable result | Exit check |
|---|---|---|
| **M1 "Summer blackout, for real"** | 盛夏停电 end to end on a real clock, three days of the light day loop (§4.3), played twice (cold open, then a prepared replay of the same night):<br>• four scenes: living room, closet, balcony, stairwell and lobby;<br>• the shelf view and the shop;<br>• moments: finding a light, catching water, tuning the radio, setting up the panel;<br>• task scenes with people (Grandma, the shop, the gate, Old Song) and routines on house rules;<br>• the family strip with goal and stars;<br>• the five channels;<br>• the household's own "how long do we plan for?" forecast, scored in the debrief;<br>• the knowledge-versus-truth debrief;<br>• zh-CN. | J5 and W9 pass; experts spot-check the solar, radio and water facts. |
| **M2 "Know it, use it"** | Kitchen, bathroom, hallway; five more segments (water treatment, power budget, the call, rumour check, lift); the cash-only scenario; the briefing with base rates and crowd odds; skills, relationships, field notes and case files. | Playtest and realism review. |
| **M3 "Years"** | Campaign mode: base-rate crises, maintenance and ageing, consequences that carry over. More scenarios: winter cold, river flood, an outbreak lockdown. English locale. | Returning players complete a campaign. |
| **M4 "Release"** | Accessibility and performance polish; outside realism review; release build. | Release checklist. |

**Order for M1.** Research now gates the scenario.

1. **Owner:** A1 and B1; play prototype v3 and note changes.
2. **Gemini starts at once,** in parallel: W2, W3, W5, W7 and W8 (`briefs/gemini-m1-research.md`).
3. **Claude, while research runs:**
   - done: C1 (contract) and B2 (feel prototype v3);
   - next: E1 (art sheet), B3, B5 and W6;
   - then E2, E3, C4–C6, D1, D4, D5, D8, K2, F2 and H1–H2 as the engine pieces land.
4. **GPT:** C3, D3, F1, K1 and F5 against the C1 types; then O4, H3, J1, A3 and A4 (`briefs/gpt-m1-engine.md`).
5. **Claude, once W2, W3 and W5 land:** B6, the minute-by-minute script; then K3 and the W9 and J6 reviews.
6. **Together:** J2–J4, then the owner's J5 playtest.

**Critical path:** B1 → W2 and W3 → B6 → K3 and F2 → W9 → J5. The engine's F1 runs in parallel and must land before F2.

---

## 12. Decisions for the owner

**All eleven were approved as recommended on 30 November 2026.**

| # | Decision | Approved |
|---|---|---|
| D1 | How GPT's slice joins the default branch | Create `main` from GPT's commit `ebfc169` plus this plan; every agent opens PRs into it. |
| D2 | Language order | zh-CN first, English second. |
| D3 | Tech stack | Keep React + Vite with the single-file offline build; feel prototypes first, as standalone pages. |
| D4 | Ownership of `frontend/` | Claude leads what the player sees and touches. GPT keeps the app shell, session, build and tests. |
| D5 | Money | Renminbi with sourced price bands and no brands, instead of abstract points. |
| D6 | Art realism | Code-drawn graphic realism for the feel prototype and M1. Decide on realistic raster art, licensed or commissioned with clear provenance, after B2. |
| D7 | M1 scope | One scenario, four scenes, two segments, five channels, as in §11. Everything else waits. |
| D8 | Severity policy | Serious but non-fatal outcomes for the player's household (hospitalisation, evacuation, losses). Deaths only as plain, offstage facts in news or aftermath reports. Never graphic. Content notes at the start. |
| D9 | Default difficulty | Realistic (ironman) by default; Guided mode available for classrooms and accessibility. |
| D10 | Real incidents | In the story, events are fictionalised. Case files name the real incidents they echo, with sources and respect for the people affected. |
| D11 | Run length | A checkpoint each in-game morning. Approved as 25–35 minutes; with the lighter day loop of revision 3, a run should take about 20–30 minutes. |

---

## 13. Risks

| Risk | Mitigation |
|---|---|
| Research becomes the bottleneck | Research starts on day one and runs in parallel. Provisional numbers are labelled in prototypes. The scenario is scripted only from sourced timelines. |
| Realism makes it grim or anxious | Real base rates, shown in the briefing, put crises in proportion. Preparation visibly works. Tone is humane, outcomes are never graphic, content notes are given, and Guided mode exists. |
| Realism versus fun disputes | The two-layer rule (§2): the mechanic bends, the reality doesn't. The owner arbitrates. |
| In-game notices passed off as real ones | Fictional city, agencies and names; no real seals or logos; a subtle "游戏内容" mark on documents and in share images. |
| Unsafe imitation | The J6 safety review. Dangerous practices appear only as consequences with the correct lesson. Medical text is non-prescriptive. |
| Sensitivity around real tragedies | Fictionalised in the story; named with care and sources in case files; reviewed (W9). |
| Engine scope grows (the hour clock, knowledge, people) | Additive APIs; `simulate()` kept; strong tests; M1 limited to one scenario. |
| Days feel like busywork | Up to three tasks a day; at most two interruptions; routines on house rules; segments only on first use. Playtests count decisions per day and ask whether any felt pointless. |
| Drag and drop on phones and for keyboard users | Tap-to-place, a keyboard path, "Tidy up". |
| Art realism without an artist | An art sheet, a small palette, shared components; the raster-art decision after B2. |
| Four agents drifting apart | One integration branch, contract first, CI on every PR, reviews. |

---

## 14. Prediction-market snapshot, 2026-11-30

**Where these numbers are used:** in the briefing and the debrief only (§4.2, "Read the odds"). Never in the story world, never as dice, never as a forecast for a player's city.

**Source:** collected through the public read-only APIs at 11:37 UTC. All values, links, ids for refresh, and domain mapping are in [`content/reference/market-snapshot-2026-11-30.json`](../content/reference/market-snapshot-2026-11-30.json).

**How the prices were read:**
- Kalshi: the bid/ask midpoint.
- Polymarket: the listed Yes price.
- Manifold: the market probability, in play money.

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
| A major US blackout caused by a cyberattack, by 2027 | Manifold | 7.0% | 49 traders |

**Health**

| Question | Platform | Probability | Liquidity |
|---|---|---|---|
| New pandemic in 2026 | Polymarket / Kalshi | 1.5% / 1.5% | $1.33M / $1.07M |
| New pandemic before 2028 | Polymarket / Kalshi | 9.0% / 19.5% | $44K / $15K |
| WHO declares an H5N1 pandemic before 2030 | Manifold | 15.0% | 73 traders |

**Fraud**

| Question | Platform | Probability | Liquidity |
|---|---|---|---|
| Instant deepfakes of anyone, by the end of 2027 | Manifold | 78.1% | 509 traders |

**Money and jobs**

| Question | Platform | Probability | Liquidity |
|---|---|---|---|
| US recession in 2027 | Kalshi / Polymarket | 25.5% / 35.0% | $1.16M / $43K |
| AI pushes US unemployment above 10% before 2030 | Manifold | 26.6% | 178 traders |
| A visible AI-driven break in US economic trend lines, by 2028 | Manifold | 30.2% | 673 traders |
| More white-collar layoffs in 2026 than in 2025 | Kalshi | 27.5% | $64K |

**Institutions responding**

| Question | Platform | Probability | Liquidity |
|---|---|---|---|
| US enacts an AI safety bill before 2027 | Polymarket | 7.0% | $213K |
| AI biosecurity safeguards become US law before 2027 | Kalshi | 34.5% | $4.9K (thin) |
| US creates a national AI regulator before 2028 | Kalshi | 41.5% | $619 (very thin) |

**What these numbers already teach**, in the briefing:
- **The annual base rate.** A new pandemic in any given year is priced at about 1–2%.
- **Definitions drive the number.** "AGI before 2028" ranges from 32% to 54% depending on whose definition resolves it.
- **Thin markets disagree.** "New pandemic before 2028" is 9% on Polymarket but 19.5% on Kalshi. "US recession in 2027" is 25.5% on the deeper Kalshi market but 35% on Polymarket.

**Gaps:**
- **No China-specific markets.** No liquid markets were found on household-level risks in Chinese cities. W4's base rates fill that gap.
- **Metaculus is blocked.** It refuses automated access (HTTP 403). Four Metaculus forecasts seen in search results wait in the snapshot's `manualQueue` for a hand check.

---

## Appendix: hand-off notes

**For GPT (Codex)**

1. Read §2, §3, §8 and §10.
2. Your M1 tasks:
   - **Engine:** C3, D3, F1, K1, F5 and O4.
   - **Infrastructure and tests:** H3, J1, A3 and A4, plus J2 together with Claude.
3. Rules:
   - Keep `simulate()` and the existing 13 tests green.
   - Every contract change is additive and starts from Claude's C1 types.
   - Every model and threshold takes its numbers from content with source IDs, never from constants in code.
   - Branch from the integration branch chosen in D1 and open a PR.

**For Gemini**

1. Read §3 (the realism charter) first. Your research now sits on the critical path.
2. Your M1 tasks are W2, W3, W5, W7 and W8, all in parallel, starting at once. Then W4, W6 (with Claude) and the monthly W10.
3. Deliver sourced timelines, ranges and procedures as Markdown in `research/notes/` (the validator reads only JSON). Enter incidents and sources in the ledger.
4. Flag every safety-critical claim (fuel, electricity, water treatment, health) for review.
5. Write zh-CN first.
