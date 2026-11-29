import type {
  Loadout,
  PlayerProfile,
  RunRequest,
  StrategyChoice,
  Outcome,
} from '../../schema/game-contract';
import { defaultLoadout, defaultProfile, defaultSeed, pack } from '../../content/demo/pack';
export type Phase = 'home' | 'profile' | 'plan' | 'scenario' | 'play' | 'report';
export interface Comparison {
  key: string;
  days: number;
  outcome: Outcome;
}
export interface Session {
  version: 1;
  phase: Phase;
  profile: PlayerProfile;
  loadout: Loadout;
  strategy: StrategyChoice;
  scenarioId: string;
  seed: string;
  day: number;
  previous: Comparison | null;
}
export const storageKey = 'warning-shots.qihe.v1';
export function fresh(): Session {
  return {
    version: 1,
    phase: 'home',
    profile: structuredClone(defaultProfile),
    loadout: structuredClone(defaultLoadout),
    strategy: {},
    scenarioId: pack.scenarios[0].id,
    seed: defaultSeed,
    day: 0,
    previous: null,
  };
}
const integer = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
export function restore(): Session {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return fresh();
    const v = JSON.parse(raw) as Session,
      p = v.profile;
    if (
      v.version !== 1 ||
      !['home', 'profile', 'plan', 'scenario', 'play', 'report'].includes(v.phase) ||
      typeof v.seed !== 'string' ||
      v.seed.length > 64
    )
      return fresh();
    if (v.scenarioId !== 'random' && !pack.scenarios.some((s) => s.id === v.scenarioId)) return fresh();
    if (
      !integer(v.day, 0, 100) ||
      p.region !== 'generic' ||
      !integer(p.budget, 1, 9999) ||
      !integer(p.storage.litres, 1, 9999) ||
      !integer(p.home.floor, 1, 60) ||
      !Array.isArray(p.household) ||
      !integer(p.household.length, 1, 6) ||
      !p.household.every((m) => m.age === 'adult' && Array.isArray(m.needs) && !m.needs.length) ||
      !Array.isArray(p.home.outdoor) ||
      !p.home.outdoor.every((x) => x === 'balcony')
    )
      return fresh();
    const saved = fresh();
    saved.profile = {
      ...saved.profile,
      budget: p.budget,
      household: p.household.map((_, i) => ({ id: 'p' + (i + 1), age: 'adult', needs: [] })),
      storage: {
        ...saved.profile.storage,
        litres: p.storage.litres,
        preset: pack.storagePresets.find((s) => s.litres === p.storage.litres)?.id,
      },
      home: {
        ...saved.profile.home,
        outdoor: p.home.outdoor.length ? ['balcony'] : [],
        floor: p.home.floor,
        type:
          p.home.floor! >= pack.standards.highRisePressureLossFloor
            ? 'apartment_high_rise'
            : 'apartment_low_rise',
      },
    };
    saved.loadout = { items: {} };
    for (const item of pack.items) {
      const qty = v.loadout.items[item.id];
      if (qty !== undefined) {
        if (!integer(qty, 0, item.maxPerHousehold ?? 100)) return fresh();
        if (qty) saved.loadout.items[item.id] = qty;
      }
    }
    for (const s of pack.strategies)
      if (s.options.some((o) => o.id === v.strategy?.[s.id])) saved.strategy[s.id] = v.strategy[s.id];
    const prior = v.previous;
    if (
      prior &&
      typeof prior.key === 'string' &&
      integer(prior.days, 0, 100) &&
      ['comfortable', 'got_through', 'hardship', 'needed_help', 'evacuated'].includes(prior.outcome)
    )
      saved.previous = prior;
    return { ...saved, phase: v.phase, seed: v.seed.trim() || defaultSeed, scenarioId: v.scenarioId, day: v.day };
  } catch {
    return fresh();
  }
}
export function save(session: Session) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(session));
  } catch {
    /* Unavailable storage leaves the in-memory session playable. */
  }
}
export function request(s: Session): RunRequest {
  return {
    profile: s.profile,
    loadout: s.loadout,
    strategy: s.strategy,
    seed: s.seed,
    scenario: s.scenarioId === 'random' ? { random: true } : { scenarioId: s.scenarioId },
  };
}
export const comparisonKey = (s: Session, resolvedId: string) =>
  JSON.stringify([resolvedId, s.seed, s.profile]);
