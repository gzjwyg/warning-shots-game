// Playtest-only subset of the M1 hand-off. Gemini W7 replaces these provisional
// dimensions and loads. This fixture is never imported by the runtime or shipping pack.
const provisional = { sourceIds: ['PROVISIONAL'] };
export const packingFixture = {
  items: [
    { ...provisional, id: 'water-case', weightKg: 18.5, footprint: { w: 3, h: 2 } },
    { ...provisional, id: 'meal-box', weightKg: 1.2, footprint: { w: 2, h: 1, stack: 2 } },
    { ...provisional, id: 'crank-radio', weightKg: 0.4, footprint: { w: 1, h: 1 } },
    {
      ...provisional,
      id: 'cash-envelope',
      weightKg: 0.05,
      slots: ['valuables'],
      footprint: { w: 1, h: 1 },
    },
    {
      ...provisional,
      id: 'folding-panel',
      weightKg: 6,
      slots: ['flat'],
      footprint: { w: 3, h: 1, rotatable: true },
    },
  ],
  homes: [
    {
      ...provisional,
      id: 'HOME-qihe-t3-14f',
      containers: [
        { ...provisional, id: 'shelf-top', cols: 8, rows: 2, accepts: ['general'], maxKg: 8 },
        { ...provisional, id: 'shelf-middle', cols: 8, rows: 2, accepts: ['general'], maxKg: 15 },
        { ...provisional, id: 'shelf-bottom', cols: 8, rows: 2, accepts: ['general'], maxKg: 40 },
        { ...provisional, id: 'fridge', cols: 4, rows: 5, accepts: ['cold'] },
        { ...provisional, id: 'balcony', cols: 6, rows: 4, accepts: ['flat', 'fixed'] },
        { ...provisional, id: 'wallet', cols: 4, rows: 1, accepts: ['valuables'] },
      ],
    },
  ],
};
export const packingHousehold = {
  home: { type: 'apartment_high_rise' as const, homeId: 'HOME-qihe-t3-14f' },
};

// Fictional offsets from T0, in minutes. Identifiers can be localized by the caller.
export const noticeFixture = [
  { ...provisional, id: 'notice.before-blackout', atMinute: { min: -20, max: -5 } },
  { ...provisional, id: 'notice.lobby-board', atMinute: { min: 15, mode: 25, max: 50 } },
  { ...provisional, id: 'notice.radio-bulletin', atMinute: { min: 60, max: 60 } },
];
