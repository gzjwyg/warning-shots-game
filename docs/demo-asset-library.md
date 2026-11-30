# *Personal Realistic Shelter* — Game Demo Asset Taxonomy Library

> [!NOTE]
> **Demo Asset Library Design Principles**: Building on the core research draft, this library strips away granular real-world retail prices, exact product models, and verbose narrative scripts. Instead, it organizes all content into a four-tier modular hierarchy—**Category → Subcategory → Representative Entries → Mechanic Tags**—ready for card design, numerical balancing tables, and procedural event assembly in a playable game demo.

```mermaid
flowchart LR
    subgraph S1["1. Starting Baseline Pool"]
        H["Housing Carrier<br/>(Layout / Floor / Utilities)"]
        P["Character & Household Profile<br/>(Structure / Vulnerability Needs)"]
    end

    subgraph S2["2. Player Build Pool"]
        I["Positive Protective Modules<br/>(6 Categories × 21 Subcategories)"]
        T["Negative-Value Trap Items<br/>(5 Pitfall Archetypes)"]
    end

    subgraph S3["3. Dynamic Threat Engine"]
        W["Tiered Warning Signals<br/>(Tech / Precursors / Noise)"]
        E["Crisis Event Prototypes<br/>(6 Domains × 23 Subcategories)"]
        C["Secondary Cascade Failures<br/>(12 Apartment Failure Points)"]
    end

    subgraph S4["4. Resolution & Feedback"]
        R["Multi-Dimensional Outcome<br/>(Health / Assets / Dignity / Trust / No-Regrets)"]
    end

    S1 -->|"Sets slot caps & pain points"| S2
    W -->|"Grants lead time or misleads"| S2
    S2 -->|"Checks defense coverage"| E
    E -->|"Triggers environmental backfire"| C
    C -->|"Modifies final losses/gains"| S4
```

---

## 1. Core Abstract Scales & Resource Dimensions

To support rapid numerical balancing during the demo phase, all financial costs, spatial footprints, and soft states are abstracted into standardized tier tags:

### 1.1 Financial Cost Breakdown (Nature × Tier)
| Dimension | Enumerated Tiers | Game Mechanic Meaning |
| :--- | :--- | :--- |
| **Cost Nature** | `Consumable Purchase (CapEx)` / `Liquidity Reserve (Reserve)` / `Recurring Upkeep (OpEx)` | Purchases deduct funds directly; reserves lock capital in a pool that can be released post-crisis; upkeep auto-deducts maintenance costs each turn |
| **Cost Tier** | `T0 Free` / `T1 Micro` / `T2 Standard` / `T3 Major` / `T4 Heavy Asset` | Replaces real-world pricing to control early-game shop pacing and build progression speed |

### 1.2 Spatial Slot Breakdown (Beyond Standard Storage Boxes)
| Slot Type | Abstract Definition & Apartment Location | Typical Contents |
| :--- | :--- | :--- |
| **Intangible Slot (`Zero`)** | Takes up zero physical space (0 Slots) | Family protocols, account hardening, financial structures, first-aid skills, neighbor ties |
| **Pocket / Drawer Micro-Slot (`Micro`)** | Entryway, nightstand, grab-and-go document pouch (0.05–0.2 Slots) | Hardware security keys, emergency cash, spare glasses, rescue whistle, prescription pillbox |
| **Standard Storage Slot (`Box`)** | Closet shelf, under-bed bin, kitchen base cabinet (0.5–2 Slots) | Water bladders & filters, rotating dry food, medical kit, folding tools, hygiene supplies |
| **Dedicated Functional Space (`Fixed`)** | Occupies living room floor, south-facing sunlight spot, or plumbing fixture (special cap) | Air purifier, large portable power station, folding solar panel, backdraft valve retrofit |
| **Red-Line Hazard Slot (`Hazard`)** | Violates apartment fire codes or structural limits | Fuel generator, bulk fuel canisters, large LPG tanks (per-turn risk of accident or confiscation) |

### 1.3 Hidden State Bars (Soft Constraints & Trade-Off Axes)
* **Maintenance Attention (`Attention`)**: `Zero-Upkeep` / `Quarterly Check` / `Active Rotation` / `Constant Monitoring`. Exceeding the player's attention cap causes items to enter a **"Dust-Gathering / Expired & Ineffective"** state.
* **Family Trust (`Trust`)**: `QoL Boost` / `Seamless Fit` / `Mild Clutter` / `Anxiety Friction`. Low trust causes family members to ignore safety protocols (e.g., failing anti-scam codewords or going outside against advice).
* **Mental Resilience (`Morale`)**: Governs whether the player triggers negative behaviors—such as panic buying, falling for rumors, or emotional breakdown—during prolonged blackouts, lockdowns, or unemployment turns.

---

## 2. Starting Scenario Library: Housing Carrier × Household Profile

The starting combination determines the player's **initial storage slot cap, cash-flow profile, and unique vulnerability tags (pain points)**.

### 2.1 Housing Carrier Taxonomy
| Housing Category | Subcategory | Space & Utility Characteristics | Built-In Environment Tags (Buff / Debuff) |
| :--- | :--- | :--- | :--- |
| **Micro-Living** | Shared-Apt Sublet Room / Old Studio | Minimal storage slots, no private balcony, shared kitchen/bath | `Unpredictable Roommates`, `High Cross-Vent Contamination Risk`, `Low Rent Pressure` |
| **Urban Standard** | High-Rise Tower 1BR / Compact 2BR | Moderate storage slots, all-electric kitchen or single-side exposure | `Booster-Pump Water Dependency`, `Elevator Dependency`, `High-Density Neighbors` |
| **Family Upgrade** | Slab-Block 3BR / South-Balcony Apt | Generous storage slots, supports an isolated sickroom | `Sunlight Charging Spot`, `Multi-Person Burn Rate`, `High Fixed HOA/Utility Costs` |

* **Supplemental Building Trait Pool (Randomizable Modifiers)**:
  * **Floor Level**: `Low-Rise (Easy evacuation / dampness & pest pressure)` vs. `Super High-Rise (Trapped island during blackout / fragile water pressure)`
  * **Building Systems**: `Aging Plumbing (Flue & drain odor/aerosol backflow)` vs. `Full Smart-Home (High lockout risk when offline/unpowered)`
  * **Neighborhood Access**: `Adjacent to Supermarkets & Hospitals (Fast restock / heavy run-on-supply zone)` vs. `Outer Commuter Suburb (Last-mile logistics cut off easily)`

### 2.2 Character & Household Structure Breakdown
* **Household Archetypes**:
  * `Solo Young Adult` (Zero decision friction, but no one to assist during sudden illness or injury)
  * `Dual-Income Couple` (Dual income buffers financial shock; must balance partner comfort and trust)
  * `Nuclear Family with Kids` (High consumption multiplier; mandatory child-specific supply thresholds)
  * `Multi-Generational / Long-Distance Elder Care` (Lower scam resistance and higher chronic illness odds; heavily tests anti-fraud and medical redundancy)
* **Vulnerability Modifier Tags (Pain-Point Slice Pool)**:
  * **Physiological & Medical**: `Chronic Med Dependency`, `Cold-Chain Med Dependency (e.g., Insulin)`, `Powered Medical Device Dependency (e.g., CPAP/Oxygen)`, `High Myopia Dependency`, `Latent Acute Issue (e.g., Impacted Wisdom Tooth / Gastritis)`
  * **Caregiving & Companions**: `Infant Essentials (Specific Formula / Diapers / Pediatric Meds)`, `Pet Companion (Litter & Pet Food / Quarantine Care / Stress)`
  * **Career & Financial**: `High-Leverage Mortgage Holder`, `Single-Platform Freelancer (Vulnerable to Account Bans / Outages)`, `Short-Term Lease Vulnerability`

---

## 3. Protective Items & Modules Full Taxonomy (6 Categories × 21 Subcategories)

Moving beyond the stereotype that "prepping = buying canned food," modules are divided into 6 functional build paths:

### 3.1 [Physical Survival] Life Support & Micro-Environment Self-Sufficiency
| Subcategory | Representative Abstract Items / Modules | Slot Type | Core Mechanic Function |
| :--- | :--- | :--- | :--- |
| **1.1 Water Supply & Purification** | Short-term bottled water, collapsible water bladders, portable ultrafiltration purifier, chlorine dioxide purification tablets | `Box` | Solves the "bottled water filling every closet" trap; tiered coverage for water outages and contamination |
| **1.2 Tiered Food & Nutrition** | Rotating pantry staples, no-cook ready meals (self-heating / freeze-dried / canned), electrolyte powder & multivitamins | `Box` | Maintains baseline calories and hydration balance; rotating staples cost minor attention with zero spoilage loss |
| **1.3 Comfort & Morale Boosters** | Freeze-dried coffee/tea, dark chocolate & candy, shelf-stable condiments, offline handheld console / paper books | `Micro` / `Box` | Tiny footprint delivering high `Morale` recovery to counter prolonged lockdown and blackout stress |
| **1.4 Power & Thermal Micro-Gear** | High-capacity power bank set, LiFePO4 portable power station, balcony folding solar panel, headlamps/lanterns, Mylar emergency blankets & heat packs | `Micro` / `Fixed` | Tiered defense against brief flickers and multi-day power/heating outages; keeps comms and vital small devices alive |
| **1.5 Waterless Sanitation & Waste** | Portable toilet liner bags + superabsorbent odor-locking gel powder, rinse-free antiseptic wipes/sanitizer, heavy-duty odor-seal trash bags | `Box` | Solves the #1 high-rise apartment breakdown during water and sanitation outages: non-flushing toilets and indoor stench |

### 3.2 [Bio & Medical] Contagion Blocking & Health Redundancy
| Subcategory | Representative Abstract Items / Modules | Slot Type | Core Mechanic Function |
| :--- | :--- | :--- | :--- |
| **2.1 Personal Respiratory Protection** | Tiered surgical/N95 mask pack, industrial half-mask respirator + high-grade particulate filters, anti-fog goggles & nitrile gloves | `Box` | Graded personal protection for grocery runs, pickups, or crossing contaminated hallways and elevators |
| **2.2 Indoor Aerosol Isolation** | High-grade HEPA air purifier, kitchen/bath exhaust backdraft damper retrofit, dry-proof water-seal drain cores, door-gap sealing tape | `Fixed` / `Micro` | Blocks cross-unit aerosol transmission through shared exhaust flues, dry floor drains, and door gaps |
| **2.3 Medication & Diagnostics Pool** | Basic OTC kit (fever/diarrhea/allergy/wound care), chronic prescription buffer, pulse oximeter & digital thermometer | `Micro` / `Box` | Bridges clinic closures and pharmacy run-out windows; prevents minor ailments from escalating |
| **2.4 Proactive Health De-Risking** | Pre-emptive dental fixes (wisdom teeth/fillings), spare prescription glasses (old accurate pair), basic first-aid & hemorrhage control training | `Zero` / `Micro` | Eliminates fatal weak links where minor issues become debilitating when hospitals are inaccessible |

### 3.3 [Safety & Mobility] Building Escape & Physical Boundaries
| Subcategory | Representative Abstract Items / Modules | Slot Type | Core Mechanic Function |
| :--- | :--- | :--- | :--- |
| **3.1 Fire & Escape Micro-Tools** | Fire blanket / compact water-based extinguisher, smoke escape hood, window breaker, high-decibel whistle, cut-resistant gloves | `Micro` / `Box` | Counters secondary fires from neighbors' unsafe open flames during outages, plus elevator/stairwell entrapment |
| **3.2 Access Redundancy & Home Security** | Physical mechanical key backup for smart locks, emergency USB power cable for locks, portable door stopper / magnetic door alarm | `Micro` | Prevents cloud outages or dead lock batteries from locking you out; improves solo-living security during unrest |
| **3.3 Emergency Evacuation Kit (72h BOB)** | Pre-packed lightweight go-bag (relocation/stay-with-family kit), portable pet carrier / leash kit | `Box` | Unlocks rapid relocation options if the apartment becomes uninhabitable (fire, gas leak, extended utility failure) |

### 3.4 [Digital & Comms] Offline Resilience & Identity Defense
| Subcategory | Representative Abstract Items / Modules | Slot Type | Core Mechanic Function |
| :--- | :--- | :--- | :--- |
| **4.1 Hardened Auth & Anti-Hijack** | Password manager, app-based 2FA on core accounts, primary + backup hardware security keys, offline printed recovery codes | `Zero` / `Micro` | Immunizes against credential stuffing, hyper-targeted phishing, and automated account-takeover appeals |
| **4.2 Cold Backups & Vital Records** | Air-gapped encrypted cold-storage drive, waterproof binder of vital physical copies (IDs, deeds, insurance policies, medical records) | `Micro` | Restores core digital assets and legal credentials cleanly after cloud outages or ransomware encryption |
| **4.3 Redundant Comms & Broadcast** | Low-cost backup SIM on a second carrier, hand-crank/battery all-band emergency radio, short-range civilian walkie-talkies, laminated paper contact card | `Micro` | Counters single-carrier core outages, dead-phone contact loss, and total internet blackouts |
| **4.4 Attack Surface Reduction** | Pruning public social media footprint (OSINT reduction), burner/secondary number for minor sign-ups, home router firmware patching & guest network isolation | `Zero` | Lowers the odds of precision AI social-engineering targeting and compromised home IoT devices |

### 3.5 [Financial & Career] Liquidity Buffers & Antifragility
| Subcategory | Representative Abstract Items / Modules | Slot Type | Core Mechanic Function |
| :--- | :--- | :--- | :--- |
| **5.1 Multi-Rail Payment Redundancy** | Mixed-denomination physical emergency cash, accounts split across two major stable banks, pre-paid utility credit buffers | `Micro` / `Zero` | Handles mobile payment gateway crashes, single-bank risk-control freezes, and emptied ATMs |
| **5.2 Core Liquidity Runway** | Multi-month liquid emergency fund for fixed expenses, paying off high-interest consumer debt early, baseline medical/critical-illness insurance | `Zero` | Extends survival runway during layoffs or platform freezes; avoids fire-selling assets or credit default |
| **5.3 Income & Asset Decoupling** | Decoupling investment holdings from employer's industry, transferable side-skills across AI disruption cycles, backup payout channels | `Zero` | Prevents the double blow of "getting laid off by AI disruption while sector-linked investments crash simultaneously" |

### 3.6 [Cognitive & Social] Information Immunity & Social Capital
| Subcategory | Representative Abstract Items / Modules | Slot Type | Core Mechanic Function |
| :--- | :--- | :--- | :--- |
| **6.1 Family Anti-Fraud Protocols** | Offline family verification codeword, strict "hang-up callback + delayed transfer" rule for urgent money requests, elder account limits & guardian settings | `Zero` | Zero-cost immunity against real-time voice/video-cloned emergency scams and fake authority coercion |
| **6.2 Warning Feeds & Verification Habits** | High signal-to-noise specialist alert feeds (instead of outrage-driven social media), multi-source cross-verification habits | `Zero` | Unlocks early golden restock/rebalancing turns before crises peak; blocks rumor-driven panic runs |
| **6.3 Neighbor Ties & Barter Staples** | Building skill map (property staff, electricians, medics next door), individually wrapped micro-barter packs (masks, batteries, basic OTC meds) | `Zero` / `Micro` | Converts isolated apartment strangers into a local network for shared info, mutual aid, and micro-barter |

---

## 4. Negative-Value & Trap Item Taxonomy (Shop Decoy Pool)

> [!WARNING]
> **Core Gameplay Hook**: Mix "hardcore-looking" trap items into the shop and event choices. While tempting, in a dense urban apartment they **drain storage slots, trigger hazards, or lock up cash flow**, testing players against classic prepping misconceptions.

| Trap Category | Typical Negative Examples | Surface Appeal | Real Backfire Consequence (Debuff) |
| :--- | :--- | :--- | :--- |
| **1. Code-Violating Hazards** | Indoor gasoline generator, bulk fuel jugs, oversized LPG cylinders, illegal defensive weapons | Illusion of unlimited power and absolute security | Occupies `Hazard` slot; high CO poisoning / fire risk, or confiscation + fine during property inspections |
| **2. Space Black Holes** | Dozens of cases of plain bottled water, giant mechanic tool chests, bulky cases of puffed snacks | Cheap per unit; strong visual hoarding satisfaction | Instantly fills all `Box` slots, crowding out vital medical/purification modules and heavily penalizing `Trust` |
| **3. Counterfeit & Dust-Gatherers** | Uncertified novelty "gas masks," inflated-spec knockoff power banks, complex gear never tested out of the box | Low price and exaggerated marketing specs | Consumes space normally, then fails crisis checks outright (**"Seal Failed / Battery Dead / Unusable"**) |
| **4. Context-Mismatched Fantasies** | Heavy tactical vests, wilderness machetes, ferrocerium fire rods, full-body hazmat suits | Post-apocalyptic movie roleplay appeal | Zero utility in urban apartments; lighting indoor sparks trips smoke sprinklers and triggers emergency alarms |
| **5. Liquidity Self-Locks** | Putting all emergency savings into large indivisible gold bars, a single volatile crypto coin, or crates of unpalatable survival rations | Blind faith in total fiat collapse | Cannot buy groceries or pay rent during a 72h outage; inedible rations expire untouched as pure sunk cost |

---

## 5. Crisis Events & Warning Shots Full Taxonomy (6 Domains × 23 Subcategories)

Rather than scripting rigid one-off stories, crises are structured as standardized **Event Prototypes across 6 Threat Domains**, dynamically combined with duration tiers and cascade modifiers:

### 5.1 [Domain I] Infrastructure & Public Utility Outages
* **I-1 Power Grid Disruption**: Cyber-induced brief blackouts, peak-load rolling brownouts, multi-day regional power outages.
* **I-2 Municipal Water & Drainage Failure**: Booster-pump water loss in high-rises, source-contamination shutoffs, storm sewage backflow.
* **I-3 Telecom & Internet Fragmentation**: Single-carrier core network crash, cellular tower battery depletion, major cloud/DNS outages.
* **I-4 Last-Mile Logistics Paralysis**: On-demand delivery collapse, grocery fulfillment lockups, smart parcel locker server outages blocking pickup.
* **I-5 Extreme Weather × Grid Overload**: Heatwave blackouts causing indoor heatstroke risks; cold-snap heating failures causing frozen pipes and hypothermia.

### 5.2 [Domain II] Digital Ecosystem & Smart-Home Backfire
* **II-1 Automated Worms & Ransomware**: Home PCs, NAS units, and auto-syncing cloud drives encrypted simultaneously, forcing ransom or total data loss.
* **II-2 Community IoT & Smart-Home Lockout**: Cloud building access crashes, smart door locks bricking, underground garage barriers trapping cars, smart elevator faults.
* **II-3 Account Hijacking & Automated Abuse**: Core work/social accounts compromised via credential stuffing, or payment/gig accounts wrongly banned by mass automated false reports.
* **II-4 Public Service Terminal Freeze**: Hospital registration/billing systems locked, insurance settlement halted, municipal/property portals offline.

### 5.3 [Domain III] Bio-Safety & Public Health Crunch
* **III-1 Panic-Buying Window & Exposure Spike**: Early outbreak rumors empty online delivery capacity and pharmacy shelves within hours, forcing high-risk crowds into physical stores.
* **III-2 Building / Unit Static Lockdown**: High-risk case in the same tower turns elevators and hallways into danger zones; normal exits and doorstep deliveries pause.
* **III-3 Intra-Building Aerosol Transmission**: Silent cross-floor contagion via unvalved shared exhaust flues, dried-out floor drains, or shared ventilation shafts.
* **III-4 Medical Overrun & Chronic Med Cutoff**: Fever clinics and ERs overwhelmed, routine prescription refills blocked, non-outbreak acute issues (toothache/injury) left untreated.

### 5.4 [Domain IV] Cognitive Warfare, Precision Fraud & Social Panic
* **IV-1 Real-Time Cloned Relative Emergency Scam**: Realistic AI voice/video clone impersonating family or bosses, fabricating accidents, ER bills, or detentions under intense time pressure.
* **IV-2 High-Fidelity Institutional Phishing**: Spoofed grid repair notices, property refunds, bank unfreeze links, or tax/legal notices delivering malware or credential traps.
* **IV-3 Synthetic Rumors & Community Bank/Supply Runs**: Convincing fake videos claiming water contamination, bank failure, or food shortages—triggering real-world stampedes and irrational withdrawals.
* **IV-4 Job-Hunt & Remote Work Traps**: Fake AI-run corporate interviews harvesting identity data or deploying remote-access trojans; remote side-gig money-mule traps causing bank freezes.

### 5.5 [Domain V] Financial Turmoil & Employment Structure Shock
* **V-1 Payment & Clearing Gateway Freeze**: Mobile QR payments failing, single-bank maintenance/limits blocking transfers, nearby ATMs drained within hours.
* **V-2 Platform Redemption Limits & Cash-Flow Mismatch**: A single wealth platform or smaller bank pauses large withdrawals right on rent, mortgage, or medical due dates.
* **V-3 AI-Driven Layoffs & Income Compression**: Automated workflows trigger departmental downsizing, freelance rates plunge, and sector-correlated assets drop in tandem.
* **V-4 Cash-Flow Break & Contract Default**: Sudden income halt leads to late-payment penalties, forced lease-break deposit losses, or predatory high-interest debt traps.

### 5.6 [Domain VI] Micro-Social Friction & Domestic Disorder
* **VI-1 Lockdown Domestic Psychology & Trust Breakdown**: Prolonged cramped cohabitation sparks arguments; over-hoarding or doomscrolling anxiety causes partner conflict and insomnia.
* **VI-2 Hallway Sanitation Decay & Neighbor Disputes**: Halted trash collection creates hallway stench; neighbors clash over shared hallway charging, noise, or fire-hazard clutter.
* **VI-3 Crisis Group-Buy Chaos & Opportunistic Probing**: Price-gouged or substandard emergency group-buys, fake bulk-order scams, or strangers knocking under fake utility-inspection pretexts.

---

## 6. Modular Event Assembly Kits (For Procedural Level Generation)

By pairing the **Event Prototypes** above with the three accessory pools below, the demo can procedurally generate high-variety turns without writing hundreds of bespoke scripts:

### 6.1 Tiered Warning Signal Pool (Pre-Crisis Turns)
| Signal Type | Manifestation | Player Interaction Mechanic |
| :--- | :--- | :--- |
| **Long-Range Tech Trends** | Frontier red-team threshold crossings, zero-day CVE surges, near-zero cloning costs, white-collar hiring freezes | Signals rising threat weights for specific domains in upcoming quarters, guiding medium-term build pivots |
| **Near-Term Precursors** | Specialist public-health/cyber bulletins, probing outages in neighboring regions, industry-leader layoff rumors | Players with `Warning Feed Modules` unlock a **Golden Low-Price Restock / Rebalance Turn** ahead of the crowd |
| **High-Noise Group Rumors** | Viral community-chat screenshots and sensational short videos (mix of true leaks and fakes) | Tests `Verification Habits` and `Morale`; failing triggers overpriced panic purchases or ignoring a real warning |

### 6.2 Apartment Secondary Cascade Tags (`Cascade Tags`)
When an event extends beyond short duration, apartment physics automatically attach secondary failures to test whether the player's defense chain is closed-loop:
* `Booster Water Loss` → `Toilet Flush Failure` → `Indoor Odor Morale Drain`
* `Extended Blackout` → `Fridge Cold-Chain Spoilage` / `Elevator Island Trap` / `Smart-Lock & Garage Lockout` / `Cell Tower Dropout`
* `Gateway Crash` → `QR Payment Failure` → `ATM Cash Run`
* `Static Lockdown` → `Flue/Drain Cross-Contamination` / `Chronic Med Countdown` / `Domestic Friction`

### 6.3 Cross-Domain Compound Event Formulas (High-Difficulty Checks)
* **Infrastructure × Cognitive Fraud**: e.g., `Early Telecom Recovery` paired with `Spoofed Grid/Bank Emergency Phishing`.
* **Bio-Safety × Financial Mismatch**: e.g., `Lockdown High-Price Group Buy` paired with `Single Wealth-Account Redemption Freeze`.
* **Fake Rumor × Real Overload**: e.g., `Synthetic Crisis Video (Harmless in itself)` triggering `Real Supermarket Empty Shelves & Logistics Gridlock`.

---

## 7. Demo Build Archetypes & Outcome Evaluation Dimensions

### 7.1 Typical Player Build Archetypes (For Preset Decks or End-Game Titles)
* **Pareto-Balanced Build**: Maxes out `Zero`-slot protocols and financial buffers first, paired with folding water filtration, rotating staples, and core air filtration—minimal clutter and high daily comfort.
* **Digital-Financial Fortress**: Loaded with hardware keys, cold backups, dual banks, and anti-scam codewords; shrugs off cyber and economic shocks, but fragile during multi-day utility blackouts.
* **Hardcore Engineering Prepper**: Heavy spend on power stations, solar panels, industrial respirators, and plumbing retrofits; huge physical resilience, but vulnerable to budget/space squeeze and attention overload.
* **Neighborhood Mutual-Aid Connector**: Leverages small-pack barter staples and building skill ties to trade out of localized shortages with low capital.
* **Anxious Bankrupt Hoarder (Cautionary Title)**: Stuffed with cheap canned food, water cases, and code-violating gear; cash-starved and alienated from family before a crisis even arrives.

### 7.2 Multi-Dimensional Outcome Metrics
> [!TIP]
> **Core Educational Takeaway**: Scoring evaluates not only "did you survive the crisis?" but also **"Peacetime Everyday Reuse ROI."** If the RNG rolls a calm year, high-reuse modules (air purifier, rotating groceries, emergency fund, power banks, dental care) still convert into Quality-of-Life bonuses—directly teaching the **"No-Regrets Preparedness"** philosophy.

1. **Life & Health Integrity**: Whether the household avoided infection, untreated injury, dehydration, or chronic medication gaps.
2. **Net Asset Preservation**: Whether savings survived scams, ransomware, default penalties, or panic-selling losses.
3. **Living Dignity & Morale**: Whether you maintained sanitary toilet use during water outages, plus warm food, lighting, and comfort during blackouts.
4. **Family Cohesion**: Whether the household emerged with stronger trust, or fractured under anxiety and clutter.
5. **No-Regrets Rating**: Overall reuse value of purchased modules across everyday typhoons, flu seasons, minor outages, and routine anti-scam defense.
