import { engine } from '@shelter/engine';
import type {
  ContentPack,
  ItemDef,
  Loadout,
  PlanCheck,
  PlayerProfile,
  StrategyChoice,
} from '../../schema/game-contract';

export function planLimit(plan: PlanCheck, itemId?: string) {
  if (plan.warnings.some((w) => w.code === 'REQUIREMENT_UNMET' && (!itemId || w.itemId === itemId)))
    return 'needsBalcony';
  if (plan.warnings.some((w) => w.code === 'OVER_BUDGET')) return 'fullBudget';
  if (plan.warnings.some((w) => w.code === 'OVER_STORAGE')) return 'fullSpace';
  return undefined;
}
export function editQuantity(
  pack: ContentPack,
  profile: PlayerProfile,
  current: Loadout,
  strategies: StrategyChoice,
  item: ItemDef,
  delta: number,
) {
  const qty = (current.items[item.id] ?? 0) + delta;
  const items = { ...current.items };
  if (qty > 0) items[item.id] = qty;
  else delete items[item.id];
  const loadout = { items };
  const check = engine.checkPlan(pack, profile, loadout, strategies);
  const reason =
    qty < 0 || qty > (item.maxPerHousehold ?? Infinity)
      ? 'maxed'
      : delta > 0
        ? planLimit(check, item.id)
        : undefined;
  return { loadout, check, reason } as const;
}
