import { describe, expect, it } from 'vitest';
import { pack, defaultLoadout, defaultProfile, defaultSeed } from '../../content/demo/pack';
import { bookshelf, references, localize, safeWebUrl } from '../../content/demo/catalog';
import { engine } from '../src';
import type { ContentPack, PlayerProfile, RunRequest } from '../../schema/game-contract';

function request(
  items: Record<string, number> = defaultLoadout.items,
  profile: PlayerProfile = defaultProfile,
  scenarioId = 'SCN-grid-down',
): RunRequest {
  return {
    profile: structuredClone(profile),
    loadout: { items: { ...items } },
    strategy: {},
    seed: defaultSeed,
    scenario: { scenarioId },
  };
}
const water = 'ITEM-bottled-water-case',
  food = 'ITEM-pantry-pair',
  bank = 'ITEM-power-bank-70wh',
  radio = 'ITEM-crank-radio';
describe('playable pack and catalogs', () => {
  it('matches the existing contract and resolves all content IDs', () =>
    expect(engine.validateContent(pack)).toEqual([]));
  it('rejects duplicate, dangling, invalid timeline and missing standard data', () => {
    const p = structuredClone(pack) as ContentPack;
    p.items.push(p.items[0]);
    p.scenarios[0].timeline[0].from = 99;
    p.scenarios[0].randomEventIds.push('missing');
    p.standards.kcalPerDay.adult = 0;
    p.events[0].mitigatedBy!.push({
      strategy: { strategyId: 'STRAT-info', optionId: 'missing' },
      effects: [],
    });
    expect(engine.validateContent(p).length).toBeGreaterThanOrEqual(5);
  });
  it('keeps both requested originals, classifications and linked scenarios', () => {
    expect(
      references.filter((r) => r.kind === 'opinion').map((r) => [r.author, r.publisher, r.date]),
    ).toEqual([
      ['BDN', 'Future Sonder', '2026-07-25'],
      ['jefftk', 'LessWrong', '2026-09-03'],
    ]);
    for (const r of references)
      expect(r.scenarios.every((id) => pack.scenarios.some((s) => s.id === id))).toBe(true);
    expect(bookshelf.map((b) => b.medium)).toEqual(['paper', 'ebook']);
    expect(localize(bookshelf[0].contents, 'en').language).toBe('zh-CN');
    expect(safeWebUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeWebUrl('https://example.org/article')).toBe('https://example.org/article');
  });
});
describe('planner and deterministic day model', () => {
  it('computes a two-adult initial plan by hand', () => {
    const r = request();
    const planned = engine.checkPlan(pack, r.profile, r.loadout, r.strategy),
      c = engine.coverage(pack, r.profile, r.loadout, r.strategy);
    expect([planned.cost, planned.volumeL]).toEqual([46, 17.5]);
    expect(c.dailyNeed.water).toBe(8);
    expect([c.days.water, c.days.food, c.days.power]).toEqual([1.5, 1, 1.75]);
  });
  it('reports both hard limits and excludes indoor solar yield', () => {
    const r = request({ [water]: 9, 'ITEM-solar-panel-100w': 1 });
    const warnings = engine.checkPlan(pack, r.profile, r.loadout, r.strategy).warnings.map((w) => w.code);
    expect(warnings).toEqual(expect.arrayContaining(['OVER_BUDGET', 'OVER_STORAGE', 'REQUIREMENT_UNMET']));
    expect(engine.coverage(pack, r.profile, r.loadout, {}).sustained).not.toContain('power');
    expect(engine.simulate(pack, r).days[0].met.power).toBe(0);
    r.profile.home.outdoor = ['balcony'];
    expect(engine.simulate(pack, r).days[0].met.power).toBe(1);
  });
  it('keeps low-floor taps available and applies upstairs pressure loss', () => {
    const low = structuredClone(defaultProfile);
    low.home.floor = 2;
    low.home.type = 'apartment_low_rise';
    expect(engine.simulate(pack, request({}, low)).days[0].met.water).toBe(1);
    const high = engine.simulate(pack, request({}));
    expect(high.firstFailure).toMatchObject({ day: 2, need: 'water' });
    expect(high.selfSufficientDays).toBe(1);
  });
  it('allocates spending and information according to the disrupted service', () => {
    const no = engine.simulate(pack, request({}, defaultProfile, 'SCN-frozen-payments'));
    const cash = engine.simulate(
      pack,
      request({ 'ITEM-cash-envelope': 1 }, defaultProfile, 'SCN-frozen-payments'),
    );
    expect(no.days[0].met.food).toBe(0);
    expect(cash.days[0].met.food).toBeGreaterThan(0);
    expect(cash.days[0].entries.some((e) => e.code === 'CASH_SPENT')).toBe(true);
    expect(engine.simulate(pack, request({ [radio]: 1 })).days[1].met.information).toBe(1);
  });
  it('keeps request and pack immutable, replays the same event calendar after restocking', () => {
    const r = request(),
      before = structuredClone(r),
      src = structuredClone(pack);
    const result = engine.simulate(pack, r);
    expect(engine.simulate(pack, r)).toEqual(result);
    expect(engine.simulate(pack, request({ [water]: 2 })).instance).toEqual(result.instance);
    expect(r).toEqual(before);
    expect(pack).toEqual(src);
  });
  it('improves the starter on the same seed and returns a feasible shopping suggestion', () => {
    const r = request(),
      first = engine.simulate(pack, r),
      suggestions = engine.suggest(pack, r, r.profile.budget - first.spend);
    expect(first.outcome).toBe('needed_help');
    expect(first.firstFailure).toMatchObject({ day: 3, need: 'food' });
    expect(suggestions[0]).toMatchObject({ itemId: food, quantity: 2, daysGained: 1 });
    r.loadout.items[food] += 2;
    expect(engine.simulate(pack, r).selfSufficientDays).toBe(3);
    expect(engine.suggest(pack, request({}), 100)[0].itemId).toBe(water);
    expect(engine.suggest(pack, r, 0)).toEqual([]);
  });
  it('models a comfortable run with enough budget, space and supplies', () => {
    const r = request({ [water]: 2, [food]: 3, [bank]: 2, [radio]: 1, 'ITEM-hygiene-pack': 1 });
    r.profile.budget = 150;
    expect(engine.checkPlan(pack, r.profile, r.loadout, {}).warnings).toEqual([]);
    expect(engine.simulate(pack, r).outcome).toBe('comfortable');
  });
  it('keeps stocks, need shares and household scores bounded over varied plans', () => {
    for (let i = 0; i < 36; i++) {
      const r = request({ [water]: i % 4, [food]: i % 3, [bank]: i % 2 });
      r.seed = String(i);
      const base = engine.simulate(pack, r);
      for (const d of base.days) {
        for (const v of Object.values(d.met))
          if (v !== null) {
            expect(v).toBeGreaterThanOrEqual(0);
            expect(v).toBeLessThanOrEqual(1);
          }
        for (const v of Object.values(d.daysLeft)) expect(v).toBeGreaterThanOrEqual(0);
        for (const v of Object.values(d.household)) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(100);
        }
      }
      for (const n of Object.values(base.leftover)) expect(n).toBeGreaterThanOrEqual(0);
      r.loadout.items[water]++;
      expect(engine.simulate(pack, r).selfSufficientDays).toBeGreaterThanOrEqual(base.selfSufficientDays);
    }
  });
  it('can replay a random draw explicitly with the same event and duration streams', () => {
    const r = request();
    r.scenario = { random: true };
    for (const seed of ['a', 'b', 'c', 'd']) {
      r.seed = seed;
      const a = engine.rollScenario(pack, r);
      const b = engine.rollScenario(pack, {
        ...r,
        scenario: { scenarioId: a.scenarioId, variantId: a.variantId },
      });
      expect(b.days).toEqual(a.days);
    }
  });
  it('runs deterministic stress reports and clamps rotation dates at month ends', () => {
    const r = request(),
      opts = { runs: 50, seed: 'repeat' };
    const report = engine.stressTest(pack, r.profile, r.loadout, {}, opts);
    expect(engine.stressTest(pack, r.profile, r.loadout, {}, opts)).toEqual(report);
    expect(Object.values(report.outcomes).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    const variant = structuredClone(pack);
    variant.items[0].shelfLifeMonths = 1;
    const list = engine.shoppingList(variant, r.profile, r.loadout, '2028-01-31');
    expect(list.total).toBe(46);
    expect(list.rotation[0].replaceBy).toBe('2028-02-29');
  });
});
