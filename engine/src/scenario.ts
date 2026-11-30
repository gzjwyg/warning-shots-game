import type {
  ContentPack,
  RunRequest,
  ScenarioInstance,
  SystemId,
  SystemState,
} from '../../schema/game-contract';

import { randomStream } from './random';
import { sampleRange } from './seeded-time';
export { randomStream } from './random';

export const systems: SystemId[] = [
  'power',
  'water_supply',
  'water_safety',
  'stores',
  'card_payments',
  'telecom',
  'healthcare',
  'fuel',
  'air_quality',
  'information_quality',
  'public_order',
];
function weighted<T>(values: T[], weight: (v: T) => number, draw: () => number) {
  const sum = values.reduce((n, v) => n + weight(v), 0);
  if (!values.length || sum <= 0) throw new RangeError('CONTENT_INVALID: empty weighted pool');
  let point = draw() * sum;
  for (const v of values) {
    point -= weight(v);
    if (point < 0) return v;
  }
  return values[values.length - 1];
}
export function rollScenario(
  pack: ContentPack,
  req: Pick<RunRequest, 'profile' | 'seed' | 'scenario'>,
): ScenarioInstance {
  const draw = randomStream(req.seed + ':scenario'),
    events = randomStream(req.seed + ':events');
  const selection = req.scenario;
  const region = pack.regions.find((r) => r.id === req.profile.region);
  if (!region) throw new RangeError('UNKNOWN_ID: region');
  const world = 'random' in selection ? (selection.world ?? 'steady') : undefined;
  const options = pack.scenarios.filter((s) => region.scenarioIds.includes(s.id));
  const scenario =
    'random' in selection
      ? weighted(options, (s) => s.randomWeight[world ?? 'steady'], draw)
      : options.find((s) => s.id === selection.scenarioId);
  if (!scenario) throw new RangeError('UNKNOWN_ID: scenario');
  const variant =
    'variantId' in selection && selection.variantId
      ? scenario.variants.find((v) => v.id === selection.variantId)
      : weighted(scenario.variants, (v) => v.weight, randomStream(req.seed + ':variant'));
  if (!variant) throw new RangeError('UNKNOWN_ID: variant');
  const durationDays = Math.round(sampleRange(scenario.durationDays, randomStream(req.seed + ':duration')()));
  const days = Array.from({ length: durationDays }, (_, offset) => {
    const states = Object.fromEntries(systems.map((s) => [s, 'normal'])) as Record<SystemId, SystemState>;
    for (const phase of scenario.timeline)
      if (offset >= phase.from && (phase.to === 'end' || offset <= phase.to))
        states[phase.system] = phase.state;
    return { day: offset + 1, systems: states, eventIds: [] as string[] };
  });
  for (const e of scenario.scriptedEvents) {
    if (e.dayMin < durationDays)
      days[
        e.dayMin + Math.floor(events() * (Math.min(durationDays - 1, e.dayMax) - e.dayMin + 1))
      ].eventIds.push(e.eventId);
  }
  for (const day of days)
    for (const id of scenario.randomEventIds) {
      const event = pack.events.find((e) => e.id === id);
      if (event && events() < (event.probabilityPerDay ?? 0) && !day.eventIds.includes(id))
        day.eventIds.push(id);
    }
  return {
    scenarioId: scenario.id,
    variantId: variant.id,
    seed: req.seed,
    world,
    durationDays,
    weather: { ...variant.weather },
    days,
  };
}
