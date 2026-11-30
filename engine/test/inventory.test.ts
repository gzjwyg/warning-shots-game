import { describe, expect, it } from 'vitest';
import { engine } from '../src';
import type { GridPlacement, StorageCatalog, StorageContainer, StorageItem } from '../src/inventory';
import { packingFixture, packingHousehold } from '../fixtures/m1-provisional';
import { defaultLoadout, defaultProfile, pack } from '../../content/demo/pack';

const profile = { home: { type: 'apartment_high_rise' as const, homeId: 'flat' } };
const shelf = (overrides: Partial<StorageContainer> = {}): StorageContainer => ({
  id: 'shelf',
  cols: 4,
  rows: 3,
  accepts: ['general'],
  ...overrides,
});
const cargo = (overrides: Partial<StorageItem> = {}): StorageItem => ({
  id: 'box',
  weightKg: 1,
  footprint: { w: 1, h: 1 },
  ...overrides,
});
const catalog = (items: StorageItem[], containers = [shelf()]): StorageCatalog => ({
  items,
  homes: [{ id: 'flat', containers }],
});
const place = (id: string, extra: Partial<GridPlacement> = {}): GridPlacement => ({
  instanceId: id,
  itemId: 'box',
  containerId: 'shelf',
  x: 0,
  y: 0,
  rotated: false,
  ...extra,
});
const check = (
  content: StorageCatalog,
  placements: GridPlacement[],
  items: Record<string, number> = { box: 1 },
) => engine.checkPlacements(content, profile, { items, placements });

describe('manual placement', () => {
  it('distinguishes a v0.2 litre-only loadout from an opened but empty grid', () => {
    expect(engine.checkPlacements(pack, defaultProfile, defaultLoadout)).toEqual({
      ok: true,
      issues: [],
      usage: {},
      unplaced: [],
    });
    expect(engine.autoPack(pack, defaultProfile, defaultLoadout, 'x')).toEqual([]);
    const result = check(catalog([cargo()]), []);
    expect(result.ok).toBe(false);
    expect(result.unplaced).toEqual([{ itemId: 'box', units: 1 }]);
    expect(result.usage.shelf).toEqual({ cells: 0, capacity: 12, kg: 0 });
    expect(engine.checkPlan(pack, defaultProfile, defaultLoadout, {}).cost).toBe(46);
  });
  it('counts only accepted placements; overlap or a bad ghost cannot displace earlier stock', () => {
    const c = catalog([cargo({ footprint: { w: 2, h: 1, stack: 2 } })]);
    const result = check(c, [place('a', { units: 2 }), place('b', { x: 1 }), place('c', { x: 2 })], {
      box: 4,
    });
    expect(result.issues).toContainEqual({
      code: 'OVERLAP',
      instanceId: 'b',
      itemId: 'box',
      containerId: 'shelf',
    });
    expect(result.unplaced).toEqual([{ itemId: 'box', units: 1 }]);
    expect(result.usage.shelf).toMatchObject({ cells: 4, kg: 3 });
  });
  it('allows touching edges, and containers have independent cell coordinates', () => {
    const c = catalog([cargo()], [shelf(), shelf({ id: 'other' })]);
    const result = check(c, [place('a'), place('b', { x: 1 }), place('c', { containerId: 'other' })], {
      box: 3,
    });
    expect(result.ok).toBe(true);
    expect(result.usage.other.cells).toBe(1);
  });
  it('checks boundaries in both orientations, and forbids unadvertised rotation', () => {
    const narrow = [shelf({ cols: 1, rows: 2 })];
    const c = catalog([cargo({ footprint: { w: 2, h: 1, rotatable: true } })], narrow);
    expect(check(c, [place('a')]).issues[0].code).toBe('OUT_OF_BOUNDS');
    expect(check(c, [place('a', { rotated: true })]).ok).toBe(true);
    expect(check(c, [place('a', { rotated: true, y: 1 })]).issues[0].code).toBe('OUT_OF_BOUNDS');
    expect(check(catalog([cargo()]), [place('a', { rotated: true })]).issues[0].code).toBe('NO_FOOTPRINT');
    for (const x of [-1, 0.5, NaN])
      expect(check(c, [place('a', { x, rotated: true })]).issues[0].code).toBe('OUT_OF_BOUNDS');
  });
  it('checks slot tags, missing footprints and unknown containers without losing purchased units', () => {
    const c = catalog([cargo({ slots: ['cold'] }), cargo({ id: 'legacy', footprint: undefined })]);
    const result = check(c, [place('a'), place('b', { containerId: 'missing' })], { box: 2, legacy: 1 });
    expect(result.issues.map((i) => i.code)).toEqual([
      'WRONG_CONTAINER',
      'UNKNOWN_CONTAINER',
      'UNPLACED',
      'NO_FOOTPRINT',
      'UNPLACED',
    ]);
    expect(result.unplaced).toEqual([
      { itemId: 'box', units: 2 },
      { itemId: 'legacy', units: 1 },
    ]);
  });
  it('distributes weight over occupied rows, then reports the actual limiting row', () => {
    const box = cargo({ weightKg: 6, footprint: { w: 1, h: 2 } });
    const c = catalog([box], [shelf({ maxKgPerRow: [4, 3, 5] })]);
    const result = check(c, [place('a'), place('b', { x: 1, y: 1 })], { box: 2 });
    expect(result.issues[0]).toMatchObject({ code: 'OVER_ROW_WEIGHT', row: 1, instanceId: 'b' });
    expect(result.usage.shelf.kg).toBe(6);
    expect(check(catalog([box], [shelf({ maxKg: 5 })]), [place('a')]).issues[0].code).toBe('OVER_WEIGHT');
  });
  it('checks total purchased count as well as per-stack limits', () => {
    const c = catalog([cargo({ footprint: { w: 1, h: 1, stack: 3 } })]);
    expect(check(c, [place('a', { units: 4 })], { box: 5 }).issues[0].code).toBe('STACK_TOO_HIGH');
    const r = check(c, [place('a', { units: 2 }), place('b', { x: 1, units: 2 })], { box: 3 });
    expect(r.issues[0].code).toBe('STACK_TOO_HIGH');
    expect(r.unplaced[0].units).toBe(1);
  });
  it('rejects ambiguous identity, fractional quantities, invalid metadata and missing homes', () => {
    const c = catalog([cargo()]);
    expect(() => check(c, [place('dupe'), place('dupe')])).toThrow(/LOADOUT_INVALID/);
    expect(() => check(c, [place('a', { units: 0.5 })])).toThrow(/LOADOUT_INVALID/);
    expect(() => check(c, [], { box: -1 })).toThrow(/LOADOUT_INVALID/);
    expect(() => check(catalog([cargo(), cargo()]), [])).toThrow(/CONTENT_INVALID/);
    expect(() => check(catalog([cargo()], [shelf({ cols: 0 })]), [])).toThrow(/CONTENT_INVALID/);
    expect(() =>
      engine.autoPack(c, { home: { ...profile.home, homeId: 'absent' } }, { items: {} }, 'x'),
    ).toThrow(/UNKNOWN_ID/);
  });
});

describe('tidy up', () => {
  it('places a real fixture load by type and load limit and exposes only the leftover box', () => {
    const items = {
      'water-case': 3,
      'cash-envelope': 1,
      'folding-panel': 1,
      'crank-radio': 1,
      'meal-box': 3,
    };
    const placed = engine.autoPack(packingFixture, packingHousehold, { items }, 'evening');
    expect(placed.filter((p) => p.itemId === 'water-case').map((p) => p.containerId)).toEqual([
      'shelf-bottom',
      'shelf-bottom',
    ]);
    expect(placed.find((p) => p.itemId === 'cash-envelope')?.containerId).toBe('wallet');
    expect(placed.find((p) => p.itemId === 'folding-panel')?.containerId).toBe('balcony');
    const checked = engine.checkPlacements(packingFixture, packingHousehold, { items, placements: placed });
    expect(checked.unplaced).toEqual([{ itemId: 'water-case', units: 1 }]);
    expect(checked.issues.map((i) => i.code)).toEqual(['UNPLACED']);
    expect(checked.usage['shelf-bottom']).toMatchObject({ cells: 12, kg: 37 });
  });
  it('scans bottom rows first, tries rotation and splits a stack across independent load limits', () => {
    const c = catalog(
      [cargo({ weightKg: 0.1, footprint: { w: 2, h: 1, stack: 4, rotatable: true } })],
      [shelf({ cols: 1, rows: 3, maxKg: 0.3 }), shelf({ id: 'next', cols: 1, rows: 2, maxKg: 0.1 })],
    );
    const items = { box: 4 },
      placed = engine.autoPack(c, profile, { items }, 'stack');
    expect(placed.map((p) => [p.containerId, p.x, p.y, p.rotated, p.units])).toEqual([
      ['shelf', 0, 1, true, 3],
      ['next', 0, 0, true, 1],
    ]);
    expect(engine.checkPlacements(c, profile, { items, placements: placed }).ok).toBe(true);
  });
  it('uses the seed only for equal priority and does not depend on catalog or purchase ordering', () => {
    const cargoes = [
      cargo({ id: 'heavy', weightKg: 9 }),
      cargo({ id: 'larger', footprint: { w: 2, h: 1 } }),
      cargo({ id: 'a' }),
      cargo({ id: 'b' }),
    ];
    const items = { a: 1, b: 1, heavy: 1, larger: 1 };
    const plans = Array.from({ length: 24 }, (_, i) =>
      engine.autoPack(catalog(cargoes), profile, { items }, String(i)),
    );
    for (const plan of plans) expect(plan.slice(0, 2).map((p) => p.itemId)).toEqual(['heavy', 'larger']);
    expect(new Set(plans.map((p) => p[2].itemId))).toEqual(new Set(['a', 'b']));
    expect(
      engine.autoPack(
        catalog([...cargoes].reverse()),
        profile,
        { items: { larger: 1, heavy: 1, b: 1, a: 1 } },
        '0',
      ),
    ).toEqual(plans[0]);
  });
  it('retains setup instance IDs, avoids ID collisions, and is idempotent', () => {
    const c = catalog([cargo(), cargo({ id: 'radio', weightKg: 9 })]),
      items = { box: 2, radio: 1 };
    const old = [place('grid:["box",0]', { itemId: 'radio', x: 3 })];
    const placements = engine.autoPack(c, profile, { items, placements: old }, 'seed');
    expect(placements.find((p) => p.itemId === 'radio')?.instanceId).toBe(old[0].instanceId);
    expect(new Set(placements.map((p) => p.instanceId)).size).toBe(3);
    expect(engine.autoPack(c, profile, { items, placements }, 'seed')).toEqual(placements);
  });
  it('keeps cells, row loads and inventory quantities consistent across generated grids', () => {
    for (let seed = 0; seed < 120; seed++) {
      const cols = 2 + (seed % 5),
        rows = 2 + (seed % 3),
        maxKg = 4 + (seed % 15);
      const maxKgPerRow = Array.from({ length: rows }, (_, y) => 2 + y * 2);
      const goods = [
        cargo({ id: 'a', weightKg: 1, footprint: { w: 2, h: 1, rotatable: true, stack: 3 } }),
        cargo({ id: 'b', weightKg: 0.5, footprint: { w: 1, h: 2, rotatable: true, stack: 2 } }),
        cargo({ id: 'c', weightKg: 2 }),
      ];
      const c = catalog(goods, [shelf({ cols, rows, maxKg, maxKgPerRow })]),
        items = { a: seed % 12, b: seed % 8, c: seed % 7 };
      const before = JSON.stringify([c, items]);
      const placements = engine.autoPack(c, profile, { items }, String(seed));
      const result = check(c, placements, items);
      const cells = new Set<number>(),
        rowKg = Array<number>(rows).fill(0),
        counts = new Map<string, number>();
      let kg = 0;
      for (const p of placements) {
        const item = goods.find((i) => i.id === p.itemId)!,
          f = item.footprint!,
          qty = p.units ?? 1;
        const w = p.rotated ? f.h : f.w,
          h = p.rotated ? f.w : f.h;
        expect(qty).toBeLessThanOrEqual(f.stack ?? 1);
        expect(qty).toBeGreaterThan(0);
        for (let y = p.y; y < p.y + h; y++) {
          expect(y).toBeLessThan(rows);
          expect(y).toBeGreaterThanOrEqual(0);
          rowKg[y] += (qty * item.weightKg) / h;
          for (let x = p.x; x < p.x + w; x++) {
            expect(x).toBeLessThan(cols);
            expect(x).toBeGreaterThanOrEqual(0);
            const key = y * cols + x;
            expect(cells.has(key)).toBe(false);
            cells.add(key);
          }
        }
        counts.set(p.itemId, (counts.get(p.itemId) ?? 0) + qty);
        kg += qty * item.weightKg;
      }
      expect(kg).toBeLessThanOrEqual(maxKg);
      rowKg.forEach((n, y) => expect(n).toBeLessThanOrEqual(maxKgPerRow[y]));
      expect(result.usage.shelf).toMatchObject({ cells: cells.size, kg });
      for (const [id, count] of Object.entries(items))
        expect((counts.get(id) ?? 0) + (result.unplaced.find((u) => u.itemId === id)?.units ?? 0)).toBe(
          count,
        );
      expect(result.issues.every((i) => i.code === 'UNPLACED')).toBe(true);
      expect(JSON.stringify([c, items])).toBe(before);
    }
  });
});
