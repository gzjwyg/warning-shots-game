import { keyedDraw } from './random';

export interface TimeRange {
  min: number;
  mode?: number;
  max: number;
}

/** Inverse CDF of a continuous uniform or triangular range. */
export function sampleRange({ min, mode, max }: TimeRange, quantile: number): number {
  const span = max - min;
  if (
    !Number.isFinite(span) ||
    min > max ||
    (mode !== undefined && (!Number.isFinite(mode) || mode < min || mode > max))
  ) {
    throw new RangeError('CONTENT_INVALID: invalid time range');
  }
  if (!Number.isFinite(quantile) || quantile < 0 || quantile > 1) {
    throw new RangeError('Invalid sampling quantile');
  }
  if (min === max || quantile === 0) return min;
  if (quantile === 1) return max;
  if (mode === undefined) return min + quantile * span;
  const rising = quantile < (mode - min) / span;
  const tail = rising ? quantile : 1 - quantile;
  const width = rising ? mode - min : max - mode;
  // Preserve the v0.2 arithmetic for shared scenario seeds. Scale first if the product overflows.
  const squared = tail * span * width;
  const offset = Number.isFinite(squared) ? Math.sqrt(squared) : span * Math.sqrt(tail * (width / span));
  return rising ? min + offset : max - offset;
}

/** Inclusive whole minutes. A key identifies one occurrence (e.g. scenario, task, day). */
export function sampleMinute(seed: string, key: readonly (string | number)[], range: TimeRange): number {
  const { min, max, mode } = range;
  if (
    !Number.isSafeInteger(min) ||
    !Number.isSafeInteger(max) ||
    min > max ||
    !Number.isSafeInteger(max - min + 1)
  ) {
    throw new RangeError('CONTENT_INVALID: invalid minute bounds');
  }
  if (!key.length || key.some((k) => typeof k === 'number' && !Number.isSafeInteger(k))) {
    throw new RangeError('Invalid clock occurrence key');
  }
  const u = keyedDraw('clock.minutes.v1', seed, key);
  if (mode === undefined) return min + Math.floor(u * (max - min + 1));
  return Math.round(sampleRange(range, u)) || 0;
}

interface TimedEntry {
  id: string;
  atMinute: TimeRange;
}

/** Resolve authored notices, bulletins or other keyed occurrences. Ties use stable IDs. */
export function scheduleEvents(seed: string, namespace: string, entries: readonly TimedEntry[]) {
  const ids = new Set<string>();
  const schedule = entries.map(({ id, atMinute }) => {
    if (!id || ids.has(id)) throw new RangeError('CONTENT_INVALID: empty or duplicate event id');
    ids.add(id);
    return { id, atMinute: sampleMinute(seed, [namespace, id], atMinute) };
  });
  return schedule.sort((a, b) => a.atMinute - b.atMinute || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
