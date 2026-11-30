import { describe, expect, it } from 'vitest';
import { engine, sampleMinute, sampleRange, scheduleEvents } from '@shelter/engine';
import { pack, defaultProfile } from '../../content/demo/pack';
import { noticeFixture } from '../fixtures/m1-provisional';

describe('time distributions', () => {
  it('interpolates a uniform range and both sides of a triangular range', () => {
    const triangle = { min: -2, mode: 2, max: 8 };
    expect(sampleRange({ min: -8, max: 4 }, 0.25)).toBe(-5);
    expect(sampleRange(triangle, 0)).toBe(-2);
    expect(sampleRange(triangle, 1)).toBe(8);
    expect(sampleRange(triangle, 0.4)).toBeCloseTo(2);
    expect(sampleRange(triangle, 0.1)).toBeCloseTo(0);
    expect(sampleRange(triangle, 0.85)).toBeCloseTo(5);
    expect(sampleRange({ min: 0, mode: 0, max: 10 }, 0.75)).toBe(5);
    expect(sampleRange({ min: 0, mode: 10, max: 10 }, 0.25)).toBe(5);
    expect(sampleRange({ min: -12, mode: -12, max: -12 }, 0.37)).toBe(-12);
  });
  it('rejects malformed ranges, even for a fixed time, and rejects non-minute bounds', () => {
    for (const range of [
      { min: 3, max: 2 },
      { min: 4, max: 4, mode: 3 },
      { min: NaN, max: 2 },
      { min: 0, max: Infinity },
    ]) {
      expect(() => sampleRange(range, 0.5)).toThrow(/CONTENT_INVALID/);
      expect(() => sampleMinute('seed', ['slot'], range)).toThrow(/CONTENT_INVALID/);
    }
    for (const q of [-0.01, 1.1, NaN]) expect(() => sampleRange({ min: 0, max: 0 }, q)).toThrow();
    expect(() => sampleMinute('test', ['tea'], { min: 0, max: 2.5 })).toThrow(/minute bounds/);
    expect(() => sampleMinute('test', [], { min: 0, max: 2 })).toThrow(/key/);
    expect(() => sampleMinute('test', ['day', Infinity], { min: 0, max: 2 })).toThrow(/key/);
    expect(() =>
      sampleMinute('test', ['slot'], { min: -Number.MAX_SAFE_INTEGER, max: Number.MAX_SAFE_INTEGER }),
    ).toThrow(/minute bounds/);
  });
  it('includes both endpoints of an integer range, supports warning time and rounds triangular draws', () => {
    const minutes = new Set<number>();
    for (let n = 0; n < 200; n++) {
      minutes.add(sampleMinute(String(n), ['broadcast'], { min: -2, max: 1 }));
      const t = sampleMinute(String(n), ['queue', 1], { min: -9, mode: -1.5, max: 8 });
      expect(Number.isInteger(t)).toBe(true);
      expect(t).toBeGreaterThanOrEqual(-9);
      expect(t).toBeLessThanOrEqual(8);
    }
    expect(minutes).toEqual(new Set([-2, -1, 0, 1]));
    expect(sampleMinute('any', ['same'], { min: -30, max: -30 })).toBe(-30);
  });
  it('gives distinct occurrences their own stable streams, including keys with punctuation', () => {
    const keys = [['a:b', 'c'], ['a', 'b:c'], ['task', 2], ['task', '2'], ['task', 3], ['📻'], ['📼']];
    const draws = (key: (string | number)[]) =>
      ['a', 'b', 'c'].map((seed) => sampleMinute(seed, key, { min: -1000, max: 1000 }));
    const result = keys.map(draws);
    expect(new Set(result.map((values) => JSON.stringify(values))).size).toBe(keys.length);
    expect([...keys].reverse().map(draws).reverse()).toEqual(result);
  });
});

describe('event schedule', () => {
  const entries = [
    { id: 'notice.board', atMinute: { min: 0, mode: 20, max: 90 } },
    { id: 'broadcast.local', atMinute: { min: 90, max: 110 } },
    { id: 'warning', atMinute: { min: -8, max: -2 } },
  ];
  it('replays the versioned notice schedule for a shared seed', () => {
    expect(scheduleEvents('QIHE-72', 'SCN-grid-down/notices', noticeFixture)).toEqual([
      { id: 'notice.before-blackout', atMinute: -9 },
      { id: 'notice.lobby-board', atMinute: 23 },
      { id: 'notice.radio-bulletin', atMinute: 60 },
    ]);
  });
  it('keeps authored entries intact, sorts the clock and preserves draws under edits to other entries', () => {
    const original = structuredClone(entries);
    const draw = scheduleEvents('晚班', 'neighbourhood', entries);
    expect(draw.map((e) => e.id)).toEqual(['warning', 'notice.board', 'broadcast.local']);
    const altered = scheduleEvents('晚班', 'neighbourhood', [
      { id: 'new', atMinute: { min: 5, max: 130 } },
      ...[...entries].reverse(),
    ]);
    expect(altered.filter((e) => e.id !== 'new')).toEqual(draw);
    expect(scheduleEvents('晚班', 'neighbourhood', entries.slice(1))).toEqual(
      draw.filter((e) => e.id !== entries[0].id),
    );
    expect(entries).toEqual(original);
  });
  it('orders simultaneous events by stable ID and rejects duplicate or empty identities', () => {
    const atMinute = { min: 60, max: 60 };
    expect(
      scheduleEvents('s', 'n', [
        { id: 'c', atMinute },
        { id: 'a', atMinute },
      ]).map((e) => e.id),
    ).toEqual(['a', 'c']);
    expect(scheduleEvents('s', 'n', [])).toEqual([]);
    for (const bad of [[{ id: '', atMinute }], [entries[0], entries[0]]]) {
      expect(() => scheduleEvents('s', 'n', bad)).toThrow(/event id/);
    }
  });
  it('keeps the published v0.2 scenario draws for the same save seeds', () => {
    for (const [seed, days] of [
      ['legacy-0', 2],
      ['legacy-1', 4],
      ['legacy-3', 3],
    ] as const) {
      const instance = engine.rollScenario(pack, {
        profile: defaultProfile,
        seed,
        scenario: { scenarioId: 'SCN-frozen-payments' },
      });
      expect(instance.durationDays).toBe(days);
      expect(instance.days[0].eventIds).toEqual(['EVT-shop-note']);
    }
    const household = engine.rollScenario(pack, {
      profile: defaultProfile,
      seed: 'QIHE-72',
      scenario: { random: true },
    });
    expect([household.scenarioId, household.variantId, household.durationDays]).toEqual([
      'SCN-grid-down',
      'mild',
      3,
    ]);
    expect(household.days.map((d) => d.eventIds)).toEqual([[], ['EVT-lobby-board'], ['EVT-lobby-table']]);
  });
});
