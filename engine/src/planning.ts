import type {
  ContentPack,
  Coverage,
  ItemCategory,
  ItemDef,
  Loadout,
  NeedId,
  PlanCheck,
  PlayerProfile,
  StrategyChoice,
  StrategyEffect,
  Weather,
} from '../../schema/game-contract';

export const needs: NeedId[] = [
  'water',
  'food',
  'power',
  'information',
  'sanitation',
  'cash',
  'air',
  'thermal',
  'medical',
];
export const categories: ItemCategory[] = [
  'water_storage',
  'water_treatment',
  'food',
  'cooking',
  'power',
  'light',
  'thermal',
  'air',
  'medical',
  'sanitation',
  'comms',
  'cash_docs',
  'tools_safety',
  'comfort',
];
export function needMap<T>(value: (need: NeedId) => T): Record<NeedId, T> {
  return Object.fromEntries(needs.map((n) => [n, value(n)])) as Record<NeedId, T>;
}
export const total = <T>(rows: T[], value: (row: T) => number) =>
  rows.reduce((n, row) => n + value(row), 0);
export const bounded = (n: number, max = 1) => Math.min(max, Math.max(0, n));
export type Supply = { item: ItemDef; qty: number };
export function supplies(pack: ContentPack, load: Loadout): Supply[] {
  return pack.items.flatMap((item) => {
    const qty = load.items[item.id];
    return Number.isSafeInteger(qty) && qty > 0 ? [{ item, qty }] : [];
  });
}
export function price(pack: ContentPack, profile: PlayerProfile, item: ItemDef) {
  const region = pack.regions.find((r) => r.id === profile.region);
  if (!region) throw new RangeError('UNKNOWN_ID: region');
  return region.priceOverrides?.[item.id] ?? item.price * region.priceMultiplier;
}
export function strategyEffects(pack: ContentPack, choice: StrategyChoice): StrategyEffect[] {
  return pack.strategies.flatMap(
    (s) => s.options.find((o) => o.id === (choice[s.id] ?? s.defaultOption))?.effects ?? [],
  );
}
export function effect<K extends StrategyEffect['kind']>(list: StrategyEffect[], kind: K) {
  return list.find((e): e is Extract<StrategyEffect, { kind: K }> => e.kind === kind);
}
export function eligible(item: ItemDef, p: PlayerProfile) {
  return (item.requires ?? []).every((r) => {
    if (r === 'own_home') return p.home.tenure === 'own';
    if (['balcony_or_yard_or_roof', 'outdoor_space', 'ventilated_outdoors'].includes(r))
      return p.home.outdoor.length > 0;
    return true;
  });
}
type NumericProvision = {
  [K in keyof ItemDef['provides']]-?: NonNullable<ItemDef['provides'][K]> extends number ? K : never;
}[keyof ItemDef['provides']];
export function provided(rows: Supply[], key: NumericProvision) {
  return total(rows, ({ item, qty }) => (item.provides[key] ?? 0) * qty);
}
export function dailyNeeds(
  pack: ContentPack,
  p: PlayerProfile,
  strategies: StrategyEffect[],
  supplyLost: boolean,
) {
  const s = pack.standards;
  const pets = p.pets.cats + p.pets.dogs + p.pets.other;
  const household = p.household;
  const waterEffect = effect(strategies, 'waterUseMultiplier');
  const waterFactor = waterEffect && (supplyLost || waterEffect.from === 'start') ? waterEffect.value : 1;
  const water = total(household, (m) => s.waterDrinkCookLPerDay[m.age] + s.waterHygieneLPerDay);
  const phones = household.filter((m) => !['infant', 'child'].includes(m.age)).length;
  const powered = household.filter((m) => m.needs.includes('powered_medical_device')).length;
  const cold = household.some((m) => m.needs.includes('refrigerated_medication'));
  const loads = {
    phones: phones * s.phoneWhPerPersonDay,
    light: s.lightingWhPerHouseholdDay,
    medical: powered * s.medicalDeviceWhPerDay,
    fridge: cold ? s.fridgeWhPerDay : 0,
    thermal: 0,
    air: 0,
  };
  const daily: Record<NeedId, number> = {
    water:
      (water * (p.climate === 'hot' ? s.waterHotClimateMultiplier : 1) + pets * s.petWaterLPerDay) *
      waterFactor,
    food:
      (total(household, (m) => s.kcalPerDay[m.age]) + pets * s.petKcalPerDay) *
      (effect(strategies, 'kcalMultiplier')?.value ?? 1),
    power: total(Object.values(loads), (n) => n),
    air: household.length,
    medical: household.filter((m) =>
      m.needs.some((n) => n === 'daily_medication' || n === 'refrigerated_medication'),
    ).length,
    thermal: 0,
    sanitation: household.length * s.sanitationBagsPerPersonDay,
    information: 1,
    cash: 0,
  };
  return { daily, loads };
}
export function solar(pack: ContentPack, p: PlayerProfile, rows: Supply[], sun: Weather['sun']) {
  return p.home.outdoor.length
    ? provided(
        rows.filter((r) => eligible(r.item, p)),
        'solarWp',
      ) * pack.standards.solarYieldWhPerWp[sun]
    : 0;
}
export function checkPlan(
  pack: ContentPack,
  p: PlayerProfile,
  load: Loadout,
  choices: StrategyChoice,
): PlanCheck {
  const rows = supplies(pack, load);
  const byCategory = Object.fromEntries(
    categories.map((c) => [c, { cost: 0, volumeL: 0 }]),
  ) as PlanCheck['byCategory'];
  const warnings: PlanCheck['warnings'] = [];
  let cost = 0,
    volumeL = 0,
    weightKg = 0;
  for (const { item, qty } of rows) {
    const amount = price(pack, p, item) * qty,
      volume = item.volumeL * qty;
    cost += amount;
    volumeL += volume;
    weightKg += item.weightKg * qty;
    byCategory[item.category].cost += amount;
    byCategory[item.category].volumeL += volume;
    if (!eligible(item, p)) warnings.push({ code: 'REQUIREMENT_UNMET', itemId: item.id });
    if (item.shelfLifeMonths != null && item.shelfLifeMonths < pack.tuning.planHorizonMonths)
      warnings.push({ code: 'EXPIRES_IN_HORIZON', itemId: item.id });
  }
  if (cost > p.budget) warnings.push({ code: 'OVER_BUDGET' });
  if (volumeL - p.storage.litres > 1e-8) warnings.push({ code: 'OVER_STORAGE' });
  if (!provided(rows, 'waterL')) {
    warnings.push({ code: 'NO_WATER_STORED' });
    if (provided(rows, 'treatL') && !rows.some((r) => r.item.provides.treats?.includes('chemicals')))
      warnings.push({ code: 'TREATMENT_MISSES_CHEMICALS' });
  }
  if (
    p.household.some((m) => m.needs.some((n) => n.includes('medication'))) &&
    !provided(rows, 'medicalDays')
  )
    warnings.push({ code: 'MEDICATION_NOT_COVERED' });
  if (
    p.household.some((m) => m.needs.includes('refrigerated_medication')) &&
    !provided(rows, 'coldStorageHours') &&
    provided(rows, 'energyWh') < pack.standards.fridgeWhPerDay
  )
    warnings.push({ code: 'COLD_CHAIN_GAP' });
  if (
    rows.some((r) => r.item.provides.needsCooking) &&
    !p.assets.includes('gas_stove') &&
    !provided(rows, 'fuelBurnHours')
  )
    warnings.push({ code: 'NEEDS_COOKING_WITHOUT_STOVE' });
  if (
    provided(rows, 'generatorW') &&
    (!p.home.outdoor.length ||
      effect(strategyEffects(pack, choices), 'generatorPlacement')?.value !== 'outdoors')
  )
    warnings.push({ code: 'GENERATOR_PLACEMENT_UNSAFE' });
  if (rows.some((r) => r.item.provides.mask) && p.household.some((m) => m.age === 'child'))
    warnings.push({ code: 'MASK_FIT_CHILDREN' });
  return { cost, budget: p.budget, volumeL, storageL: p.storage.litres, weightKg, byCategory, warnings };
}
export function coverage(
  pack: ContentPack,
  p: PlayerProfile,
  load: Loadout,
  choices: StrategyChoice,
): Coverage {
  const rows = supplies(pack, load);
  const { daily } = dailyNeeds(pack, p, strategyEffects(pack, choices), true);
  const totalStock: Record<NeedId, number> = {
    water: provided(rows, 'waterL'),
    food: provided(rows, 'kcal'),
    power: provided(rows, 'energyWh'),
    air: total(rows, (r) => (r.item.provides.mask?.personDays ?? 0) * r.qty),
    medical: provided(rows, 'medicalDays'),
    sanitation: provided(rows, 'sanitationPersonDays'),
    information: 0,
    thermal: 0,
    cash: provided(rows, 'cash'),
  };
  if (p.assets.includes('well_or_spring')) totalStock.water += provided(rows, 'treatL');
  const days = needMap((n) => (daily[n] > 0 ? totalStock[n] / daily[n] : null));
  const sustained: NeedId[] = [];
  if (solar(pack, p, rows, 'mixed') >= daily.power && daily.power > 0) sustained.push('power');
  if (rows.some((r) => r.item.provides.comms?.includes('broadcast_radio'))) sustained.push('information');
  const candidates = needs.filter((n) => days[n] != null && !sustained.includes(n));
  const limiting = candidates.reduce<NeedId>(
    (a, b) => ((days[b] ?? Infinity) < (days[a] ?? Infinity) ? b : a),
    candidates[0] ?? 'water',
  );
  return { days, sustained, limiting, targets: { ...pack.tuning.coverageTargetsDays }, dailyNeed: daily };
}
