// Keep this sequence stable: existing shared seeds and saved runs depend on it.
export function randomStream(seed: string) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = Math.imul(state ^ (state >>> 15), 1 | state);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Give each authored occurrence its own stream, preserving Unicode and tuple boundaries. */
export function keyedDraw(domain: string, seed: string, key: readonly (string | number)[]): number {
  const tuple = JSON.stringify([domain, seed, ...key]);
  return randomStream(encodeURIComponent(tuple))();
}
