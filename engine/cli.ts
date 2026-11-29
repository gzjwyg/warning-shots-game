import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { engine } from './src';
import { pack, defaultProfile, defaultLoadout, defaultSeed } from '../content/demo/pack';
import type { Loadout, PlayerProfile } from '../schema/game-contract';

const [mode, ...args] = process.argv.slice(2);
const { values } = parseArgs({
  args,
  options: {
    profile: { type: 'string' },
    loadout: { type: 'string' },
    scenario: { type: 'string' },
    seed: { type: 'string' },
    runs: { type: 'string' },
  },
});
const json = <T>(path: string | undefined, fallback: T): T =>
  path ? JSON.parse(readFileSync(path, 'utf8')) : fallback;
const profile = json<PlayerProfile>(values.profile, defaultProfile),
  loadout = json<Loadout>(values.loadout, defaultLoadout);
const seed = values.seed ?? defaultSeed;
if (mode === 'stress') {
  const report = engine.stressTest(pack, profile, loadout, {}, { runs: Number(values.runs ?? 500), seed });
  console.log(JSON.stringify(report, null, 2));
} else if (mode === 'sim') {
  const r = engine.simulate(pack, {
    profile,
    loadout,
    strategy: {},
    scenario:
      values.scenario === 'random'
        ? { random: true }
        : { scenarioId: values.scenario ?? pack.scenarios[0].id },
    seed,
  });
  console.log(r.instance.scenarioId, '·', r.instance.seed);
  for (const d of r.days)
    console.log(
      'Day',
      d.day,
      '|',
      d.entries
        .map((e) => e.code + (e.amount === undefined ? '' : ' ' + Number(e.amount.toFixed(1))))
        .join(' · '),
    );
  console.log(
    r.outcome,
    '|',
    r.selfSufficientDays,
    '/',
    r.instance.durationDays,
    'days',
    r.firstFailure ?? '',
  );
} else throw new Error('Expected sim or stress');
