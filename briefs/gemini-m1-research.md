# Brief for Gemini: M1 realism research ("Summer blackout, for real")

Paste this brief into Gemini together with the files under "Attach these". It is self-contained.

---

## The project in one paragraph

*Personal Realistic Shelter* is an educational game about getting a household through AI-era crises: blackouts, payment outages, cloned-voice scams, outbreaks.

The owner's rule is **game-like mechanics, hardcore reality**:
- How you play is a game: items you can see and use, short hands-on moments (find a light in the dark, catch water as the pressure falls, tune a radio, set up a solar panel), a light daily plan. The first run starts with what a typical family already has; then the player prepares and replays the same night.
- What you play must be true to life: every event, procedure, number and timeline in the story comes from a real source.

Your research is on the critical path. The first scenario can't be written until your timelines and numbers exist.

**The first scenario (M1):**
- **Where:** 栖河里 (a fictional compound of 2010s high-rise towers in a Chinese city), Tower 3, 14th floor.
- **When:** a Thursday evening in July, 33 °C, 19:40.
- **What:** a district-wide blackout of about three days.
- **Who:**
  - The Lin family: two working adults and a six-year-old.
  - Grandma, who lives alone on the 6th floor and uses insulin.
  - Neighbours: property staff, a community grid worker, a retired electrician on 17F, a nurse on 9F, a delivery rider, the corner-shop owner.

Every name and place in the game is fictional. Your research describes the real world.

## Attach these

- `docs/PLAN-v0.3-game-first.md`, especially:
  - §3 (realism charter);
  - §5 (the scenario sketch, whose numbers are placeholders you will replace);
  - §6 (the event model);
  - §7 (interaction specifications).
- `research/sources/seed-sources.json` (the source format).
- `briefs/gemini-research-brief.md` (your standing brief; its rules on honesty and sources apply here too).

## Ground rules

1. **Never invent a source, number, quote or URL.** If you can't find something, say so and give your best range marked `unsourced`.
2. **Give ranges with conditions**, not single numbers: "2–4 h for typical sites; longer at core sites".
3. **Prefer Chinese sources** for anything about Chinese buildings, systems, rules and behaviour:
   - national and local standards (GB, GB/T, JGJ, CJJ), government notices, operators' and utilities' statements;
   - reputable Chinese media;
   - peer-reviewed studies.

   Use international sources where they are better (physics, engineering, disaster sociology).
4. **Mark safety-critical claims with ⚠** (fuel, gas, electricity, water treatment, health, heat). Every one gets a human review before the game uses it.
5. **Health content stays non-prescriptive.** Danger signs, keeping safe, getting help, and following product instructions. No dosing.
6. **Fraud research describes patterns and counter-measures**, never a working playbook.

## How to deliver

- **Notes:** one Markdown file per task in `research/notes/`, for example `research/notes/W3-highrise-outage.md`. Each has:
  - a **Numbers** table with columns `quantity | value or range | unit | conditions | source id | confidence (high/medium/low)`;
  - **Notes**: short prose for what tables can't hold;
  - **Open questions**: what you couldn't settle.
- **Sources:** add every source to the ledger in the format of `research/sources/seed-sources.json`: `id`, `title`, `publisher`, `date_published`, `url`, `type`, `reliability`, `link_status`, `accessed`, `key_points`. Use honest `link_status` values (`verified` only if you opened the page).
- **Language:** notes may be in Chinese or English. Quote key Chinese passages in the original, with the number they support.
- **Validation:** run `npm run validate` after editing JSON. Markdown notes are not validated.

---

## W2: anchor incident timelines

For each incident below, write an hour-by-hour sequence for the first 72 hours, or until things recovered. Cover:
- what failed, when and for whom (power, water pressure, telecoms, payments, lifts, transport, shops, healthcare);
- what officials announced, when, and through which channel;
- what households experienced and did;
- notable harms, with numbers;
- what applies to a high-rise flat in a Chinese city.

| # | Incident | Why we need it |
|---|---|---|
| 1 | 2025-04-28 Iberian Peninsula blackout | A sudden regional outage: lifts, transport, cash, radios |
| 2 | 2008 southern China ice storm (e.g. Chenzhou) | A Chinese city without power and water for many days |
| 3 | 2021-07-20 Zhengzhou flood | Power, water and telecoms lost together; how information moved (shared documents, group chats) |
| 4 | 2021 Texas winter storm | Cold indoors, boil-water notices, carbon monoxide poisoning |
| 5 | 2022 Sichuan heat-wave power rationing | Rationed power in extreme heat |
| 6 | 2003 Amoy Gardens SARS outbreak (Hong Kong) | Spread between flats through dry floor drains (for a later scenario) |
| 7 | 2022 Shanghai lockdown | Household food supply and group buying (later scenario) |
| 8 | 2024-07-19 CrowdStrike outage | Payments, airlines and hospitals stopped by one bad update (later scenario) |
| 9 | 2024 Hong Kong deepfake video-conference fraud | Synthetic people in a corporate call (later scenario) |
| 10 | 2023 Baotou AI face-swap fraud | AI impersonation used to steal money in China (later scenario) |

**M1 priority:** incidents 1–5 first.

**For the M2 scam-call scenario,** also cover:
- the common cloned-voice and impersonation scripts used in China, as police and anti-fraud bodies describe them;
- the counter-measures authorities recommend, including the official anti-fraud hotlines and apps (confirm their names and numbers);
- how often such calls reach households.

---

## W3: how a Chinese high-rise behaves in an outage

Answer each question with ranges, conditions and sources. Where rules differ by city or building height, say how.

1. **Secondary water supply (二次供水):**
   - Which floors depend on booster pumps?
   - Typical roof and intermediate tank sizes, and how long they keep upper floors supplied once pumps stop.
   - Whether pumps must have backup power (standards).
   - Pressure on low floors during a blackout.
   - How the flow at an upper-floor tap fades as the tank drains: minutes from full flow to a trickle, and typical flow rates of a bathtub tap and a kitchen tap (litres per minute).
2. **Lifts:**
   - How common entrapment is in blackouts.
   - Rescue rules and typical response times (who rescues, and any time limits in regulations).
   - How long the cab's emergency light and intercom batteries last.
3. **Stairwell emergency lighting:**
   - Required duration by building height (for example GB 51309; confirm which standard applies).
   - What residents face once it runs out.
4. **Mobile networks:**
   - Backup battery duration at typical base stations versus core sites.
   - How service degrades in a regional outage, with Chinese examples.
   - How a phone's battery drains when signal is poor.
5. **Gas:**
   - Does piped natural gas keep flowing in a power cut?
   - Ignition and flame-failure devices on common hobs: do they work without mains power?
   - Range hoods off: ventilation and carbon monoxide risk. ⚠
6. **Food safety without power:** fridge and freezer safe windows (Chinese guidance first, then USDA/FSIS), and what to do with uncertain food.
7. **Property management (物业):**
   - Emergency duties.
   - What generators usually power (fire pumps, emergency lights; lifts or not).
   - Typical night staffing.
8. **Community organisation:**
   - Roles of the residents' committee (居委会) and grid workers (网格员) in emergencies.
   - Checking on elderly residents.
   - How water distribution is usually organised.
9. **Alerts and broadcasts:**
   - China's emergency alert SMS (预警信息发布) and any cell broadcast use.
   - National and local emergency broadcasting (应急广播) on FM and MW: cadence and content.
10. **Payments and cash:**
    - What happens to mobile payments and ATMs without power or network.
    - Shop behaviour.
    - Rules against price gouging in emergencies (价格法, 哄抬价格) and how they are enforced.
11. **Heat indoors:**
    - Measured indoor temperatures in high-rise flats without air conditioning during heat waves.
    - Official heat-illness warning signs for older people (non-prescriptive). ⚠
12. **Insulin storage:**
    - The general rule for unopened versus in-use insulin at room temperature, stated as "follow the product's instructions".
    - Cooling options without power. ⚠

---

## W5: how people behave in disasters

Produce **behaviour rules with sources** that the game's characters can follow:
- the panic myth versus what actually happens;
- helping behaviour and emergent volunteer groups;
- how rumours spread in group chats during Chinese disasters, and what slows them;
- trust in official channels;
- older people declining help or refusing to leave;
- opportunistic pricing and how communities and regulators respond;
- how property staff and volunteers behave under strain.

Write each rule as:

> "In situation X, most people do Y; some do Z" + source + confidence.

---

## W7: items and storage spaces

**Items.** For each M1 item below, give:
- typical dimensions in cm and weight in kg;
- capacity or specifications;
- shelf life or self-discharge;
- a price band in renminbi (min–max, the date you checked, and what kind of seller);
- safety notes.

No brand names in the notes the game will use.

The M1 items:
- bottled water: 1.5 L × 12 case, 550 ml × 24 case, 5 L jugs;
- a collapsible 10 L water container;
- self-heating rice (自热米饭), canned food, biscuits;
- a portable power station, 300–1,000 Wh class: dimensions, weight, input ports and limits (V, A, W), continuous and surge output;
- a folding solar panel, 100–200 W class: folded and unfolded dimensions, weight, open-circuit voltage, short-circuit current, connector types;
- a hand-crank radio (bands, crank-to-listening ratio);
- a headlamp, an LED lantern;
- 10,000–20,000 mAh power banks;
- a sanitation kit (bags, absorbent, wipes);
- electrolyte powder;
- a basic first-aid kit;
- KN95 masks;
- an insulated cool bag with ice packs.

**Counterfeit high-capacity power banks:** what makes them dangerous, and the certification marks that matter (for example 3C). ⚠

**Storage spaces** in typical 2010s Chinese high-rise flats: interior sizes of
- a kitchen base cabinet;
- wardrobe shelves;
- under-bed storage;
- a two-door fridge (litres, shelf layout);
- a balcony (depth and width);
- a 30–40 L go-bag.

The game uses litres only, so a closet's usable volume matters more than its exact shape.

**What a typical household already has.** The first run starts with it. In an urban Chinese flat, what emergency-relevant things do most families already keep? For example:
- a torch, and how often its batteries are flat;
- candles and a lighter;
- bottled water and instant food, and how much;
- power banks, and their usual charge;
- cash at home;
- a bathtub, and whether its plug is at hand.

Use survey data where it exists (for example emergency-preparedness surveys by the Red Cross, insurers or universities); otherwise give a range marked `unsourced`.

---

## W8: procedures and failure modes for the M1 moments

**Light in the dark.** For a phone torch, a cheap torch, a headlamp, an LED lantern and candles:
- typical brightness and run time;
- how often stored torches don't work (flat or leaking batteries);
- candle fire risk: how often household fires in blackouts start from candles, and the usual mistakes (near curtains, left burning while sleeping); ⚠
- how fast a phone torch drains the battery.

**Solar panel.** For latitudes 18–53°N, with a worked example around 30°N in July, cover:
- **The sun:** its path and hourly irradiance (clear and cloudy), and the best tilt and direction.
- **Real-world output:** what folding panels actually deliver as a share of their rating, and the temperature derating.
- **Shading:** what partial shade does (bypass diodes).
- **Wiring:** connector types and adapters, matching a panel to a power station's input limits, and series versus parallel.
- **Balcony safety:** wind, falling objects, and any building or local rules. ⚠

**Hand-crank radio:**
- **Bands:** the Chinese band plan (FM 87–108 MHz; MW 531–1602 kHz at 9 kHz steps; shortwave).
- **Antennas:** extend the telescopic antenna for FM and SW; for MW, turn the radio itself (ferrite bar).
- **Reception:**
  - indoors in concrete high-rises;
  - MW at night;
  - interference from inverters, LED drivers and power banks.
- **Charging:** typical cranking-to-listening ratios.
- **What to tune to:** which stations carry emergency information, and when.

For both, list the **typical mistakes** real users make.

---

## Later (not M1)

- **W4:** base rates for household risks in Chinese cities (power interruption statistics, telecom fraud, extreme weather, water and payment outages).
- **W6 (with Claude):** a style guide for property notices, owners'-group threads, SMS alerts and radio bulletins.
- **W10:** monthly refresh of the market snapshot in `content/reference/`, with Metaculus entered by hand.
