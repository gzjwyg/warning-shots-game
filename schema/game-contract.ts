/**
 * game-contract.ts — v0.3 DRAFT (v0.2 plus additive v0.3 types; see the end of this file)
 *
 * v0.3 follows docs/PLAN-v0.3-game-first.md:
 *   - game-like mechanics: items shown on shelves (display, not a puzzle), hands-on moments, a light day loop with task scenes;
 *   - hardcore reality: real timelines, real procedures, a knowledge model.
 * Every v0.2 type and Engine method is unchanged. New fields on existing types are optional. New
 * engine methods live in EngineV03, so the v0.2 engine and content keep compiling while v0.3 lands.
 *
 * The game: players describe their budget, home, storage space and household; plan emergency
 * supplies and household strategies; then run a chosen or random disaster scenario and see, day by
 * day, whether the plan would get them through. Tidbits about AI and rational thinking appear
 * along the way.
 *
 * Binding contract between:
 *   - content packs   (/content, built by Claude from /research; plain data)
 *   - the engine      (/engine, GPT: pure, deterministic TypeScript; no DOM, network or storage)
 *   - the frontend    (/frontend, Claude: calls the engine and renders its results)
 *
 * The engine returns codes and numbers, never player-facing prose. Text lives in content packs and
 * the frontend, so the game can be translated.
 *
 * Change protocol: a contract change is its own small PR that edits this file, bumps
 * CONTRACT_VERSION and adds a line to the changelog in docs/FRAMEWORK.md (section 11).
 */

export const CONTRACT_VERSION = '0.3.0';

/* ------------------------------------------------------------------ */
/* Vocabularies (mirror schema/research.schema.json)                   */
/* ------------------------------------------------------------------ */

/** Warning-shot families from the research catalog. */
export type FamilyId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
/** AI Event Severity Ladder, L0–L7. */
export type Severity = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
/** Research worlds; used only to weight random scenario rolls. */
export type WorldId = 'plateau' | 'steady' | 'fast';

export type AgeGroup = 'infant' | 'child' | 'teen' | 'adult' | 'older_adult';

/** What a household needs each day. The simulation tracks every one. */
export type NeedId =
  | 'water' | 'food' | 'power' | 'air' | 'medical'
  | 'thermal' | 'sanitation' | 'information' | 'cash';

/** Public systems a scenario can disrupt. */
export type SystemId =
  | 'power' | 'water_supply' | 'water_safety' | 'stores' | 'card_payments' | 'telecom'
  | 'healthcare' | 'fuel' | 'air_quality' | 'information_quality' | 'public_order';

/** water_safety: normal | boil | chemical. air_quality: normal | smoke | pathogen | chemical. Others: normal | degraded | down. */
export type SystemState = 'normal' | 'degraded' | 'down' | 'boil' | 'chemical' | 'smoke' | 'pathogen';

export type ItemCategory =
  | 'water_storage' | 'water_treatment' | 'food' | 'cooking' | 'power' | 'light' | 'thermal'
  | 'air' | 'medical' | 'sanitation' | 'comms' | 'cash_docs' | 'tools_safety' | 'comfort';

export interface Weather {
  temperature: 'mild' | 'heat' | 'cold';
  sun: 'sunny' | 'mixed' | 'overcast';
}

/* ------------------------------------------------------------------ */
/* Player profile: the "personal, customized" inputs                  */
/* ------------------------------------------------------------------ */

export interface Member {
  id: string;
  age: AgeGroup;
  needs: Array<
    | 'daily_medication' | 'refrigerated_medication' | 'powered_medical_device'
    | 'mobility_limited' | 'pregnant' | 'special_diet'
  >;
}

export interface PlayerProfile {
  /** ISO 3166-1 alpha-2 in lower case, or 'generic'. Selects currency, prices and scenarios. */
  region: string;
  /** Total budget in the region's currency. */
  budget: number;
  household: Member[];
  pets: { dogs: number; cats: number; other: number };
  home: {
    type: 'apartment_high_rise' | 'apartment_low_rise' | 'house' | 'rural_house' | 'shared_room';
    floor?: number;                       // apartments: high floors lose tap water in a blackout
    tenure: 'rent' | 'own';
    outdoor: Array<'balcony' | 'yard' | 'roof'>;   // empty = no outdoor space
    heating: 'electric' | 'gas' | 'district' | 'wood' | 'none';
    /** v0.3: a HomeDef id. It supplies the keep spots, balcony spots, scenes and starting items. */
    homeId?: string;
  };
  storage: {
    litres: number;                       // usable storage volume
    preset?: string;                      // StoragePreset id the player picked, if any
    coolAndDark: boolean;                 // affects shelf life
  };
  climate: 'hot' | 'temperate' | 'cold';
  setting: 'dense_urban' | 'suburban' | 'rural';
  assets: Array<
    | 'car' | 'camping_gear' | 'full_freezer' | 'gas_stove' | 'fireplace'
    | 'well_or_spring' | 'garden' | 'first_aid_training' | 'neighbour_network'
  >;
}

/* ------------------------------------------------------------------ */
/* Content pack (read-only at runtime; built from /research)           */
/* ------------------------------------------------------------------ */

export interface ContentPack {
  meta: {
    id: string;                 // e.g. 'core-en'
    version: string;            // semver of the content
    contractVersion: string;    // must match CONTRACT_VERSION major.minor
    locale: string;             // BCP 47, e.g. 'en'
    researchSnapshot: string;   // 'YYYY-MM-DD' of the research data it was built from
    disclaimer: string;         // shown with every result and shopping list
  };
  regions: RegionDef[];
  items: ItemDef[];
  standards: Standards;
  strategies: StrategyDef[];
  scenarios: ScenarioDef[];
  events: EventDef[];
  tidbits: TidbitDef[];
  storagePresets: StoragePreset[];
  challenges: ChallengeDef[];
  tuning: Tuning;
  sources: SourceRef[];
  /* v0.3, all optional: a pack without them plays exactly as in v0.2. */
  homes?: HomeDef[];
  interactions?: InteractionDef[];
  stations?: RadioStationDef[];
  tasks?: TaskDef[];
  houseRules?: HouseRulesDef;
  people?: PersonDef[];
  scripts?: ScenarioScript[];
}

export interface RegionDef {
  id: string;                   // 'us', 'de', 'generic'
  name: string;
  currency: string;             // ISO 4217
  /** Item prices are stored in the pack's reference currency; regions convert and adjust. */
  priceMultiplier: number;
  /** Optional per-item price overrides from regional research. */
  priceOverrides?: Record<string, number>;
  scenarioIds: string[];        // scenarios that apply in this region
}

export interface ItemDef {
  id: string;                   // research ItemId, e.g. 'ITEM-water-container-20l'
  name: string;
  category: ItemCategory;
  price: number;                // typical price, reference currency
  priceRange?: [number, number];
  volumeL: number;              // storage space one unit takes
  weightKg: number;
  shelfLifeMonths?: number;     // undefined = doesn't expire
  maxPerHousehold?: number;
  provides: ItemProvides;
  requires?: Array<
    | 'balcony_or_yard_or_roof' | 'outdoor_space' | 'own_home'
    | 'ventilated_outdoors' | 'charged_before' | 'prescription'
  >;
  safetyNotes?: string[];
  tidbitIds?: string[];
  sourceIds: string[];
  /* v0.3, all optional */
  /** Hands-on moments this item takes part in (InteractionDef ids). */
  interactionIds?: string[];
  /** Sourced price band in local currency, no brands (decision D5). */
  priceBand?: PriceBand;
  /** Keep spots this item may be kept at (KeepSpotDef ids). Default: the closet. */
  keepSpots?: string[];
}

/** What one unit provides. Units: litres, kcal, Wh, W, hours, person-days. */
export interface ItemProvides {
  waterL?: number;
  treatL?: number;
  treatPerDayL?: number;
  treats?: Array<'bacteria' | 'protozoa' | 'viruses' | 'chemicals' | 'sediment'>;
  needsFuelToTreat?: boolean;
  kcal?: number;
  needsCooking?: boolean;
  needsWaterL?: number;
  diet?: Array<'infant' | 'vegetarian' | 'gluten_free'>;
  energyWh?: number;
  outputW?: number;
  solarWp?: number;
  generatorW?: number;
  fuelBurnHours?: number;
  lightHours?: number;
  warmth?: 0 | 1 | 2 | 3;
  cooling?: 0 | 1 | 2 | 3;
  thermalPowerW?: number;
  mask?: { type: 'surgical' | 'n95' | 'p100' | 'elastomeric'; personDays: number; protects: Array<'smoke' | 'pathogen' | 'chemical'> };
  airCleaning?: { roomM2: number; powerW: number; protects: Array<'smoke' | 'pathogen'> };
  medicalDays?: number;
  /** v0.3: empty capacity a unit can be filled to (buckets, jugs, folded containers), for the water catch. */
  containerL?: number;
  firstAid?: 0 | 1 | 2 | 3;
  sanitationPersonDays?: number;
  comms?: Array<'broadcast_radio' | 'two_way_radio' | 'satellite'>;
  cash?: number;
  morale?: 0 | 1 | 2 | 3;
  coldStorageHours?: number;
}

/** Numbers from research (FRAMEWORK §3.3, phase G2). The engine uses no other magic numbers. */
export interface Standards {
  waterDrinkCookLPerDay: Record<AgeGroup, number>;
  waterHygieneLPerDay: number;
  waterHotClimateMultiplier: number;
  kcalPerDay: Record<AgeGroup, number>;
  petWaterLPerDay: number;
  petKcalPerDay: number;
  phoneWhPerPersonDay: number;
  lightingWhPerHouseholdDay: number;
  medicalDeviceWhPerDay: number;
  fridgeWhPerDay: number;
  fridgeSafeHoursWithoutPower: number;
  freezerSafeHoursWithoutPower: number;
  solarYieldWhPerWp: Record<Weather['sun'], number>;
  highRisePressureLossFloor: number;
  daysToCritical: {
    water: number;
    food: number;
    medication: number;
    heatWithoutCooling: number;
    coldWithoutHeating: number;
  };
  sanitationBagsPerPersonDay: number;
  sourceIds: string[];
}

export interface StrategyDef {
  id: string;                   // 'STRAT-water'
  name: string;
  group: 'water' | 'food' | 'power' | 'stay_or_go' | 'neighbours' | 'information' | 'safety';
  options: Array<{ id: string; label: string; description: string; effects: StrategyEffect[]; tidbitIds?: string[] }>;
  defaultOption: string;
}

export type StrategyEffect =
  | { kind: 'waterUseMultiplier'; value: number; from: 'start' | 'supply_lost' }
  | { kind: 'kcalMultiplier'; value: number }
  | { kind: 'eatPerishablesFirst'; value: boolean }
  | { kind: 'powerPriority'; order: Array<'medical' | 'phones' | 'light' | 'fridge' | 'thermal' | 'air'> }
  | { kind: 'evacuate'; when: 'never' | 'official_order' | 'critical_need' }
  | { kind: 'neighbours'; level: 'none' | 'check_in' | 'pool' }
  | { kind: 'information'; value: 'official_only' | 'anything_circulating' }
  | { kind: 'generatorPlacement'; value: 'outdoors' | 'garage' | 'indoors' };

export interface ScenarioDef {
  id: string;                   // 'SCN-grid-down'
  title: string;
  archetypeIds: string[];       // research scenario cards, e.g. ['WS-A2']
  summary: string;
  causeExplainer: string;       // newspaper-explainer depth only
  severity: Severity;
  /** Real research estimate, shown in the codex as data. Never used as dice. */
  realWorldLikelihood?: { term: string; range: [number, number]; byYear: number; world: WorldId | 'unconditional' };
  /** Game weights for random rolls, per world. Dice, not data. */
  randomWeight: Record<WorldId, number>;
  durationDays: { min: number; mode: number; max: number };
  variants: Array<{ id: string; label: string; weather: Weather; weight: number }>;
  timeline: Array<{ system: SystemId; from: number; to: number | 'end'; state: SystemState }>;
  scriptedEvents: Array<{ eventId: string; dayMin: number; dayMax: number }>;
  randomEventIds: string[];
  restockDay: number | 'end';
  aidArrivesDay?: number;
  tidbitIds: string[];
  sourceIds: string[];
}

export interface EventDef {
  id: string;                   // 'EVT-grid-neighbour-generator'
  title: string;
  text: string;
  probabilityPerDay?: number;   // random events only
  effects: SimEffect[];
  mitigatedBy?: Array<{
    itemId?: string;
    itemCategory?: ItemCategory;
    strategy?: { strategyId: string; optionId: string };
    asset?: PlayerProfile['assets'][number];
    effects: SimEffect[];       // replaces `effects` when the mitigation applies
  }>;
  tidbitIds?: string[];
}

export type SimEffect =
  | { kind: 'systemChange'; system: SystemId; state: SystemState; days: number }
  | { kind: 'needSpike'; need: NeedId; multiplier: number; days: number }
  | { kind: 'consume'; itemCategory?: ItemCategory; itemId?: string; share: number }
  | { kind: 'morale'; delta: number }
  | { kind: 'health'; delta: number; ages?: AgeGroup[] }
  | { kind: 'cash'; delta: number }
  | { kind: 'risk'; risk: 'carbon_monoxide' | 'fire' | 'injury' | 'theft' | 'misinformation'; level: 1 | 2 | 3 };

export interface TidbitDef {
  id: string;                   // 'TIP-normalcy-bias'
  topic: 'ai' | 'rationality' | 'preparedness';
  title: string;
  text: string;                 // at most about 70 words
  learnMore?: string;
  triggers: TidbitTrigger[];
  sourceIds: string[];
}

export type TidbitTrigger =
  | { kind: 'scenarioStart'; scenarioId?: string }
  | { kind: 'event'; eventId: string }
  | { kind: 'needShortfall'; need: NeedId }
  | { kind: 'outcome'; outcome: Outcome }
  | { kind: 'purchasePattern'; pattern: 'one_category_over_half' | 'no_water' | 'storage_full' | 'expiring_items' | 'requirement_unmet' }
  | { kind: 'idle' };

export interface StoragePreset { id: string; label: string; litres: number }

export interface ChallengeDef {
  id: string;
  title: string;
  description: string;
  profile: PlayerProfile;
  scenario: { scenarioId: string; variantId?: string; seed: string } | { random: true; seed: string; world?: WorldId };
  goal: { atLeast: Outcome; maxSpend?: number };
}

/** Model constants that are design choices, not research facts. Documented in engine/README.md. */
export interface Tuning {
  coverageTargetsDays: { short: number; long: number };   // e.g. 3 and 14, from official guidance
  planHorizonMonths: number;                               // expiry warnings
  verdict: {
    comfortableMinMet: number;   // every need met at least this share every day
    gotThroughMinMet: number;    // below this on any day (without a critical) = hardship
  };
  severeShortfallMet: number;    // a day below this share counts toward days-to-critical
  stores: {
    degradedDaysOfNeedPerTrip: number;   // how much a household can buy per day when stores are degraded
    crisisPriceMultiplier: number;
  };
  purifierIndoorShare: number;   // share of mask need a running purifier removes
  morale: { light: number; information: number; comfort: number; neighbours: number; shortfall: number };
  health: { airUnprotected: number; sanitationShort: number; foodShort: number; thermalStress: number };
  maxTidbitsPerRun: number;
  /** v0.3 day loop. Defaults: 3 tasks, 2 interruptions, waking hours 06:00–22:00. */
  dayLoop?: { tasksPerDay: number; interruptsPerDay: number; wakingMinutes: [number, number] };
}

export interface SourceRef { id: string; title: string; publisher?: string; date?: string; url?: string }

/* ------------------------------------------------------------------ */
/* Planning                                                            */
/* ------------------------------------------------------------------ */

/** Item id → quantity. */
export interface Loadout {
  items: Record<string, number>;
  /** v0.3: where an item is kept, when it matters (item id → KeepSpotDef id). Absent → the closet. */
  keepAt?: Record<string, string>;
}

/** Strategy id → option id. Missing strategies use their default option. */
export type StrategyChoice = Record<string, string>;

export type PlanWarningCode =
  | 'OVER_BUDGET' | 'OVER_STORAGE' | 'REQUIREMENT_UNMET' | 'EXPIRES_IN_HORIZON'
  | 'NO_WATER_STORED' | 'TREATMENT_MISSES_CHEMICALS' | 'MEDICATION_NOT_COVERED'
  | 'COLD_CHAIN_GAP' | 'NEEDS_COOKING_WITHOUT_STOVE' | 'GENERATOR_PLACEMENT_UNSAFE'
  | 'MASK_FIT_CHILDREN';

export interface PlanCheck {
  cost: number;
  budget: number;
  volumeL: number;
  storageL: number;
  weightKg: number;
  byCategory: Record<ItemCategory, { cost: number; volumeL: number }>;
  warnings: Array<{ code: PlanWarningCode; itemId?: string; memberId?: string }>;
}

export interface Coverage {
  /** Days each need is covered with every public system down, at minimum standards. null = not applicable. */
  days: Record<NeedId, number | null>;
  /** Needs that renewables or treatment can sustain indefinitely under mixed weather. */
  sustained: NeedId[];
  /** The need that runs out first. */
  limiting: NeedId;
  targets: { short: number; long: number };
  /** Daily need per NeedId in its own unit, for the dashboard tooltips. */
  dailyNeed: Record<NeedId, number>;
}

/* ------------------------------------------------------------------ */
/* Simulation                                                          */
/* ------------------------------------------------------------------ */

export interface RunRequest {
  profile: PlayerProfile;
  loadout: Loadout;
  strategy: StrategyChoice;
  scenario: { scenarioId: string; variantId?: string } | { random: true; world?: WorldId };
  seed: string;
  /** v0.3: setups that hold for the whole run, for simulate() and stress tests (e.g. where the panel stands). In a clocked run, moments arrive through `perform`. */
  setups?: SetupRecord[];
  /** v0.3: house rules at the start of a clocked run. Defaults come from ContentPack.houseRules. */
  houseRules?: HouseRules;
}

/** A fully resolved scenario: same request and seed, same instance. */
export interface ScenarioInstance {
  scenarioId: string;
  variantId: string;
  seed: string;
  world?: WorldId;
  durationDays: number;
  weather: Weather;
  days: Array<{ day: number; systems: Record<SystemId, SystemState>; eventIds: string[] }>;
}

export type Outcome = 'comfortable' | 'got_through' | 'hardship' | 'needed_help' | 'evacuated';

export type LogCode =
  | 'TAP_OK' | 'TAP_NO_PRESSURE' | 'TAP_UNSAFE_BOIL' | 'TAP_UNSAFE_CHEMICAL'
  | 'WATER_TREATED' | 'WATER_FROM_STORAGE' | 'WATER_SHORT' | 'WATER_RAN_OUT'
  | 'FRIDGE_FOOD_EATEN' | 'FOOD_SPOILED' | 'FOOD_FROM_STORAGE' | 'FOOD_BOUGHT' | 'FOOD_SHORT' | 'NO_WAY_TO_COOK'
  | 'POWER_FROM_BATTERY' | 'SOLAR_CHARGED' | 'GENERATOR_RUN' | 'POWER_SHORT'
  | 'MEDS_TAKEN' | 'MEDS_SHORT' | 'COLD_CHAIN_LOST'
  | 'AIR_PROTECTED' | 'AIR_UNPROTECTED'
  | 'HEAT_STRESS' | 'COLD_STRESS'
  | 'SANITATION_USED' | 'SANITATION_SHORT'
  | 'RADIO_INFO' | 'NO_INFORMATION'
  | 'CASH_SPENT' | 'CANT_PAY'
  | 'EVENT' | 'EVENT_MITIGATED'
  | 'SYSTEM_RESTORED' | 'NEED_CRITICAL' | 'EVACUATED';

export interface LogEntry {
  code: LogCode;
  need?: NeedId;
  system?: SystemId;
  itemId?: string;
  eventId?: string;
  amount?: number;              // in the need's unit, or currency for cash
}

export interface DayLog {
  day: number;
  systems: Record<SystemId, SystemState>;
  /** Share of today's need met, 0..1. null = not needed today. */
  met: Record<NeedId, number | null>;
  /** Stock left at the end of the day, in days of need (comparable across needs). */
  daysLeft: Partial<Record<NeedId, number>>;
  household: { health: number; morale: number };   // 0..100
  entries: LogEntry[];
  tidbitIds: string[];          // tidbits triggered today; the frontend decides which to show
}

export interface RunResult {
  instance: ScenarioInstance;
  days: DayLog[];
  outcome: Outcome;
  /** Days before any need turned critical (equals duration if none did). */
  selfSufficientDays: number;
  firstFailure?: { day: number; need: NeedId; cause: LogCode; detail?: string };
  leftover: Partial<Record<NeedId, number>>;
  spend: number;
  /** Leave-one-out by item category: days of self-sufficiency each category added. */
  helpedMost: Array<{ category: ItemCategory; daysGained: number; outcomeWithout: Outcome }>;
  tidbitIds: string[];
}

export interface Suggestion {
  itemId: string;
  quantity: number;
  cost: number;
  volumeL: number;
  daysGained: number;
  outcomeAfter: Outcome;
}

export interface StressReport {
  runs: number;
  seed: string;
  world?: WorldId;
  outcomes: Record<Outcome, number>;   // share of runs, 0..1
  medianSelfSufficientDays: number;
  limitingNeeds: Record<NeedId, number>;  // share of failed runs where this need failed first
  weakest: Array<{ scenarioId: string; variantId: string; seed: string; outcome: Outcome; firstFailure?: RunResult['firstFailure'] }>;
}

export interface ShoppingList {
  region: string;
  currency: string;
  lines: Array<{ itemId: string; name: string; quantity: number; unitPrice: number; total: number }>;
  total: number;
  /** Replace-by dates for items that expire, counted from `today`. */
  rotation: Array<{ itemId: string; replaceBy: string }>;
  disclaimer: string;
}

export interface EngineError {
  code: 'CONTENT_INVALID' | 'UNKNOWN_ID' | 'PROFILE_INVALID' | 'LOADOUT_INVALID';
  message: string;
  path?: string;
}

/* ------------------------------------------------------------------ */
/* Engine API (implemented by /engine). Every function is pure.        */
/* ------------------------------------------------------------------ */

export interface Engine {
  /** Dangling ids, impossible timelines, missing standards, priors that don't sum to 1. */
  validateContent(content: ContentPack): EngineError[];
  /** Live in the planner: cost, volume, weight, warnings. Must run in under 2 ms. */
  checkPlan(content: ContentPack, profile: PlayerProfile, loadout: Loadout, strategy: StrategyChoice): PlanCheck;
  /** Live in the planner: days of coverage per need with every public system down. Under 2 ms. */
  coverage(content: ContentPack, profile: PlayerProfile, loadout: Loadout, strategy: StrategyChoice): Coverage;
  /** Resolve a chosen or random scenario from a seed. */
  rollScenario(content: ContentPack, request: Pick<RunRequest, 'profile' | 'scenario' | 'seed'>): ScenarioInstance;
  /** Run the whole scenario. The frontend plays the day logs back. Under 5 ms for 30 days. */
  simulate(content: ContentPack, request: RunRequest): RunResult;
  /** Best additions for the next `extraBudget`, re-running the same instance. */
  suggest(content: ContentPack, request: RunRequest, extraBudget: number): Suggestion[];
  /** Many random scenarios; reproducible from `seed`. 500 runs in under 2 s in a browser. */
  stressTest(
    content: ContentPack,
    profile: PlayerProfile,
    loadout: Loadout,
    strategy: StrategyChoice,
    options: { runs: number; seed: string; world?: WorldId },
  ): StressReport;
  /** Real-world list. `today` is 'YYYY-MM-DD', passed in so the engine stays pure. */
  shoppingList(content: ContentPack, profile: PlayerProfile, loadout: Loadout, today: string): ShoppingList;
}

/* ================================================================== */
/* v0.3 additions (docs/PLAN-v0.3-game-first.md §3, §4 and §8)          */
/* Rules: every number below comes from content with sourceIds, never   */
/* from constants in code. Times are minutes from T0, the moment the    */
/* crisis starts; negative during the warning ("the hours before").     */
/* ================================================================== */

/** A sourced range. The engine draws within it from the run's seed: triangular when `mode` is set, uniform otherwise. */
export interface Distribution { min: number; mode?: number; max: number }

/* ------------------------------------------------------------------ */
/* Show it: homes, keep spots, starting items                          */
/* Items are shown on shelves for display and interaction only; there  */
/* is no packing puzzle. Capacity stays the v0.2 litre check.          */
/* ------------------------------------------------------------------ */

export interface PriceBand { min: number; max: number; currency: string; sourceIds: string[] }

/** Where an item is kept, when that matters: a light on the door hook is in your hand at T0. */
export interface KeepSpotDef {
  id: string;                         // 'KEEP-door-hook', 'KEEP-closet', 'KEEP-freezer', 'KEEP-bedside'
  label: string;
  sceneId: string;
  /** False: reaching it in the dark costs the "find a light" moment. */
  reachableInDark: boolean;
}

/** A place where a fixed item can stand, such as a balcony spot for the solar panel. */
export interface SpotDef {
  id: string;                         // 'SPOT-balcony-rail-east'
  label: string;
  sceneId: string;
  /** Compass direction the spot faces, degrees clockwise from north. */
  facingDeg: number;
  /** Share of direct sun blocked at each local hour 0–23 (railing, neighbouring towers), 0..1. */
  shadeByHour: number[];
  /** Building rules or safety limits, e.g. 'no_hanging_outside_railing'. */
  rules?: string[];
  sourceIds?: string[];
}

export interface HomeDef {
  id: string;                         // 'HOME-qihe-t3-14f'
  label: string;
  type: PlayerProfile['home']['type'];
  floor: number;
  latitudeDeg: number;
  features: Array<
    | 'balcony' | 'gas_hob' | 'induction_hob' | 'bathtub' | 'floor_drains'
    | 'booster_pumped_water' | 'roof_tank' | 'lift' | 'electric_water_heater'
  >;
  keepSpots: KeepSpotDef[];
  spots: SpotDef[];
  sceneIds: string[];
  /** What a typical household here already has: the first run's loadout (the cold open). */
  startingItems: Record<string, number>;
  sourceIds?: string[];
}

/* ------------------------------------------------------------------ */
/* Use it: hands-on setups                                             */
/* ------------------------------------------------------------------ */

export interface InteractionInputSpec {
  key: string;                        // 'tiltDeg', 'azimuthDeg', 'spotId', 'port', 'band', 'frequency'
  kind: 'number' | 'choice' | 'boolean';
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  choices?: string[];
}

export interface InteractionDef {
  id: string;                         // 'INT-solar-setup'
  itemIds: string[];
  sceneId: string;
  /** Which physical model turns the inputs into outputs (implemented in the engine, task D3). */
  model: 'find_light' | 'water_catch' | 'radio' | 'solar' | 'water_treatment' | 'power_budget' | 'scam_call' | 'rumour_check' | 'lift_entrapment';
  inputs: InteractionInputSpec[];
  /** Model parameters from research (W8): efficiencies, limits, thresholds. Names are per model. */
  params: Record<string, number | string | boolean | number[]>;
  sourceIds: string[];
}

/**
 * What the player did in a hands-on moment: physical choices and their timing, never outcomes.
 * Real-time actions arrive as seconds into the moment (e.g. tubOpenAtS); the engine turns them into minutes and litres.
 */
export interface SetupRecord {
  interactionId: string;
  /** The item it applies to, when there is one: the panel, the radio, the light picked up. */
  itemId?: string;
  inputs: Record<string, number | string | boolean>;
  atMinute?: number;                  // undefined = done in prep; set by the engine during a run
}

export interface InteractionContext {
  profile: PlayerProfile;
  /** Absent in prep: models use the home's site and season only. */
  scenarioId?: string;
  variantId?: string;
  /** Local time the preview is for: month 1–12 and minute of day 0–1439. */
  month: number;
  minuteOfDay: number;
}

/** The live result of a setup. The same function drives the UI's meter and the simulation's yield. */
export interface InteractionPreview {
  value: number;                      // e.g. watts now, or signal strength 0..1
  unit: 'W' | 'Wh' | 'L' | 'signal' | 'CNY' | 'min';
  /** 0..1 compared with the best achievable here and now. */
  quality: number;
  /** Real failure modes present, e.g. 'PARTIAL_SHADE', 'WRONG_PORT', 'OVER_VOLTAGE', 'INVERTER_NOISE', 'WRONG_BAND'. */
  failures: string[];
  /** Named parts of the value, e.g. { drinkingL: 18, utilityL: 140 } for the water catch. */
  parts?: Record<string, number>;
}

export interface RadioStationDef {
  id: string;
  band: 'FM' | 'MW' | 'SW';
  /** MHz for FM, kHz for MW and SW. */
  frequency: number;
  label: string;
  /** Minutes of day when bulletins air. */
  bulletinMinutesOfDay: number[];
  /** Strength at the compound with a good antenna, 0..1, from research. */
  strength: number;
  sourceIds: string[];
}

/* ------------------------------------------------------------------ */
/* Live it: the day loop on a real clock                               */
/* ------------------------------------------------------------------ */

/** Set in prep and adjustable each evening. Routine needs follow these, so they cost no clicks. */
export interface HouseRules {
  water: 'normal' | 'careful' | 'minimum';
  /** Member or person ids the household checks on as a routine. */
  checkOn: string[];
  info: 'officialOnly' | 'verifyFirst' | 'followGroup';
  /** The household's own forecast of how long this lasts. It sets rationing and is scored after the run. */
  planForDays: number;
}

export interface HouseRulesDef {
  waterLPerPersonDay: Record<HouseRules['water'], number>;
  planForDaysOptions: number[];
  defaults: HouseRules;
  sourceIds: string[];
}

export type TaskEffect =
  | { kind: 'gainWater'; litres: Distribution }
  | { kind: 'buy'; itemIds: string[]; cashMax: number }
  | { kind: 'checkOn'; personId: string }
  | { kind: 'listen'; stationBand?: RadioStationDef['band'] }
  | { kind: 'reveal'; factIds: string[] }
  | { kind: 'relationship'; personId: string; delta: number }
  | { kind: 'rest' }
  | { kind: 'sim'; effect: SimEffect };

export type TaskRisk = { risk: 'injury' | 'heat' | 'theft' | 'misinformation' | 'fire' | 'exhaustion'; chance: number };

/** Something the household can choose to do on a day. Durations and risks come from research (W3). */
export interface TaskDef {
  id: string;                         // 'TASK-fetch-water-gate'
  minutes: Distribution;
  /** For tasks tied to a time, such as the noon bulletin or the 14:00 water distribution. */
  fixedAtMinuteOfDay?: number;
  needs?: Array<
    | { kind: 'item'; itemId?: string; itemCategory?: ItemCategory }
    | { kind: 'system'; system: SystemId; state: SystemState }
    | { kind: 'member'; ability: 'stairs' | 'carry' | 'queue' }
    | { kind: 'cash'; min: number }
  >;
  effects: TaskEffect[];
  /** Revision 4: a task plays as a short scene with a person and one real trade-off. The clock pauses on a 'task' prompt. */
  personId?: string;
  options?: OptionDef[];
  /** Or the task plays as a hands-on moment (setting up the panel): the clock pauses on a 'moment' prompt. */
  interactionId?: string;
  risks?: TaskRisk[];
  sourceIds: string[];
}

/** A task as the household sees it today: what it knows, not the hidden draw. */
export interface TaskOption {
  taskId: string;
  typicalMinutes: [number, number];
  fixedAtMinuteOfDay?: number;
  available: boolean;
  whyNot?: 'missing_item' | 'system_down' | 'member_unable' | 'no_cash' | 'too_late' | 'already_done';
  risks: TaskRisk['risk'][];
}

/** The morning plan: up to tuning.dayLoop.tasksPerDay tasks. The engine orders them; fixed-time tasks go to their time. */
export interface DayPlan { day: number; taskIds: string[]; houseRules?: HouseRules }

/** One choice in a task scene or an interruption. */
export interface OptionDef { id: string; minutes?: Distribution; effects: TaskEffect[]; risks?: TaskRisk[]; needs?: TaskDef['needs'] }

/** A knock, a call, a rumour, the smell of smoke. At most tuning.dayLoop.interruptsPerDay fire per day; the rest go to the evening card. */
export interface InterruptDef {
  id: string;
  window: { fromMinute: Distribution; toMinute: Distribution };
  /** Fires only if these hold. */
  when?: Array<
    | { kind: 'system'; system: SystemId; state: SystemState }
    | { kind: 'known'; factId: string }
    | { kind: 'notKnown'; factId: string }
    | { kind: 'feature'; feature: HomeDef['features'][number] }
  >;
  /** Higher wins when more interruptions compete for the day. */
  priority: number;
  options: OptionDef[];
  sourceIds: string[];
}

/** People of the compound: Zhou, Chen, Old Song, Fang, A-Jie, Wang (docs/story/bible.md). */
export interface PersonDef {
  id: string;
  role: 'property' | 'grid_worker' | 'neighbour' | 'shopkeeper' | 'relative';
  floor?: number;
  /** When the person is usually reachable, minutes of day. */
  availability: Array<{ from: number; to: number }>;
  sourceIds?: string[];
}

/* ------------------------------------------------------------------ */
/* Know it: facts, messages, knowledge                                 */
/* ------------------------------------------------------------------ */

export type Channel = 'notice' | 'groupChat' | 'sms' | 'radio' | 'person' | 'news' | 'senses';

/** Something true in the world, whether or not the household learns it. */
export interface FactDef { id: string; truth: string | number | boolean; sourceIds: string[] }

/** A claim about a fact arriving through a channel. `claim` may be wrong: that is how rumours work. */
export interface MessageDef {
  id: string;
  factId: string;
  channel: Channel;
  atMinute: Distribution;
  claim: string | number | boolean;
  from?: string;                      // PersonDef id or a fictional source label
  /** Conditions for receiving it: a working network, a tuned radio, being at home or in the lobby. */
  needs?: Array<'network' | 'radio' | 'atHome' | 'inLobby'>;
  sourceIds: string[];
}

export interface Knowledge { factId: string; claim: string | number | boolean; channel: Channel; atMinute: number; verified: boolean }

/** A clocked scenario: the v0.3 companion of ScenarioDef, keyed by scenarioId. */
export interface ScenarioScript {
  scenarioId: string;
  /** Local clock at T0. */
  start: { month: number; weekday: number; minuteOfDay: number; outdoorTempC: Distribution };
  /** Minutes of warning before T0; 0 = sudden. With warning, day 0 is the short "hours before" plan (up to two tasks). */
  warningMinutes: number;
  /** Systems on the minute clock. `floors` limits a change to part of the building (upper floors lose water). */
  timeline: Array<{ system: SystemId; fromMinute: Distribution; toMinute: Distribution | 'end'; state: SystemState; floors?: [number, number]; sourceIds: string[] }>;
  /** Each day's short list of tasks, before availability checks. */
  tasksByDay: Array<{ day: number; taskIds: string[] }>;
  /**
   * Hands-on moments at their minute: find a light at T0, catch the water as pressure falls, the radio at bulletin time.
   * The interaction's model decides whether it applies: no "find a light" when one is kept where it can be reached in the dark,
   * no radio moment without a radio.
   */
  moments: Array<{ interactionId: string; atMinute: Distribution; sourceIds: string[] }>;
  interrupts: InterruptDef[];
  facts: FactDef[];
  messages: MessageDef[];
  /** The investigation summary weeks later: the AI warning shot behind the crisis. */
  aftermath: { minutesAfterEnd: number; factIds: string[]; caseFileId?: string };
  sourceIds: string[];
}

/* ------------------------------------------------------------------ */
/* Run state and results of a clocked run                              */
/* ------------------------------------------------------------------ */

export type MemberFlag = 'heat_stress' | 'cold_stress' | 'dehydrated' | 'exhausted' | 'injured' | 'hospital' | 'evacuated';

/** Non-clinical, plausible state with thresholds from research and review (W3, W5). */
export interface MemberState {
  memberId: string;
  hydration: number;                  // 0..1
  thermalStress: number;              // 0..1
  fatigue: number;                    // 0..1
  sleepDebtHours: number;
  medsOnHandDays?: number;
  mobility: 'full' | 'limited' | 'none';
  mood: number;                       // 0..100
  flags: MemberFlag[];
}

export interface PersonState { personId: string; available: boolean; relationship: number; flags: string[] }

/** What the first-person scenes draw. Derived by the engine, so what you see is what the simulation says. */
export interface SceneState {
  minuteOfDay: number;
  light: 'day' | 'dusk' | 'night';
  power: boolean;
  tapWater: 'normal' | 'low' | 'none';
  network: 'normal' | 'weak' | 'none';
  lifts: boolean;
  stairLights: boolean;
  /** Share of neighbouring windows lit, 0..1. */
  neighboursLit: number;
  indoorTempC: number;
  smell?: 'smoke' | 'garbage';
}

export interface Beat {
  atMinute: number;
  kind: 'task' | 'routine' | 'message' | 'system' | 'person' | 'risk';
  ref?: string;                       // TaskDef, MessageDef, PersonDef or system id
  code?: LogCode;
  detail?: Record<string, number | string | boolean>;
}

/** The clocked run. The frontend reads the visible fields; `internal` belongs to the engine. */
export interface RunState {
  contractVersion: string;
  request: RunRequest;
  clockMinute: number;
  /** 0 = the hours before (only with warning); then 1, 2, 3 … */
  day: number;
  phase: 'planning' | 'running' | 'interrupted' | 'evening' | 'ended';
  houseRules: HouseRules;
  money: { cash: number; digital: number; digitalUsable: boolean };
  members: MemberState[];
  people: PersonState[];
  known: Knowledge[];
  pendingPrompt?: Prompt;
  /** Replay input: the same request plus these reproduce the run exactly. */
  inputs: { plans: DayPlan[]; answers: Array<{ promptId: string; optionId: string }>; setups: SetupRecord[] };
  internal: unknown;
}

export interface EveningSummary {
  day: number;
  beats: Beat[];
  /** What the household believes about tomorrow; may be wrong. */
  outlook: Knowledge[];
}

/**
 * Pauses the clock: a task's scene or an interruption (answered with `answer`), or a hands-on moment
 * (`kind: 'moment'`, `id` = the InteractionDef id, no options; completed with `perform`).
 */
export interface Prompt { kind: 'task' | 'interrupt' | 'moment'; id: string; atMinute: number; optionIds: string[] }

export interface DayProgress {
  state: RunState;
  beats: Beat[];
  scene: SceneState;
  prompt?: Prompt;
  evening?: EveningSummary;
}

/** How the household's own forecast ("we plan for N days") compared with what happened. */
export interface ForecastScore { plannedDays: number; actualDays: number; verdict: 'under' | 'about_right' | 'over' }

export interface ClockedRunResult extends RunResult {
  /** What was true, minute by minute, next to what the household knew. */
  truthTimeline: Array<{ atMinute: number; factId: string; truth: string | number | boolean }>;
  knowledgeTimeline: Knowledge[];
  members: MemberState[];
  people: PersonState[];
  forecast: ForecastScore;
}

/* ------------------------------------------------------------------ */
/* Engine API, v0.3 additions. Pure and deterministic like v0.2.       */
/* ------------------------------------------------------------------ */

export interface EngineV03 extends Engine {
  /** Live during a hands-on setup. The simulation calls the same function for its yield. */
  previewInteraction(content: ContentPack, context: InteractionContext, record: SetupRecord): InteractionPreview;
  /**
   * Start a clocked run from ContentPack.scripts, in phase 'planning' at T0. For the cold open, pass the home's
   * startingItems as the loadout. The same request and seed with a different loadout replay the same night,
   * so two runs compare exactly. When T0 is late in the day (the M1 blackout at 19:40), the first plan is empty:
   * `planDay` with no tasks plays the first evening and its moments.
   */
  startRun(content: ContentPack, request: RunRequest): RunState;
  /** The day's short list, as the household sees it. */
  dayOptions(content: ContentPack, state: RunState): TaskOption[];
  /** Run the clock through the day's plan until a prompt (a task's scene, an interruption or a moment) or the evening. */
  planDay(content: ContentPack, state: RunState, plan: DayPlan): DayProgress;
  /** Answer the pending 'task' or 'interrupt' prompt and resume the day. */
  answer(content: ContentPack, state: RunState, promptId: string, optionId: string): DayProgress;
  /** Complete the pending 'moment' prompt with what the player did, and resume. The engine sets `atMinute`. */
  perform(content: ContentPack, state: RunState, record: SetupRecord): DayProgress;
  /** End of the run: the v0.2 result plus the truth and knowledge timelines and the forecast score. */
  finishRun(content: ContentPack, state: RunState): ClockedRunResult;
}
