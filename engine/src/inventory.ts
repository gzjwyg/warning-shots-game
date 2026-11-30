import type { ItemDef, Loadout, PlayerProfile } from '../../schema/game-contract';
import { keyedDraw } from './random';

// Only the storage fields are required. Both the v0.2 pack and the additive v0.3
// contract can be passed directly; no UI objects or full scenario pack are needed.
interface Footprint {
  w: number;
  h: number;
  rotatable?: boolean;
  stack?: number;
}
export type StorageItem = Pick<ItemDef, 'id' | 'weightKg'> & {
  footprint?: Footprint;
  slots?: readonly string[];
};
export interface StorageContainer {
  id: string;
  cols: number;
  rows: number;
  accepts: readonly string[];
  maxKg?: number;
  maxKgPerRow?: readonly number[];
}
export interface StorageCatalog {
  items: readonly StorageItem[];
  homes?: readonly { id: string; containers: readonly StorageContainer[] }[];
}
type StorageProfile = { home: Pick<PlayerProfile['home'], 'type'> & { homeId?: string } };
export interface GridPlacement {
  instanceId: string;
  itemId: string;
  containerId: string;
  x: number;
  y: number;
  rotated: boolean;
  units?: number;
}
type GridLoadout = Pick<Loadout, 'items'> & { placements?: readonly GridPlacement[] };
type IssueCode =
  | 'OVERLAP'
  | 'OUT_OF_BOUNDS'
  | 'WRONG_CONTAINER'
  | 'OVER_WEIGHT'
  | 'OVER_ROW_WEIGHT'
  | 'UNPLACED'
  | 'UNKNOWN_CONTAINER'
  | 'NO_FOOTPRINT'
  | 'STACK_TOO_HIGH';
interface Issue {
  code: IssueCode;
  instanceId?: string;
  itemId?: string;
  containerId?: string;
  row?: number;
}
interface Usage {
  cells: number;
  capacity: number;
  kg: number;
  maxKg?: number;
}
export interface GridCheck {
  ok: boolean;
  issues: Issue[];
  usage: Record<string, Usage>;
  unplaced: { itemId: string; units: number }[];
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Board {
  def: StorageContainer;
  occupied: Rect[];
  rowKg: Map<number, number>;
  usage: Usage;
}
const positiveInt = (n: number) => Number.isSafeInteger(n) && n > 0;
const nonNegative = (n: number) => Number.isFinite(n) && n >= 0;

function boardsFor(catalog: StorageCatalog, profile: StorageProfile): Map<string, Board> {
  const boards = new Map<string, Board>();
  const id = profile.home.homeId;
  if (id === undefined) return boards;
  const homes = catalog.homes?.filter((h) => h.id === id) ?? [];
  if (!homes.length) throw new RangeError('UNKNOWN_ID: home ' + id);
  if (homes.length > 1) throw new RangeError('CONTENT_INVALID: duplicate home ' + id);
  const home = homes[0];
  for (const def of home.containers) {
    const capacity = def.rows * def.cols;
    if (
      boards.has(def.id) ||
      !def.id ||
      !positiveInt(def.cols) ||
      !positiveInt(def.rows) ||
      !positiveInt(capacity) ||
      (def.maxKg !== undefined && !nonNegative(def.maxKg)) ||
      (def.maxKgPerRow && (def.maxKgPerRow.length > def.rows || !def.maxKgPerRow.every(nonNegative)))
    ) {
      throw new RangeError('CONTENT_INVALID: invalid container ' + def.id);
    }
    const usage: Usage = { cells: 0, capacity, kg: 0 };
    if (def.maxKg !== undefined) usage.maxKg = def.maxKg;
    boards.set(def.id, { def, occupied: [], rowKg: new Map(), usage });
  }
  return boards;
}

function itemsById(content: StorageCatalog) {
  const items = new Map<string, StorageItem>();
  for (const item of content.items) {
    if (!item.id || items.has(item.id)) throw new RangeError('CONTENT_INVALID: empty or duplicate item ID');
    items.set(item.id, item);
  }
  return items;
}

function holdings(loadout: GridLoadout) {
  const counts = new Map(Object.entries(loadout.items));
  for (const [id, units] of counts) {
    if (!Number.isSafeInteger(units) || units < 0)
      throw new RangeError('LOADOUT_INVALID: quantity for ' + id);
  }
  return counts;
}

function validFootprint(item?: StorageItem): item is StorageItem & { footprint: Footprint } {
  if (!item?.footprint) return false;
  const f = item.footprint;
  return (
    positiveInt(f.w) &&
    positiveInt(f.h) &&
    positiveInt(f.w * f.h) &&
    positiveInt(f.stack ?? 1) &&
    nonNegative(item.weightKg)
  );
}

function accepts(board: Board, item: StorageItem) {
  return (item.slots ?? ['general']).some((s) => board.def.accepts.includes(s));
}

function unitsWithin(limit: number | undefined, used: number, unitKg: number) {
  if (limit === undefined || unitKg === 0) return Infinity;
  // Allow round-off at a physical limit, e.g. three units at 0.1 kg on a 0.3 kg shelf.
  const epsilon = 8 * Number.EPSILON * Math.max(used, limit);
  return Math.max(0, Math.floor((limit - used + epsilon) / unitKg));
}

interface Fit {
  units: number;
  reason?: IssueCode;
  row?: number;
}

/** Manual placement and tidy-up use the same geometry and weight calculation. */
function fit(board: Board, r: Rect, unitKg: number, wanted: number): Fit {
  if (
    !Number.isSafeInteger(r.x) ||
    !Number.isSafeInteger(r.y) ||
    r.x < 0 ||
    r.y < 0 ||
    r.w > board.def.cols - r.x ||
    r.h > board.def.rows - r.y
  ) {
    return { units: 0, reason: 'OUT_OF_BOUNDS' };
  }
  if (
    board.occupied.some((p) => r.x < p.x + p.w && p.x < r.x + r.w && r.y < p.y + p.h && p.y < r.y + r.h)
  ) {
    return { units: 0, reason: 'OVERLAP' };
  }
  const totalLimit = unitsWithin(board.def.maxKg, board.usage.kg, unitKg);
  let result: Fit = totalLimit < wanted ? { units: totalLimit, reason: 'OVER_WEIGHT' } : { units: wanted };
  const limits = board.def.maxKgPerRow ?? [];
  for (let row = r.y; row < Math.min(r.y + r.h, limits.length); row++) {
    const limit = unitsWithin(limits[row], board.rowKg.get(row) ?? 0, unitKg / r.h);
    if (limit < result.units) result = { units: limit, reason: 'OVER_ROW_WEIGHT', row };
  }
  return result;
}

function occupy(board: Board, rect: Rect, kg: number) {
  board.occupied.push(rect);
  board.usage.cells += rect.w * rect.h;
  board.usage.kg += kg;
  const limitedRows = board.def.maxKgPerRow?.length ?? 0;
  for (let row = rect.y; row < Math.min(rect.y + rect.h, limitedRows); row++) {
    board.rowKg.set(row, (board.rowKg.get(row) ?? 0) + kg / rect.h);
  }
}

function rectangle(f: Footprint, x: number, y: number, rotated: boolean): Rect {
  return { x, y, w: rotated ? f.h : f.w, h: rotated ? f.w : f.h };
}

function manualIssue(
  placement: GridPlacement,
  board: Board | undefined,
  item: StorageItem | undefined,
  left: number,
): Issue | undefined {
  const { instanceId, itemId, containerId, rotated, x, y, units = 1 } = placement;
  const issue = (code: IssueCode): Issue => ({ code, instanceId, itemId, containerId });
  if (!board) return issue('UNKNOWN_CONTAINER');
  if (!validFootprint(item) || (rotated && !item.footprint.rotatable)) return issue('NO_FOOTPRINT');
  if (!accepts(board, item)) return issue('WRONG_CONTAINER');
  if (units > left || units > (item.footprint.stack ?? 1)) return issue('STACK_TOO_HIGH');
  const rect = rectangle(item.footprint, x, y, rotated);
  const space = fit(board, rect, item.weightKg, units);
  if (space.reason) {
    const problem = issue(space.reason);
    if (space.row !== undefined) problem.row = space.row;
    return problem;
  }
  occupy(board, rect, units * item.weightKg);
  return undefined;
}

function checkIdentity(p: GridPlacement, seen: Set<string>) {
  if (!p.instanceId || seen.has(p.instanceId) || !positiveInt(p.units ?? 1)) {
    throw new RangeError('LOADOUT_INVALID: duplicate/empty instance ID or invalid units: ' + p.instanceId);
  }
  seen.add(p.instanceId);
}

export function checkPlacements(
  content: StorageCatalog,
  profile: StorageProfile,
  loadout: GridLoadout,
): GridCheck {
  // Absent placements are the old litres-only mode. An explicit [] opens the courier box.
  if (loadout.placements === undefined) return { ok: true, issues: [], usage: {}, unplaced: [] };
  const boards = boardsFor(content, profile);
  const items = itemsById(content);
  const left = holdings(loadout);
  const issues: Issue[] = [],
    seen = new Set<string>();
  for (const p of loadout.placements) {
    checkIdentity(p, seen);
    const owned = left.get(p.itemId) ?? 0;
    const problem = manualIssue(p, boards.get(p.containerId), items.get(p.itemId), owned);
    if (problem) issues.push(problem);
    else left.set(p.itemId, owned - (p.units ?? 1));
  }
  const unplaced = [];
  for (const [itemId, units] of left) {
    if (units === 0) continue;
    if (
      !validFootprint(items.get(itemId)) &&
      !issues.some((i) => i.itemId === itemId && i.code === 'NO_FOOTPRINT')
    ) {
      issues.push({ code: 'NO_FOOTPRINT', itemId });
    }
    unplaced.push({ itemId, units });
    issues.push({ code: 'UNPLACED', itemId });
  }
  const usage = Object.fromEntries(Array.from(boards, ([id, b]) => [id, b.usage]));
  return { ok: issues.length === 0, issues, usage, unplaced };
}

function firstSpace(boards: Iterable<Board>, item: StorageItem & { footprint: Footprint }, wanted: number) {
  const f = item.footprint;
  const orientations = f.rotatable && f.w !== f.h ? [false, true] : [false];
  for (const board of boards) {
    if (!accepts(board, item) || board.usage.cells + f.w * f.h > board.usage.capacity) continue;
    for (let bottom = board.def.rows; bottom > 0; bottom--) {
      for (let x = 0; x < board.def.cols; x++) {
        for (const rotated of orientations) {
          const rect = rectangle(f, x, bottom - (rotated ? f.w : f.h), rotated);
          const { units } = fit(board, rect, item.weightKg, wanted);
          if (units > 0) return { board, rect, rotated, units };
        }
      }
    }
  }
}

/** Repack purchases, retaining the identity of existing stacks where possible (setups use these IDs). */
export function autoPack(
  content: StorageCatalog,
  profile: StorageProfile,
  loadout: GridLoadout,
  seed: string,
): GridPlacement[] {
  const boards = boardsFor(content, profile);
  if (!boards.size) return [];
  const purchased = holdings(loadout);
  const reserved = new Set<string>(),
    previous = new Map<string, string[]>();
  for (const p of loadout.placements ?? []) {
    checkIdentity(p, reserved);
    const ids = previous.get(p.itemId) ?? [];
    ids.push(p.instanceId);
    previous.set(p.itemId, ids);
  }
  const items = Array.from(itemsById(content).values())
    .filter(validFootprint)
    .filter((i) => (purchased.get(i.id) ?? 0) > 0)
    .map((item) => ({
      item,
      area: item.footprint.w * item.footprint.h,
      tie: keyedDraw('grid.tie.v1', seed, [item.id]),
    }))
    .sort(
      (a, b) =>
        b.item.weightKg - a.item.weightKg ||
        b.area - a.area ||
        a.tie - b.tie ||
        (a.item.id < b.item.id ? -1 : a.item.id > b.item.id ? 1 : 0),
    );

  const placements: GridPlacement[] = [];
  for (const { item } of items) {
    let remaining = purchased.get(item.id)!,
      stack = 0;
    while (remaining > 0) {
      const place = firstSpace(boards.values(), item, Math.min(remaining, item.footprint.stack ?? 1));
      if (!place) break;
      const { board, rect, rotated, units } = place;
      let instanceId = previous.get(item.id)?.[stack];
      if (instanceId === undefined) {
        instanceId = 'grid:' + JSON.stringify([item.id, stack]);
        while (reserved.has(instanceId)) instanceId += '~';
        reserved.add(instanceId);
      }
      occupy(board, rect, item.weightKg * units);
      placements.push({
        instanceId,
        itemId: item.id,
        containerId: board.def.id,
        x: rect.x,
        y: rect.y,
        rotated,
        units,
      });
      remaining -= units;
      stack++;
    }
  }
  return placements;
}
