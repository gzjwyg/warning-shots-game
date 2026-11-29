import type {
  ContentPack,
  DayLog,
  LogCode,
  LogEntry,
  NeedId,
  Outcome,
  RunRequest,
  RunResult,
  ScenarioInstance,
  SimEffect,
} from '../../schema/game-contract';
import {
  bounded,
  checkPlan,
  dailyNeeds,
  effect,
  needMap,
  needs,
  price,
  provided,
  solar,
  strategyEffects,
  supplies,
  total,
} from './planning';

function take(stock: number, demand: number) {
  return Math.min(stock, Math.max(0, demand));
}
function share(amount: number, demand: number) {
  return demand > 0 ? bounded(amount / demand) : 1;
}
export const outcomeRank: Record<Outcome, number> = {
  needed_help: 0,
  evacuated: 1,
  hardship: 2,
  got_through: 3,
  comfortable: 4,
};

export function run(pack: ContentPack, req: RunRequest, instance: ScenarioInstance): RunResult {
  const { profile, strategy, loadout } = req,
    { standards: s, tuning: t } = pack;
  const rows = supplies(pack, loadout),
    strategies = strategyEffects(pack, strategy);
  const spend = checkPlan(pack, profile, loadout, strategy).cost;
  const scenario = pack.scenarios.find((v) => v.id === instance.scenarioId)!;
  const cap = provided(rows, 'energyWh');
  let water = provided(rows, 'waterL'),
    battery = cap,
    cash = provided(rows, 'cash');
  let card = Math.max(0, profile.budget - spend),
    food = provided(rows, 'kcal');
  let sanitation = provided(rows, 'sanitationPersonDays'),
    meds = provided(rows, 'medicalDays'),
    coldHours = provided(rows, 'coldStorageHours');
  const radio = rows.some((r) => r.item.provides.comms?.includes('broadcast_radio'));
  const readyKcal = provided(
    rows.filter((r) => !r.item.provides.needsCooking),
    'kcal',
  );
  let cookingStock = food - readyKcal;
  let fuel = provided(rows, 'fuelBurnHours');
  const treatment = rows
    .filter((r) => r.item.provides.treatL)
    .map((r) => ({ ...r, remaining: (r.item.provides.treatL ?? 0) * r.qty }));
  const masks = rows
    .filter((r) => r.item.provides.mask)
    .map((r) => ({ ...r, remaining: r.item.provides.mask!.personDays * r.qty }));
  const market = pack.items.filter((i) => (i.provides.kcal ?? 0) > 0 && !i.provides.needsCooking);
  const unitPrice = market.length
    ? Math.min(...market.map((i) => price(pack, profile, i) / i.provides.kcal!))
    : Infinity;
  const followInfo = effect(strategies, 'information')?.value === 'official_only';
  const coldNeeded = profile.household.some((m) => m.needs.includes('refrigerated_medication'));
  const leave = effect(strategies, 'evacuate')?.when;
  const days: DayLog[] = [],
    allTips = new Set<string>(),
    streak = needMap(() => 0);
  let firstFailure: RunResult['firstFailure'],
    evacuated = false,
    worst = 1,
    morale = 100,
    health = 100;
  let leftovers: RunResult['leftover'] = {},
    fridgeFraction = 0,
    fridgeAvailable = true;
  const timed: {
    starts: number;
    until: number;
    change: Extract<SimEffect, { kind: 'systemChange' | 'needSpike' }>;
  }[] = [];

  for (const schedule of instance.days) {
    const { day, eventIds } = schedule,
      systems = { ...schedule.systems };
    const entries: LogEntry[] = [],
      met = needMap<number | null>(() => null),
      tidbitIds: string[] = [];
    const log = (code: LogCode, need?: NeedId, amount?: number) => {
      entries.push({ code, need, amount });
    };
    const tip = (id: string) => {
      if (!allTips.has(id) && allTips.size < t.maxTidbitsPerRun && pack.tidbits.some((v) => v.id === id)) {
        allTips.add(id);
        tidbitIds.push(id);
      }
    };
    for (const eventId of eventIds) {
      const event = pack.events.find((e) => e.id === eventId);
      if (!event) continue;
      const mitigation = event.mitigatedBy?.find(
        (m) =>
          (!m.itemId || rows.some((r) => r.item.id === m.itemId)) &&
          (!m.itemCategory || rows.some((r) => r.item.category === m.itemCategory)) &&
          (!m.asset || profile.assets.includes(m.asset)) &&
          (!m.strategy ||
            (strategy[m.strategy.strategyId] ??
              pack.strategies.find((v) => v.id === m.strategy!.strategyId)?.defaultOption) ===
              m.strategy.optionId),
      );
      entries.push({ code: mitigation ? 'EVENT_MITIGATED' : 'EVENT', eventId });
      (event.tidbitIds ?? []).forEach(tip);
      for (const e of mitigation?.effects ?? event.effects) {
        if (e.kind === 'systemChange' || e.kind === 'needSpike')
          timed.push({ starts: day, until: day + e.days - 1, change: e });
        if (e.kind === 'morale') morale += e.delta;
        if (e.kind === 'health' && (!e.ages || profile.household.some((m) => e.ages!.includes(m.age))))
          health += e.delta;
        if (e.kind === 'cash') cash = Math.max(0, cash + e.delta);
        if (e.kind === 'risk') morale -= e.level;
        if (e.kind === 'consume') {
          const affected = rows.filter(
            (r) =>
              (!e.itemId || r.item.id === e.itemId) &&
              (!e.itemCategory || r.item.category === e.itemCategory),
          );
          if (affected.length) {
            water -= take(water, provided(affected, 'waterL') * bounded(e.share));
            const lostRaw = take(
              cookingStock,
              provided(
                affected.filter((r) => r.item.provides.needsCooking),
                'kcal',
              ) * bounded(e.share),
            );
            const lostReady = take(
              food - cookingStock,
              provided(
                affected.filter((r) => !r.item.provides.needsCooking),
                'kcal',
              ) * bounded(e.share),
            );
            cookingStock -= lostRaw;
            food -= lostRaw + lostReady;
            battery -= take(battery, provided(affected, 'energyWh') * bounded(e.share));
            sanitation -= take(sanitation, provided(affected, 'sanitationPersonDays') * bounded(e.share));
            cash -= take(cash, provided(affected, 'cash') * bounded(e.share));
          }
        }
      }
    }
    const active = timed.filter((e) => day >= e.starts && day <= e.until);
    for (const { change } of active)
      if (change.kind === 'systemChange') systems[change.system] = change.state;
    const previous = days.at(-1);
    if (previous)
      for (const key of Object.keys(systems) as (keyof typeof systems)[]) {
        if (systems[key] === 'normal' && previous.systems[key] !== 'normal')
          entries.push({ code: 'SYSTEM_RESTORED', system: key });
      }
    const grid = systems.power !== 'down';
    const highFloor =
      profile.home.type === 'apartment_high_rise' &&
      (profile.home.floor ?? 1) >= s.highRisePressureLossFloor;
    const tap = systems.water_supply !== 'down' && (grid || !highFloor);
    const { daily, loads } = dailyNeeds(pack, profile, strategies, !tap);
    for (const { change } of active)
      if (change.kind === 'needSpike') daily[change.need] *= change.multiplier;

    let waterServed = 0;
    if (tap && systems.water_safety === 'normal') {
      waterServed = daily.water;
      log('TAP_OK', 'water');
    } else {
      if (!tap) log('TAP_NO_PRESSURE', 'water');
      if (systems.water_safety === 'boil') log('TAP_UNSAFE_BOIL', 'water');
      if (systems.water_safety === 'chemical') log('TAP_UNSAFE_CHEMICAL', 'water');
      if (tap || profile.assets.includes('well_or_spring'))
        for (const filter of treatment) {
          const p = filter.item.provides;
          const works =
            systems.water_safety === 'chemical'
              ? p.treats?.includes('chemicals')
              : ['bacteria', 'protozoa', 'viruses'].every((h) => p.treats?.some((v) => v === h));
          if (!works || (p.needsFuelToTreat && !grid && !profile.assets.includes('gas_stove') && fuel <= 0))
            continue;
          const processed = take(
            Math.min(filter.remaining, (p.treatPerDayL ?? p.treatL ?? 0) * filter.qty),
            daily.water - waterServed,
          );
          filter.remaining -= processed;
          waterServed += processed;
          if (processed) log('WATER_TREATED', 'water', processed);
        }
      const stored = take(water, daily.water - waterServed);
      water -= stored;
      waterServed += stored;
      if (stored) log('WATER_FROM_STORAGE', 'water', stored);
      if (waterServed < daily.water)
        log(water === 0 ? 'WATER_RAN_OUT' : 'WATER_SHORT', 'water', daily.water - waterServed);
    }
    met.water = share(waterServed, daily.water);

    if (grid) {
      battery = cap;
      fridgeAvailable = true;
      fridgeFraction = 0;
    } else if (fridgeAvailable) {
      fridgeFraction =
        (s.fridgeSafeHoursWithoutPower +
          (profile.assets.includes('full_freezer') ? s.freezerSafeHoursWithoutPower : 0)) /
        24;
      fridgeAvailable = false;
    }
    const generation = grid ? 0 : solar(pack, profile, rows, instance.weather.sun);
    const priority = effect(strategies, 'powerPriority')?.order ?? [];
    const order = [...new Set([...priority, ...(Object.keys(loads) as (keyof typeof loads)[])])];
    let available = battery + generation;
    let servedPower = 0,
      phonePower = true,
      fridgePower = grid;
    const factor = daily.power / (total(Object.values(loads), (n) => n) || 1);
    for (const id of order) {
      const load = loads[id] * factor,
        supplied = grid ? load : take(available, load);
      if (!grid) available -= supplied;
      servedPower += supplied;
      if (id === 'phones') phonePower = supplied >= load && load > 0;
      if (id === 'fridge' && load > 0) fridgePower = supplied >= load;
    }
    if (!grid) {
      if (generation > 0) log('SOLAR_CHARGED', 'power', generation);
      const discharged = Math.max(0, battery - available);
      if (discharged) log('POWER_FROM_BATTERY', 'power', discharged);
      battery = bounded(available, cap);
    }
    met.power = share(servedPower, daily.power);
    if (met.power < 1) log('POWER_SHORT', 'power', daily.power - servedPower);

    const freshDays =
      !grid && effect(strategies, 'eatPerishablesFirst')?.value !== false ? take(fridgeFraction, 1) : 0;
    if (!grid) fridgeFraction = Math.max(0, fridgeFraction - 1);
    let eaten = freshDays * daily.food;
    if (eaten) log('FRIDGE_FOOD_EATEN', 'food', eaten);
    const prepared = take(food - cookingStock, daily.food - eaten);
    const canCook = grid || profile.assets.includes('gas_stove') || fuel >= 1;
    const cooked = canCook ? take(cookingStock, daily.food - eaten - prepared) : 0;
    if (cooked && !grid && !profile.assets.includes('gas_stove')) fuel -= 1;
    if (cookingStock && !canCook && prepared + eaten < daily.food) log('NO_WAY_TO_COOK', 'food');
    cookingStock -= cooked;
    food -= prepared + cooked;
    eaten += prepared + cooked;
    if (prepared + cooked) log('FOOD_FROM_STORAGE', 'food', prepared + cooked);
    if (eaten < daily.food && systems.stores !== 'down' && Number.isFinite(unitPrice)) {
      const cardsWork = systems.card_payments !== 'down';
      const funds = cash + (cardsWork ? card : 0);
      const scarce = systems.stores === 'degraded';
      const costPerKcal = unitPrice * (scarce ? t.stores.crisisPriceMultiplier : 1);
      const bought = Math.min(
        daily.food - eaten,
        scarce ? daily.food * t.stores.degradedDaysOfNeedPerTrip : daily.food,
        costPerKcal > 0 ? funds / costPerKcal : Infinity,
      );
      const cost = bought * costPerKcal,
        onCard = cardsWork ? take(card, cost) : 0;
      card -= onCard;
      cash = Math.max(0, cash - (cost - onCard));
      eaten += bought;
      if (bought > 0) {
        log('FOOD_BOUGHT', 'food', bought);
        if (cost > onCard) log('CASH_SPENT', 'cash', cost - onCard);
      }
      if (!cardsWork && eaten < daily.food && funds <= cost) {
        log('CANT_PAY', 'cash');
        met.cash = 0;
      }
    }
    met.food = share(eaten, daily.food);
    if (met.food < 1) log('FOOD_SHORT', 'food', daily.food - eaten);
    if (!tap || systems.water_supply === 'down') {
      const used = take(sanitation, daily.sanitation);
      sanitation -= used;
      met.sanitation = share(used, daily.sanitation);
      if (used) log('SANITATION_USED', 'sanitation', used);
      if (met.sanitation < 1) log('SANITATION_SHORT', 'sanitation');
    }
    const network = systems.telecom === 'normal' && phonePower;
    met.information = network || radio ? 1 : 0;
    if (!network) log(radio ? 'RADIO_INFO' : 'NO_INFORMATION', 'information');
    if (daily.medical) {
      const used = take(meds, daily.medical);
      meds -= used;
      met.medical = share(used, daily.medical);
      if (used) log('MEDS_TAKEN', 'medical', used);
      if (coldNeeded && !fridgePower) {
        met.medical = Math.min(met.medical, share(coldHours, 24));
        coldHours -= take(coldHours, 24);
        if (met.medical < 1) log('COLD_CHAIN_LOST', 'medical');
      }
      if (used < daily.medical) log('MEDS_SHORT', 'medical');
    }
    if (['smoke', 'pathogen', 'chemical'].includes(systems.air_quality)) {
      let covered = 0;
      for (const mask of masks) {
        if (!mask.item.provides.mask!.protects.some((v) => v === systems.air_quality)) continue;
        const used = take(mask.remaining, daily.air - covered);
        mask.remaining -= used;
        covered += used;
      }
      met.air = share(covered, daily.air);
      log(met.air >= 1 ? 'AIR_PROTECTED' : 'AIR_UNPROTECTED', 'air');
    }
    if (!grid && instance.weather.temperature !== 'mild') {
      const heat = instance.weather.temperature === 'heat';
      const sheltered = heat
        ? provided(rows, 'cooling') > 0
        : provided(rows, 'warmth') > 0 || ['gas', 'wood'].includes(profile.home.heating);
      met.thermal = sheltered ? 1 : 0;
      if (!sheltered) log(heat ? 'HEAT_STRESS' : 'COLD_STRESS', 'thermal');
    }
    const critical: Partial<Record<NeedId, number>> = {
      water: s.daysToCritical.water,
      food: s.daysToCritical.food,
      medical: s.daysToCritical.medication,
      thermal:
        instance.weather.temperature === 'heat'
          ? s.daysToCritical.heatWithoutCooling
          : s.daysToCritical.coldWithoutHeating,
    };
    for (const n of needs) {
      if (met[n] == null) {
        streak[n] = 0;
        continue;
      }
      worst = Math.min(worst, met[n]!);
      streak[n] = met[n]! < t.severeShortfallMet ? streak[n] + 1 : 0;
      if (!firstFailure && critical[n] && streak[n] >= critical[n]!) {
        firstFailure = {
          day,
          need: n,
          cause: entries.filter((e) => e.need === n).at(-1)?.code ?? 'NEED_CRITICAL',
        };
        log('NEED_CRITICAL', n);
      }
    }
    health = bounded(
      health -
        (1 - (met.food ?? 1)) * t.health.foodShort -
        (1 - (met.air ?? 1)) * t.health.airUnprotected -
        (1 - (met.sanitation ?? 1)) * t.health.sanitationShort -
        (1 - (met.thermal ?? 1)) * t.health.thermalStress,
      100,
    );
    const shortfalls = needs.filter((n) => met[n] != null && met[n]! < 1);
    const contact = effect(strategies, 'neighbours')?.level;
    morale = bounded(
      morale -
        shortfalls.length * t.morale.shortfall +
        provided(rows, 'morale') * t.morale.comfort +
        (contact && contact !== 'none' ? t.morale.neighbours : 0) +
        (followInfo && met.information ? t.morale.information : 0),
      100,
    );
    for (const note of pack.tidbits)
      if (
        note.triggers.some(
          (tr) =>
            (tr.kind === 'event' && eventIds.includes(tr.eventId)) ||
            (tr.kind === 'needShortfall' && shortfalls.includes(tr.need)) ||
            (tr.kind === 'scenarioStart' && day === 1 && (!tr.scenarioId || tr.scenarioId === scenario.id)),
        )
      )
        tip(note.id);
    leftovers = { water, food, power: battery, sanitation, cash, medical: meds };
    const daysLeft: DayLog['daysLeft'] = {};
    for (const n of needs) if (daily[n] > 0 && leftovers[n] != null) daysLeft[n] = leftovers[n]! / daily[n];
    if (leave === 'critical_need' && firstFailure) {
      log('EVACUATED');
      evacuated = true;
    }
    days.push({ day, systems, met, daysLeft, household: { health, morale }, entries, tidbitIds });
    if (evacuated) break;
  }
  const outcome: Outcome = evacuated
    ? 'evacuated'
    : firstFailure
      ? 'needed_help'
      : worst >= t.verdict.comfortableMinMet
        ? 'comfortable'
        : worst >= t.verdict.gotThroughMinMet
          ? 'got_through'
          : 'hardship';
  for (const note of pack.tidbits)
    if (
      allTips.size < t.maxTidbitsPerRun &&
      !allTips.has(note.id) &&
      note.triggers.some((tr) => tr.kind === 'outcome' && tr.outcome === outcome)
    ) {
      allTips.add(note.id);
      days.at(-1)?.tidbitIds.push(note.id);
    }
  return {
    instance,
    days,
    outcome,
    selfSufficientDays: firstFailure ? firstFailure.day - 1 : days.length,
    firstFailure,
    leftover: leftovers,
    spend,
    helpedMost: [],
    tidbitIds: [...allTips],
  };
}
