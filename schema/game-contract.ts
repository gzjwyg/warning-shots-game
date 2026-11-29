/**
 * game-contract.ts — v0.1 DRAFT
 *
 * The binding contract between three parts of the project:
 *   - content packs   (/content, built from /research; plain data)
 *   - the engine      (/engine, GPT: pure, deterministic TypeScript; no DOM, no network, no storage)
 *   - the frontend    (/frontend, Claude: renders PlayerView, dispatches Action)
 *
 * Change protocol: a contract change is its own small PR that edits this file, bumps
 * CONTRACT_VERSION, and adds a line to the changelog in docs/FRAMEWORK.md (section 11).
 * Do not fork or re-declare these types elsewhere; import them.
 */

export const CONTRACT_VERSION = '0.1.0';

/* ------------------------------------------------------------------ */
/* Shared vocabularies (mirror schema/research.schema.json)            */
/* ------------------------------------------------------------------ */

/** A misuse · B misalignment & loss of control · C accidents & correlated failures ·
 *  D structural shifts · E geopolitics & the race · F response shocks */
export type FamilyId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

/** AI Event Severity Ladder. 0 lab signal … 6 global catastrophe (recoverable); 7 = the cliff. */
export type Severity = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Hidden world the campaign is played in. The player never sees it until the debrief. */
export type WorldId = 'plateau' | 'steady' | 'fast';

/** The ten ways a warning shot reaches an ordinary person. */
export type ChannelId =
  | 'utilities' | 'money' | 'income' | 'information' | 'health'
  | 'safety' | 'supplies' | 'wellbeing' | 'rights' | 'services';

/** The eight layers of the shelter. Seven reduce consequences; `antenna` (civic voice) acts on causes. */
export type LayerId =
  | 'foundation' | 'pantry' | 'locks' | 'windows'
  | 'workshop' | 'porch' | 'hearth' | 'antenna';

/** Player condition meters, each 0–100. */
export type MeterId = 'health' | 'wellbeing' | 'connection' | 'clarity' | 'livelihood';

/** Spendable resources. `money` carries over between turns; `time` refills every turn. */
export type ResourceId = 'money' | 'time';

export type ChannelMap = Partial<Record<ChannelId, number>>;
export type MeterMap = Partial<Record<MeterId, number>>;
export type ResourceMap = Partial<Record<ResourceId, number>>;

/* ------------------------------------------------------------------ */
/* Player profile (the "Personal Customized" part)                     */
/* ------------------------------------------------------------------ */

export interface PlayerProfile {
  setting: 'dense_urban' | 'suburban' | 'rural' | 'remote';
  housing: 'apartment_high_rise' | 'apartment_low_rise' | 'house' | 'shared' | 'insecure';
  household: Array<'lives_alone' | 'partner' | 'children' | 'older_dependents' | 'pets'>;
  health: Array<'chronic_condition' | 'mobility_limited' | 'medication_dependent' | 'pregnant'>;
  work:
    | 'knowledge_high_ai_exposure' | 'knowledge_low_ai_exposure' | 'frontline_service'
    | 'trades_manual' | 'healthcare' | 'public_sector' | 'student' | 'retired'
    | 'self_employed' | 'between_jobs';
  finances: 'tight' | 'moderate' | 'comfortable';
  digital: 'low' | 'medium' | 'high';
  climate: 'hot' | 'temperate' | 'cold';
  transport: 'car' | 'transit' | 'walk_bike';
  /** ISO 3166-1 alpha-2 in lower case, or 'generic'. Selects regional guidance and cost ranges. */
  region: string;
}

/** `factor:value`, e.g. 'housing:apartment_high_rise' or 'household:older_dependents'. */
export type ProfileFactor = string;

/* ------------------------------------------------------------------ */
/* Content pack (read-only at runtime)                                 */
/* ------------------------------------------------------------------ */

export interface ContentPack {
  meta: {
    id: string;               // e.g. 'core-en'
    version: string;          // semver of the content
    contractVersion: string;  // must match CONTRACT_VERSION major.minor
    locale: string;           // BCP 47, e.g. 'en'
    researchSnapshot: string; // date of the research data it was built from, 'YYYY-MM-DD'
    planDisclaimer: string;   // shown with every personal plan: general education, not professional advice
  };
  worlds: WorldDef[];
  tracks: TrackDef[];
  events: EventDef[];
  signals: SignalDef[];
  preparations: PrepDef[];
  drills: DrillDef[];
  epilogues: EpilogueDef[];
  codex: CodexEntry[];
  sources: SourceRef[];
  tuning: Tuning;
}

export interface WorldDef {
  id: WorldId;
  name: string;               // 'Plateau', 'Steady climb', 'Fast takeoff'
  description: string;
  prior: number;              // sampling probability for the campaign; all priors sum to 1
}

/** One escalation ladder per scenario archetype (research: ScenarioCard.escalation_ladder). */
export interface TrackDef {
  id: string;                 // scenario id, e.g. 'WS-A1'
  name: string;
  family: FamilyId;
  startLevel: Severity;       // level already observed when the game starts
  maxLevel: Severity;         // highest level this track can reach in the game
  /**
   * Per-turn probability of climbing one level, indexed by the CURRENT level (0..7), per world.
   * These are game-time numbers: compressed and tuned for play, derived from research estimates.
   * Real-world estimates are shown separately in the codex. Never present these as forecasts.
   */
  escalation: Record<WorldId, number[]>;
  /** 0..1: how strongly a high society-response meter slows this track. */
  responseSensitivity: number;
  /** Levels that end the campaign with the 'cliff' epilogue (usually [7] or []). */
  cliffLevels: Severity[];
  codexId: string;
}

export interface EventDef {
  id: string;
  trackId: string;
  level: Severity;            // fires when the track reaches this level
  title: string;
  body: string;               // second person, present tense, at most ~120 words
  channels: ChannelMap;       // base intensity per channel, 0..3
  exposure?: ExposureModifier[]; // event-specific profile modifiers (research: exposure_modifiers)
  durationTurns: number;      // >1 means ongoing effects after the first turn
  choices: ChoiceDef[];       // 2–4; at least one has no requirements and no cost
  societyShock: number;       // how far this moves the society-response meter (legibility x salience)
  lesson: string;             // one-sentence takeaway shown after resolution
  codexId: string;
  contentWarnings?: string[];
  /** 'standard' events are softened or skipped when GameOptions.intensity is 'gentle'. */
  intensity?: 'gentle' | 'standard';
}

export interface ExposureModifier {
  factor: ProfileFactor;
  channels: ChannelId[];
  multiplier: number;         // 1.5 raises exposure by half; 0.7 lowers it
}

export interface ChoiceDef {
  id: string;
  label: string;              // what the player does, at most ~60 characters
  requires?: Requirement[];   // unmet requirements disable the choice; the UI shows why
  cost?: ResourceMap;
  effects: Effect[];
  outcome: string;            // what happened, at most ~80 words
  grounding?: string;         // why this is realistic; may cite codex or source ids
}

export type Requirement =
  | { kind: 'hasPrep'; prepId: string }
  | { kind: 'lacksPrep'; prepId: string }
  | { kind: 'meterAtLeast'; meter: MeterId; value: number }
  | { kind: 'resourceAtLeast'; resource: ResourceId; value: number }
  | { kind: 'profile'; factor: ProfileFactor }
  | { kind: 'flag'; flag: string; equals?: boolean | number | string };

export type Effect =
  | { kind: 'meter'; meter: MeterId; delta: number }
  | { kind: 'resource'; resource: ResourceId; delta: number }
  | { kind: 'income'; delta: number; turns?: number }            // per-turn income change; temporary if `turns` set
  | { kind: 'mitigate'; channels: ChannelId[]; fraction: number } // reduce this event's remaining damage
  | { kind: 'gainPrep'; prepId: string }
  | { kind: 'losePrep'; prepId: string }                         // consumed or destroyed
  | { kind: 'society'; delta: number }
  | { kind: 'flag'; flag: string; value: boolean | number | string }
  | { kind: 'revealSignal'; signalId: string };

export interface SignalDef {
  id: string;
  headline: string;           // at most ~90 characters, like a news alert
  body?: string;
  /**
   * indicator: real evidence about the hidden world or a track · noise: irrelevant ·
   * hype: exaggerated claim · disinfo: deliberately false · history: a real past event (needs sourceIds)
   */
  kind: 'indicator' | 'noise' | 'hype' | 'disinfo' | 'history';
  informs?: { worlds?: WorldId[]; trackId?: string };
  when: SignalCondition;
  weight: number;             // relative sampling weight among eligible signals
  verifyCost?: ResourceMap;   // what it costs to reveal `kind`
  codexId?: string;
  sourceIds?: string[];
}

export interface SignalCondition {
  worlds?: WorldId[];
  trackId?: string;
  minLevel?: Severity;
  maxLevel?: Severity;
  fromTurn?: number;
  toTurn?: number;
}

export interface PrepDef {
  id: string;                 // research PrepId, e.g. 'PREP-family-safe-word'
  name: string;
  layer: LayerId;
  kind: 'item' | 'habit' | 'skill' | 'plan' | 'relationship' | 'civic';
  description: string;        // at most ~40 words
  cost: ResourceMap;          // one-off
  upkeep?: ResourceMap;       // per turn; unpaid upkeep makes the preparation lapse
  protection: ChannelMap;     // 0..1 share of damage prevented on each channel
  /** Antenna layer: added to the society-response meter each turn while held. */
  societyPerTurn?: number;
  shelfLifeTurns?: number;    // items expire and must be renewed
  noRegret: 0 | 1 | 2 | 3;    // everyday benefit even if no warning shot comes
  sideEffects?: Effect[];     // applied when acquired
  requires?: Requirement[];
  realWorld: {
    summary: string;          // what to actually do, in one or two sentences
    costRange?: string;       // e.g. '$0' or '$20–60'; regionalised at build time
    sourceIds: string[];
  };
}

export interface DrillDef {
  id: string;                 // e.g. 'drill-voice-on-the-phone'
  title: string;
  trackId: string;
  turnLabel: string;          // 'Minute', 'Hour', 'Day'
  turns: number;
  setup: string;
  /** Scripted beats in order; a beat is skipped when its requirements are unmet. */
  beats: Array<{ turn: number; eventId: string; when?: Requirement[] }>;
  /** Preparations the player starts with: chosen from the profile quiz, or a fixed list. */
  startingPreps: 'player_choice' | string[];
}

export interface EpilogueDef {
  id: string;
  personal: PersonalOutcome;
  society: SocietyOutcome;
  title: string;
  body: string;
}

export type PersonalOutcome = 'thriving' | 'holding' | 'strained' | 'overwhelmed';
export type SocietyOutcome = 'course_corrected' | 'muddling' | 'drifting' | 'cliff';

export interface CodexEntry {
  id: string;                 // usually the scenario id
  title: string;
  summary: string;
  /** Real-world research estimates, shown as data. Not the game's dice. */
  realWorldLikelihood: Array<{
    outcome: string;
    byYear: number;
    world: WorldId | 'unconditional';
    term: string;             // estimative term, e.g. 'likely'
    range: [number, number];  // low, high
  }>;
  precursors: Array<{ date: string; title: string; sourceIds: string[] }>;
  preparedness: string[];
  sourceIds: string[];
}

export interface SourceRef {
  id: string;
  title: string;
  publisher?: string;
  date?: string;
  url?: string;
}

export interface Tuning {
  turns: number;                       // campaign length; default 20
  startDate: string;                   // 'YYYY-MM', e.g. '2027-01'
  monthsPerTurn: number;               // default 6
  startingMeters: Record<MeterId, number>;
  startingMoney: Record<PlayerProfile['finances'], number>;
  incomePerTurn: Record<PlayerProfile['finances'], number>; // discretionary money per turn
  timePerTurn: number;                 // discretionary hours per turn
  /** How one point of damage on a channel lands on meters and resources. */
  channelToMeters: Record<ChannelId, MeterMap & ResourceMap>;
  /** Profile multipliers applied to every event, e.g. high-rise housing raises 'utilities'. */
  profileExposure: Array<{ factor: ProfileFactor; channels: ChannelMap }>;
  damageScale: number;
  maxProtection: number;               // cap on combined protection per channel, e.g. 0.85
  maxEventsPerTurn: number;            // extra escalations wait for the next turn
  societyStart: number;                // 0..100
  societyDecayPerTurn: number;         // public attention fades
  societyEscalationDamping: number;    // share of escalation removed at society = 100 and sensitivity = 1
  signalsPerTurn: number;
  /** Share of income spent on preparations, averaged over recent turns, above which stress and isolation costs apply. */
  overprepShare: number;
  meterRecoveryPerTurn: MeterMap;      // drift back toward baseline when nothing is hurting
}

/* ------------------------------------------------------------------ */
/* Game state                                                          */
/* ------------------------------------------------------------------ */

export interface GameOptions {
  mode: 'campaign' | 'drill';
  drillId?: string;
  intensity: 'gentle' | 'standard';
  /** 'epilogue': reaching a cliff level ends the run with a calm, non-graphic epilogue. */
  cliff: 'off' | 'epilogue';
  forcedWorld?: WorldId;               // tests and classroom use
}

export interface OwnedPrep {
  prepId: string;
  acquiredTurn: number;
  expiresTurn?: number;
}

export interface FeedItem {
  id: string;                          // instance id
  signalId: string;
  turn: number;
  headline: string;
  body?: string;
  verified: boolean;
  revealedKind?: SignalDef['kind'];    // present only after verification
}

export interface PendingEvent {
  instanceId: string;
  eventId: string;
  turn: number;
  /** Damage per channel after exposure and protection, before the player's choice. */
  projectedDamage: ChannelMap;
}

export interface OngoingEffect {
  instanceId: string;
  eventId: string;
  channels: ChannelMap;                // damage applied at the start of each remaining turn
  turnsLeft: number;
}

export interface LogEntry {
  turn: number;
  kind: 'prep' | 'drop' | 'lapse' | 'expire' | 'verify' | 'event' | 'choice' | 'belief' | 'system';
  text: string;
  refs?: string[];
}

export interface GameState {
  contractVersion: string;
  contentId: string;
  contentVersion: string;
  seed: string;
  /** Independent PRNG streams so that player choices never change which world events occur. */
  rng: { world: number[]; feed: number[]; choices: number[] };
  options: GameOptions;
  profile: PlayerProfile;
  turn: number;                        // 0-based
  phase: 'planning' | 'event' | 'ended';
  meters: Record<MeterId, number>;
  resources: Record<ResourceId, number>;
  incomePerTurn: number;
  incomeModifiers: Array<{ delta: number; turnsLeft: number }>;
  prepSpendHistory: number[];          // money spent on preparations, per turn
  owned: OwnedPrep[];
  feed: FeedItem[];
  queue: PendingEvent[];               // events awaiting a choice this turn, in order
  ongoing: OngoingEffect[];
  /** Every event that fired, with the damage actually taken after protection and the player's choice. */
  firedEvents: Array<{ turn: number; eventId: string; instanceId: string; choiceId?: string; damage?: ChannelMap }>;
  belief?: Record<WorldId, number>;    // player's current forecast of the hidden world, sums to 1
  beliefHistory: Array<{ turn: number; belief: Record<WorldId, number> }>;
  hidden: {
    world: WorldId;
    trackLevels: Record<string, Severity>;
    society: number;                   // 0..100
  };
  flags: Record<string, boolean | number | string>;
  log: LogEntry[];
  ending?: { personal: PersonalOutcome; society: SocietyOutcome; epilogueId: string };
}

/** Everything the UI may show. Never contains `hidden` or anything derived from it before the end. */
export interface PlayerView {
  turn: number;
  turnsTotal: number;
  date: string;                        // 'YYYY-MM'; the frontend formats it for the locale
  phase: GameState['phase'];
  profile: PlayerProfile;
  meters: Record<MeterId, number>;
  resources: Record<ResourceId, number>;
  incomePerTurn: number;
  /** For the shelter illustration: what is in each layer and how complete it is (0..1). */
  shelter: Record<LayerId, { owned: OwnedPrep[]; strength: number }>;
  protection: Record<ChannelId, number>; // combined 0..1 per channel
  exposure: Record<ChannelId, number>;   // profile multipliers: "your weak spots"
  feed: FeedItem[];
  pending?: {
    instanceId: string;
    event: Pick<EventDef, 'id' | 'title' | 'body' | 'level' | 'trackId' | 'contentWarnings' | 'codexId'>;
    projectedDamage: ChannelMap;
    choices: Array<{ id: string; label: string; available: boolean; unmetReason?: string; cost?: ResourceMap }>;
  };
  lastResolution?: {
    eventId: string;
    choiceId: string;
    outcome: string;
    lesson: string;
    deltas: MeterMap & ResourceMap;
  };
  /** Highest level the public has seen on each track (fired events only). */
  publicSeverity: Record<string, Severity>;
  /** Coarse public mood about AI risk. Derived from fired events, not from the hidden number. */
  publicConcern: 'low' | 'medium' | 'high';
  shop: Array<{ prepId: string; owned: boolean; affordable: boolean; unmetReason?: string }>;
  belief?: Record<WorldId, number>;
  log: LogEntry[];
  ending?: GameState['ending'];
}

/* ------------------------------------------------------------------ */
/* Actions and results                                                 */
/* ------------------------------------------------------------------ */

export type Action =
  | { type: 'BUY_PREP'; prepId: string }
  | { type: 'DROP_PREP'; prepId: string }
  | { type: 'VERIFY_SIGNAL'; feedItemId: string }
  | { type: 'SET_BELIEF'; belief: Record<WorldId, number> }
  | { type: 'CHOOSE'; instanceId: string; choiceId: string }
  | { type: 'END_TURN' };

export type EngineEvent =
  | { type: 'prepAcquired'; prepId: string }
  | { type: 'prepDropped'; prepId: string }
  | { type: 'prepLapsed'; prepId: string }
  | { type: 'prepExpired'; prepId: string }
  | { type: 'signalVerified'; feedItemId: string; kind: SignalDef['kind'] }
  | { type: 'eventStarted'; instanceId: string; eventId: string; level: Severity }
  | { type: 'eventResolved'; instanceId: string; choiceId: string; deltas: MeterMap & ResourceMap }
  | { type: 'turnAdvanced'; turn: number; date: string }
  | { type: 'gameEnded'; personal: PersonalOutcome; society: SocietyOutcome };

export interface EngineError {
  code: 'ILLEGAL_ACTION' | 'UNKNOWN_ID' | 'INSUFFICIENT_RESOURCES' | 'WRONG_PHASE' | 'CONTENT_INVALID';
  message: string;
}

/** On error, `state` is the unchanged input state. */
export interface StepResult {
  state: GameState;
  events: EngineEvent[];
  error?: EngineError;
}

export interface Debrief {
  world: WorldId;
  trackLevels: Record<string, Severity>;
  society: number;
  timeline: Array<{
    turn: number;
    date: string;
    eventId: string;
    level: Severity;
    damageTaken: ChannelMap;
    damageAvoided: ChannelMap;         // compared with the shadow run
  }>;
  /** The same fired events applied to a player with no preparations and default choices. */
  shadowRun: { meters: Record<MeterId, number>; resources: Record<ResourceId, number>; personal: PersonalOutcome };
  calibration?: { brierScore: number; forecastsMade: number };
  mostValuablePreps: Array<{ prepId: string; damageAvoided: number }>;
  overprep?: { averageShare: number; note: string };
}

export interface PersonalPlan {
  generatedFor: PlayerProfile;
  sections: Array<{
    layer: LayerId;
    items: Array<{
      prepId: string;
      title: string;
      why: string;                     // tied to the player's exposures
      costRange?: string;
      effort: 'minutes' | 'hours' | 'days';
      done: boolean;                   // held at the end of the game
      sourceIds: string[];
    }>;
  }>;
  thisWeek: string[];                  // 3 prep ids: free or low cost, high value for this profile
  disclaimer: string;
}

/* ------------------------------------------------------------------ */
/* Engine API (implemented by /engine)                                 */
/* ------------------------------------------------------------------ */

export interface Engine {
  /** Every reference resolves, priors sum to 1, every event has an always-available choice, etc. */
  validateContent(content: ContentPack): EngineError[];
  newGame(content: ContentPack, profile: PlayerProfile, options: GameOptions, seed: string): GameState;
  /** Pure: never mutates `state`. */
  step(content: ContentPack, state: GameState, action: Action): StepResult;
  view(content: ContentPack, state: GameState): PlayerView;
  legalActions(content: ContentPack, state: GameState): Action[];
  /** Only after phase === 'ended'. Reveals the hidden world. */
  debrief(content: ContentPack, state: GameState): Debrief;
  plan(content: ContentPack, state: GameState): PersonalPlan;
  serialize(state: GameState): string;
  deserialize(raw: string): GameState;
}
