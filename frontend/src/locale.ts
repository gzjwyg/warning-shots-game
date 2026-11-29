import * as chinese from './locales/zh-CN';
import { pack } from '../../content/demo/pack';

// New locales implement the same keys and formatters; missing locales fall back to Chinese.
type Dictionary<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => R
    : T extends readonly (infer U)[]
      ? readonly Dictionary<U>[]
      : T extends object
        ? { [K in keyof T]: Dictionary<T[K]> }
        : T;
const locales: Partial<Record<string, Dictionary<typeof chinese>>> = { 'zh-CN': chinese, zh: chinese };
export const {
  ui,
  needName,
  outcomeName,
  systemName,
  statusName,
  categoryName,
  logText,
  needUnit,
  fmt,
  dayLabel,
  dayNarratives,
  mitigatedText,
  firstGap,
  deltaDays,
} = locales[pack.meta.locale] ?? chinese;
