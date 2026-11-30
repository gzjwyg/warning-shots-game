import { CONTRACT_VERSION } from '../../schema/game-contract';
import type {
  ContentPack,
  Engine,
  EngineError,
  Loadout,
  Outcome,
  RunRequest,
  RunResult,
  StressReport,
  Suggestion,
} from '../../schema/game-contract';
import { autoPack, checkPlacements } from './inventory';
import { checkPlan, coverage, eligible, needMap, needs, price, supplies } from './planning';
import { rollScenario, systems } from './scenario';
import { outcomeRank, run } from './simulation';

export { autoPack, checkPlacements };
export type { GridCheck, GridPlacement, StorageCatalog, StorageContainer, StorageItem } from './inventory';
export { sampleMinute, sampleRange, scheduleEvents } from './seeded-time';
export type { TimeRange } from './seeded-time';

function validateContent(pack: ContentPack): EngineError[] {
  const errors: EngineError[] = [];
  const bad = (path: string, message: string) => errors.push({ code: 'CONTENT_INVALID', path, message });
  const checkIds = (list: { id: string }[], key: string) => {
    const ids = new Set<string>();
    for (const v of list) {
      if (!v.id || ids.has(v.id)) bad(key, 'Empty or duplicate ID');
      ids.add(v.id);
    }
    return ids;
  };
  const groups = {
    items: pack.items,
    regions: pack.regions,
    scenarios: pack.scenarios,
    events: pack.events,
    strategies: pack.strategies,
    tidbits: pack.tidbits,
    sources: pack.sources,
    storagePresets: pack.storagePresets,
    challenges: pack.challenges,
  };
  const ids = Object.fromEntries(Object.entries(groups).map(([k, values]) => [k, checkIds(values, k)]));
  const refs = (values: string[], key: string, from: string) => {
    for (const value of values) if (!ids[key].has(value)) bad(from, 'Unknown ' + key + ' ID ' + value);
  };
  if (
    pack.meta.contractVersion.split('.').slice(0, 2).join('.') !==
    CONTRACT_VERSION.split('.').slice(0, 2).join('.')
  )
    bad('meta.contractVersion', 'Incompatible contract');
  const positive = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0;
  for (const key of [
    'waterHygieneLPerDay',
    'waterHotClimateMultiplier',
    'phoneWhPerPersonDay',
    'lightingWhPerHouseholdDay',
    'highRisePressureLossFloor',
    'sanitationBagsPerPersonDay',
  ] as const)
    if (!positive(pack.standards?.[key])) bad('standards.' + key, 'Missing positive standard');
  for (const age of ['infant', 'child', 'teen', 'adult', 'older_adult'] as const) {
    if (
      !positive(pack.standards?.kcalPerDay?.[age]) ||
      !positive(pack.standards?.waterDrinkCookLPerDay?.[age])
    )
      bad('standards.' + age, 'Missing household standard');
  }
  for (const key of ['water', 'food', 'medication', 'heatWithoutCooling', 'coldWithoutHeating'] as const)
    if (!positive(pack.standards?.daysToCritical?.[key]))
      bad('standards.daysToCritical.' + key, 'Missing threshold');
  for (const region of pack.regions) refs(region.scenarioIds, 'scenarios', region.id);
  for (const item of pack.items) {
    if ([item.price, item.volumeL, item.weightKg].some((n) => !Number.isFinite(n) || n < 0))
      bad(item.id, 'Invalid item quantity');
    refs(item.sourceIds, 'sources', item.id);
    refs(item.tidbitIds ?? [], 'tidbits', item.id);
  }
  for (const d of pack.strategies)
    if (
      !d.options.some((o) => o.id === d.defaultOption) ||
      new Set(d.options.map((o) => o.id)).size !== d.options.length
    )
      bad(d.id, 'Invalid strategy options');
  for (const sc of pack.scenarios) {
    const { min, mode, max } = sc.durationDays;
    if (![min, mode, max].every(Number.isSafeInteger) || min < 1 || min > mode || mode > max)
      bad(sc.id, 'Invalid duration');
    if (!sc.variants.length || sc.variants.some((v) => !positive(v.weight)))
      bad(sc.id, 'Invalid variant weights');
    for (const phase of sc.timeline)
      if (
        !systems.includes(phase.system) ||
        !Number.isInteger(phase.from) ||
        phase.from < 0 ||
        phase.from >= max ||
        (phase.to !== 'end' && (!Number.isInteger(phase.to) || phase.to < phase.from))
      )
        bad(sc.id, 'Impossible timeline');
    for (const event of sc.scriptedEvents)
      if (event.dayMin < 0 || event.dayMin > event.dayMax || event.dayMin >= max)
        bad(sc.id, 'Impossible event window');
    refs([...sc.randomEventIds, ...sc.scriptedEvents.map((e) => e.eventId)], 'events', sc.id);
    refs(sc.tidbitIds, 'tidbits', sc.id);
    refs(sc.sourceIds, 'sources', sc.id);
  }
  for (const e of pack.events) {
    refs(e.tidbitIds ?? [], 'tidbits', e.id);
    for (const m of e.mitigatedBy ?? []) {
      if (m.itemId) refs([m.itemId], 'items', e.id);
      if (
        m.strategy &&
        !pack.strategies
          .find((s) => s.id === m.strategy!.strategyId)
          ?.options.some((o) => o.id === m.strategy!.optionId)
      )
        bad(e.id, 'Unknown strategy option');
    }
  }
  for (const tip of pack.tidbits) {
    refs(tip.sourceIds, 'sources', tip.id);
    for (const t of tip.triggers) {
      if (t.kind === 'event') refs([t.eventId], 'events', tip.id);
      if (t.kind === 'scenarioStart' && t.scenarioId) refs([t.scenarioId], 'scenarios', tip.id);
    }
  }
  return errors;
}
function withQuantity(req: RunRequest, id: string, qty: number): RunRequest {
  return { ...req, loadout: { items: { ...req.loadout.items, [id]: qty } } };
}
function loss(result: RunResult) {
  return result.days.reduce(
    (sum, day) => sum + needs.reduce((n, id) => n + (1 - (day.met[id] ?? 1)), 0),
    0,
  );
}
function simulate(pack: ContentPack, req: RunRequest): RunResult {
  const instance = rollScenario(pack, req),
    result = run(pack, req, instance);
  const rows = supplies(pack, req.loadout);
  result.helpedMost = [...new Set(rows.map((r) => r.item.category))]
    .map((category) => {
      const other: Loadout = {
        items: Object.fromEntries(
          rows.filter((r) => r.item.category !== category).map((r) => [r.item.id, r.qty]),
        ),
      };
      const without = run(pack, { ...req, loadout: other }, instance);
      return {
        category,
        daysGained: result.selfSufficientDays - without.selfSufficientDays,
        outcomeWithout: without.outcome,
      };
    })
    .sort(
      (a, b) =>
        b.daysGained - a.daysGained || outcomeRank[a.outcomeWithout] - outcomeRank[b.outcomeWithout],
    );
  return result;
}
const suggest: Engine['suggest'] = (pack, req, extraBudget) => {
  const plan = checkPlan(pack, req.profile, req.loadout, req.strategy),
    instance = rollScenario(pack, req);
  const original = run(pack, req, instance),
    baselineLoss = loss(original);
  const budget = Math.min(extraBudget, plan.budget - plan.cost),
    space = plan.storageL - plan.volumeL;
  const failedNeed = original.firstFailure?.need;
  const failedNeedLoss = (result: RunResult) =>
    failedNeed ? result.days.reduce((n, d) => n + 1 - (d.met[failedNeed] ?? 1), 0) : 0;
  const initialCriticalLoss = failedNeedLoss(original);
  const ranked: { value: Suggestion; rank: number; relief: number; criticalRelief: number }[] = [];
  for (const item of pack.items) {
    if (!eligible(item, req.profile)) continue;
    const owned = req.loadout.items[item.id] ?? 0,
      unit = price(pack, req.profile, item);
    const limit = Math.floor(
      Math.min(
        unit ? budget / unit : Infinity,
        item.volumeL ? space / item.volumeL : Infinity,
        (item.maxPerHousehold ?? Infinity) - owned,
      ),
    );
    const count = Number.isFinite(limit) ? limit : instance.durationDays;
    let best: (typeof ranked)[number] | undefined;
    for (let qty = 1; qty <= count; qty++) {
      const after = run(pack, withQuantity(req, item.id, owned + qty), instance);
      const rank = outcomeRank[after.outcome] - outcomeRank[original.outcome],
        daysGained = after.selfSufficientDays - original.selfSufficientDays,
        relief = baselineLoss - loss(after);
      if (rank <= 0 && daysGained <= 0 && relief <= 0) continue;
      if (
        !best ||
        rank > best.rank ||
        (rank === best.rank &&
          (daysGained > best.value.daysGained ||
            (daysGained === best.value.daysGained && relief > best.relief)))
      ) {
        best = {
          value: {
            itemId: item.id,
            quantity: qty,
            cost: unit * qty,
            volumeL: item.volumeL * qty,
            daysGained,
            outcomeAfter: after.outcome,
          },
          rank,
          relief,
          criticalRelief: initialCriticalLoss - failedNeedLoss(after),
        };
      }
    }
    if (best) ranked.push(best);
  }
  return ranked
    .sort(
      (a, b) =>
        b.rank - a.rank ||
        b.value.daysGained / (b.value.cost || 1) - a.value.daysGained / (a.value.cost || 1) ||
        b.criticalRelief - a.criticalRelief ||
        b.relief - a.relief ||
        a.value.cost - b.value.cost,
    )
    .slice(0, 5)
    .map((r) => r.value);
};
const stressTest: Engine['stressTest'] = (pack, profile, loadout, strategy, opts) => {
  if (!Number.isSafeInteger(opts.runs) || opts.runs < 1) throw new RangeError('Invalid run count');
  const outcomes: Record<Outcome, number> = {
    comfortable: 0,
    got_through: 0,
    hardship: 0,
    needed_help: 0,
    evacuated: 0,
  };
  const limitingNeeds = needMap(() => 0),
    durations: number[] = [],
    weakest: StressReport['weakest'] = [];
  let failed = 0;
  for (let i = 0; i < opts.runs; i++) {
    const seed = opts.seed + ':' + i,
      req = { profile, loadout, strategy, seed, scenario: { random: true as const, world: opts.world } };
    const instance = rollScenario(pack, req),
      result = run(pack, req, instance);
    outcomes[result.outcome]++;
    durations.push(result.selfSufficientDays);
    if (result.firstFailure) {
      failed++;
      limitingNeeds[result.firstFailure.need]++;
    }
    weakest.push({
      scenarioId: instance.scenarioId,
      variantId: instance.variantId,
      seed,
      outcome: result.outcome,
      firstFailure: result.firstFailure,
    });
  }
  durations.sort((a, b) => a - b);
  const mid = (durations.length - 1) / 2;
  weakest.sort(
    (a, b) =>
      outcomeRank[a.outcome] - outcomeRank[b.outcome] ||
      (a.firstFailure?.day ?? Infinity) - (b.firstFailure?.day ?? Infinity),
  );
  for (const k of Object.keys(outcomes) as Outcome[]) outcomes[k] /= opts.runs;
  for (const n of needs) limitingNeeds[n] = failed ? limitingNeeds[n] / failed : 0;
  return {
    ...opts,
    outcomes,
    limitingNeeds,
    weakest: weakest.slice(0, 5),
    medianSelfSufficientDays: (durations[Math.floor(mid)] + durations[Math.ceil(mid)]) / 2,
  };
};
const shoppingList: Engine['shoppingList'] = (pack, profile, loadout, today) => {
  const rows = supplies(pack, loadout),
    region = pack.regions.find((r) => r.id === profile.region);
  if (!region) throw new RangeError('UNKNOWN_ID: region');
  const lines = rows.map(({ item, qty }) => ({
    itemId: item.id,
    name: item.name,
    quantity: qty,
    unitPrice: price(pack, profile, item),
    total: price(pack, profile, item) * qty,
  }));
  const rotation = rows.flatMap(({ item }) => {
    if (item.shelfLifeMonths == null) return [];
    const date = new Date(today + 'T00:00:00Z'),
      day = date.getUTCDate();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + item.shelfLifeMonths + 1);
    date.setUTCDate(0);
    date.setUTCDate(Math.min(day, date.getUTCDate()));
    return [{ itemId: item.id, replaceBy: date.toISOString().slice(0, 10) }];
  });
  return {
    region: region.id,
    currency: region.currency,
    lines,
    total: lines.reduce((n, l) => n + l.total, 0),
    rotation,
    disclaimer: pack.meta.disclaimer,
  };
};
export const engine: Engine & { checkPlacements: typeof checkPlacements; autoPack: typeof autoPack } = {
  checkPlacements,
  autoPack,
  validateContent,
  checkPlan,
  coverage,
  rollScenario,
  simulate,
  suggest,
  stressTest,
  shoppingList,
};
