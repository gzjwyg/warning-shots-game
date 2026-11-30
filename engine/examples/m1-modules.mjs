import { autoPack, checkPlacements, scheduleEvents } from '@shelter/engine';
import { packingFixture, packingHousehold, noticeFixture } from '../fixtures/m1-provisional.ts';

const seed = process.argv[2] ?? 'QIHE-72';
const items = { 'water-case': 3, 'meal-box': 3, 'crank-radio': 1, 'cash-envelope': 1, 'folding-panel': 1 };
const placements = autoPack(packingFixture, packingHousehold, { items }, seed);
const { usage, unplaced } = checkPlacements(packingFixture, packingHousehold, { items, placements });
const notices = scheduleEvents(seed, 'SCN-grid-down/notices', noticeFixture);

console.log(JSON.stringify({ seed, placements, usage, unplaced, notices }, null, 2));
