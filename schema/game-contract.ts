/**
 * game-contract.ts — v0.2 DRAFT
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

export const CONTRACT_VERSION = '0.2.0';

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
}

export interface SourceRef { id: string; title: string; publisher?: string; date?: string; url?: string }

/* ------------------------------------------------------------------ */
/* Planning                                                            */
/* ------------------------------------------------------------------ */

/** Item id → quantity. */
export interface Loadout { items: Record<string, number> }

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
