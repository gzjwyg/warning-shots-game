import type {
  ContentPack,
  EventDef,
  ItemDef,
  PlayerProfile,
  ScenarioDef,
  StrategyDef,
  TidbitDef,
} from '../../schema/game-contract';
import { CONTRACT_VERSION } from '../../schema/game-contract';
import { references } from './catalog';

const fiction = 'SRC-demo-model';
const disclaimer = '虚构情景推演。点数、时长与阈值为试玩参数，现实应急请以当地主管部门信息为准。';
const item = (
  id: string,
  name: string,
  category: ItemDef['category'],
  price: number,
  volumeL: number,
  weightKg: number,
  provides: ItemDef['provides'],
  more: Partial<ItemDef> = {},
): ItemDef => ({
  id,
  name,
  category,
  price,
  volumeL,
  weightKg,
  provides,
  maxPerHousehold: 12,
  sourceIds: [fiction],
  ...more,
});
const items: ItemDef[] = [
  item(
    'ITEM-bottled-water-case',
    '整箱饮用水',
    'water_storage',
    12,
    14,
    12.5,
    { waterL: 12 },
    { shelfLifeMonths: 24 },
  ),
  item('ITEM-pantry-pair', '两日份即食餐', 'food', 14, 3, 2, { kcal: 4000 }, { shelfLifeMonths: 12 }),
  item('ITEM-power-bank-70wh', '便携电源', 'power', 20, 0.5, 0.4, { energyWh: 70 }),
  item(
    'ITEM-crank-radio',
    '手摇收音机',
    'comms',
    16,
    1,
    0.4,
    { comms: ['broadcast_radio'] },
    { maxPerHousehold: 1 },
  ),
  item(
    'ITEM-hygiene-pack',
    '清洁备用包',
    'sanitation',
    8,
    2,
    0.5,
    { sanitationPersonDays: 6 },
    { shelfLifeMonths: 24 },
  ),
  item('ITEM-cash-envelope', '零钱信封', 'cash_docs', 18, 0.1, 0.05, { cash: 18 }, { maxPerHousehold: 3 }),
  item(
    'ITEM-solar-panel-100w',
    '折叠光伏板',
    'power',
    64,
    8,
    3,
    { solarWp: 100 },
    { requires: ['balcony_or_yard_or_roof'], maxPerHousehold: 1 },
  ),
  item('ITEM-pocket-games', '口袋游戏盒', 'comfort', 6, 0.4, 0.2, { morale: 2 }, { maxPerHousehold: 1 }),
];
const events: EventDef[] = [
  {
    id: 'EVT-lobby-board',
    title: '楼下换了公告',
    text: '邻居传来两个不同的恢复时间。物业说，傍晚会在门厅张贴下一张公告。',
    effects: [{ kind: 'morale', delta: -6 }],
    mitigatedBy: [
      { itemId: 'ITEM-crank-radio', effects: [{ kind: 'morale', delta: 2 }] },
      {
        strategy: { strategyId: 'STRAT-info', optionId: 'verify' },
        effects: [{ kind: 'morale', delta: 1 }],
      },
    ],
    tidbitIds: ['TIP-check-source'],
  },
  {
    id: 'EVT-lobby-table',
    title: '门厅多了一张桌子',
    text: '一楼邻居留出一张小桌子，大家把已经确认的消息写在同一张纸上。',
    effects: [{ kind: 'morale', delta: 1 }],
    mitigatedBy: [
      {
        strategy: { strategyId: 'STRAT-neighbours', optionId: 'check' },
        effects: [{ kind: 'morale', delta: 6 }],
      },
    ],
  },
  {
    id: 'EVT-shop-note',
    title: '柜台贴了张手写单',
    text: '街角小店还开着，柜台上摆起了找零的浅盘。',
    effects: [],
    mitigatedBy: [{ itemId: 'ITEM-cash-envelope', effects: [{ kind: 'morale', delta: 2 }] }],
  },
];
const weights = { plateau: 1, steady: 1, fast: 1 };
const scenarios: ScenarioDef[] = [
  {
    id: 'SCN-grid-down',
    title: '街区停电',
    archetypeIds: ['WS-A2', 'WS-E2'],
    severity: 3,
    summary: '栖河里分区停电。高层供水靠加压泵，第二天手机信号也会变弱。',
    causeExplainer: '虚构的城市调度系统误报后，电力公司分区检修。这里记录它给居民生活带来的连锁变化。',
    randomWeight: weights,
    durationDays: { min: 3, mode: 3, max: 3 },
    variants: [
      { id: 'mild', label: '温和天气', weather: { temperature: 'mild', sun: 'mixed' }, weight: 1 },
    ],
    timeline: [
      { system: 'power', from: 0, to: 'end', state: 'down' },
      { system: 'water_supply', from: 0, to: 'end', state: 'degraded' },
      { system: 'telecom', from: 1, to: 'end', state: 'degraded' },
      { system: 'stores', from: 0, to: 0, state: 'degraded' },
      { system: 'stores', from: 1, to: 'end', state: 'down' },
      { system: 'card_payments', from: 0, to: 'end', state: 'down' },
    ],
    scriptedEvents: [
      { eventId: 'EVT-lobby-board', dayMin: 1, dayMax: 1 },
      { eventId: 'EVT-lobby-table', dayMin: 2, dayMax: 2 },
    ],
    randomEventIds: [],
    restockDay: 'end',
    tidbitIds: ['TIP-compound', 'TIP-check-source'],
    sourceIds: ['SRC-ca-outages', fiction],
  },
  {
    id: 'SCN-frozen-payments',
    title: '街角只收现款',
    archetypeIds: ['WS-C1', 'WS-C2'],
    severity: 2,
    summary: '家里的灯和水都正常，街角商店却刷不了卡。看同一份准备能不能派上别的用场。',
    causeExplainer: '虚构的支付服务暂时停摆，商铺分批恢复收款。',
    randomWeight: weights,
    durationDays: { min: 2, mode: 3, max: 4 },
    variants: [
      { id: 'mild', label: '温和天气', weather: { temperature: 'mild', sun: 'mixed' }, weight: 1 },
    ],
    timeline: [
      { system: 'card_payments', from: 0, to: 'end', state: 'down' },
      { system: 'stores', from: 0, to: 0, state: 'degraded' },
    ],
    scriptedEvents: [{ eventId: 'EVT-shop-note', dayMin: 0, dayMax: 0 }],
    randomEventIds: [],
    restockDay: 'end',
    tidbitIds: ['TIP-reuse'],
    sourceIds: ['SRC-ca-kit', fiction],
  },
];
const strategies: StrategyDef[] = [
  {
    id: 'STRAT-info',
    name: '消息从哪里来',
    group: 'information',
    defaultOption: 'verify',
    options: [
      {
        id: 'verify',
        label: '等署名公告',
        description: '等下一次有来源的更新，减少误传带来的心情波动。',
        effects: [{ kind: 'information', value: 'official_only' }],
      },
      {
        id: 'feed',
        label: '跟着群聊走',
        description: '更快看到传闻，遇到矛盾消息时心情容易下滑。',
        effects: [{ kind: 'information', value: 'anything_circulating' }],
      },
    ],
  },
  {
    id: 'STRAT-neighbours',
    name: '邻里联系',
    group: 'neighbours',
    defaultOption: 'alone',
    options: [
      {
        id: 'alone',
        label: '各自安排',
        description: '独立过完这几天。',
        effects: [{ kind: 'neighbours', level: 'none' }],
      },
      {
        id: 'check',
        label: '约好碰面',
        description: '每天在门厅交换消息，给彼此一点支持。',
        effects: [{ kind: 'neighbours', level: 'check_in' }],
      },
    ],
  },
];
const tidbits: TidbitDef[] = [
  {
    id: 'TIP-compound',
    topic: 'preparedness',
    title: '一处停摆，两处吃紧',
    text: '给水泵和手机充电都要用电。同一场停电，在二楼和十四楼会留下不同的记录。',
    triggers: [{ kind: 'scenarioStart', scenarioId: 'SCN-grid-down' }],
    sourceIds: [fiction],
  },
  {
    id: 'TIP-check-source',
    topic: 'rationality',
    title: '给消息找一个落款',
    text: '没有更新时间的转发很难核对。公告的出处和下一次发布时间，也值得一起记下。',
    triggers: [{ kind: 'event', eventId: 'EVT-lobby-board' }],
    sourceIds: [fiction],
  },
  {
    id: 'TIP-reuse',
    topic: 'rationality',
    title: '把同一方案换个情景',
    text: '停电里好用的物品，在支付中断时可能留在架上。再试一次，找出两种情况下都管用的准备。',
    triggers: [{ kind: 'scenarioStart', scenarioId: 'SCN-frozen-payments' }],
    sourceIds: [fiction],
  },
];
export const pack: ContentPack = {
  meta: {
    id: 'qihe-demo-zh',
    version: '0.1.0',
    contractVersion: CONTRACT_VERSION,
    locale: 'zh-CN',
    researchSnapshot: '2026-11-29',
    disclaimer: disclaimer,
  },
  regions: [
    {
      id: 'generic',
      name: '栖河里',
      currency: 'XXX',
      priceMultiplier: 1,
      scenarioIds: scenarios.map((s) => s.id),
    },
  ],
  items,
  events,
  scenarios,
  strategies,
  tidbits,
  standards: {
    waterDrinkCookLPerDay: { adult: 3, teen: 3, older_adult: 3, child: 2, infant: 1 },
    waterHygieneLPerDay: 1,
    waterHotClimateMultiplier: 1.5,
    kcalPerDay: { adult: 2000, teen: 2000, older_adult: 2000, child: 1500, infant: 800 },
    petWaterLPerDay: 1,
    petKcalPerDay: 400,
    phoneWhPerPersonDay: 15,
    lightingWhPerHouseholdDay: 10,
    medicalDeviceWhPerDay: 100,
    fridgeWhPerDay: 400,
    fridgeSafeHoursWithoutPower: 4,
    freezerSafeHoursWithoutPower: 48,
    solarYieldWhPerWp: { sunny: 4, mixed: 2.5, overcast: 0.8 },
    highRisePressureLossFloor: 6,
    daysToCritical: { water: 2, food: 2, medication: 2, coldWithoutHeating: 2, heatWithoutCooling: 2 },
    sanitationBagsPerPersonDay: 1,
    sourceIds: [fiction],
  },
  tuning: {
    coverageTargetsDays: { short: 3, long: 14 },
    planHorizonMonths: 6,
    verdict: { comfortableMinMet: 0.95, gotThroughMinMet: 0.6 },
    severeShortfallMet: 0.5,
    stores: { degradedDaysOfNeedPerTrip: 0.5, crisisPriceMultiplier: 1.5 },
    purifierIndoorShare: 0.5,
    morale: { light: 1, information: 1, comfort: 1, neighbours: 2, shortfall: 3 },
    health: { airUnprotected: 1, sanitationShort: 1, foodShort: 2, thermalStress: 1 },
    maxTidbitsPerRun: 3,
  },
  sources: references.map((r) => ({
    id: r.id,
    title: r.title['zh-CN'],
    publisher: r.publisher,
    date: r.date,
    url: r.url,
  })),
  storagePresets: [
    { id: 'STORE-shelf', label: '一层搁板', litres: 25 },
    { id: 'STORE-cabinet', label: '一个矮柜', litres: 54 },
    { id: 'STORE-closet', label: '半个壁橱', litres: 90 },
  ],
  challenges: [],
};
export const defaultProfile: PlayerProfile = {
  region: 'generic',
  budget: 100,
  household: [
    { id: 'p1', age: 'adult', needs: [] },
    { id: 'p2', age: 'adult', needs: [] },
  ],
  pets: { cats: 0, dogs: 0, other: 0 },
  home: { type: 'apartment_high_rise', floor: 14, tenure: 'rent', outdoor: [], heating: 'electric' },
  storage: { litres: 54, coolAndDark: true, preset: 'STORE-cabinet' },
  climate: 'temperate',
  setting: 'dense_urban',
  assets: [],
};
export const defaultLoadout = {
  items: { 'ITEM-bottled-water-case': 1, 'ITEM-pantry-pair': 1, 'ITEM-power-bank-70wh': 1 },
};
export const defaultSeed = 'QIHE-72';
export const itemNotes: Record<string, string> = {
  'ITEM-bottled-water-case': '12 升 · 开箱就能用，最占柜子。',
  'ITEM-pantry-pair': '4,000 千卡 · 两位成人约吃一天。',
  'ITEM-power-bank-70wh': '70 Wh · 供手机和基本照明。',
  'ITEM-crank-radio': '断网后仍能收听街区广播。',
  'ITEM-hygiene-pack': '6 人日 · 缺水时保持日常清洁。',
  'ITEM-cash-envelope': '18 点零钱 · 支付中断时买食物。',
  'ITEM-solar-panel-100w': '需要露天位置 · 可为小设备供电。',
  'ITEM-pocket-games': '每天给心情一点回升。',
};
