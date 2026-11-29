import type { LogEntry, NeedId, RunResult, ShoppingList, Suggestion } from '../../schema/game-contract';
import { pack } from '../../content/demo/pack';
import type { Comparison } from './session';
import {
  categoryName,
  dayLabel,
  dayNarratives,
  mitigatedText,
  firstGap,
  deltaDays,
  fmt,
  logText,
  needName,
  needUnit,
  outcomeName,
  statusName,
  systemName,
  ui,
} from './locale';

const stockNeeds: NeedId[] = ['water', 'food', 'power'];
function entryText(e: LogEntry) {
  if (e.code === 'SYSTEM_RESTORED') return (e.system ? systemName[e.system] : '') + logText.SYSTEM_RESTORED;
  const text = logText[e.code];
  if (!text) return '';
  const amount =
    e.amount == null ? '' : ' ' + fmt(e.amount) + ' ' + (e.need ? (needUnit[e.need] ?? '') : '');
  return text + amount;
}
export function Playback({
  result,
  index,
  onDay,
  onFinish,
}: {
  result: RunResult;
  index: number;
  onDay: (i: number) => void;
  onFinish: () => void;
}) {
  const ix = Math.min(index, result.days.length - 1),
    d = result.days[ix],
    sc = pack.scenarios.find((s) => s.id === result.instance.scenarioId)!;
  const story = dayNarratives[sc.id];
  const headers = story?.titles ?? [sc.title],
    stories = story?.paragraphs ?? [sc.summary];
  const events = d.entries.filter((e) => e.eventId),
    lines = d.entries
      .filter((e) => !e.eventId)
      .map(entryText)
      .filter(Boolean);
  return (
    <>
      <div className="section-top">
        <p className="eyebrow">
          <i></i>
          {sc.title} / {dayLabel(d.day)}
        </p>
        <h1 key={d.day} tabIndex={-1}>
          {headers[Math.min(ix, headers.length - 1)]}
        </h1>
        <p>{stories[Math.min(ix, stories.length - 1)]}</p>
      </div>
      <nav className="day-strip" aria-label={ui.turn}>
        {result.days.map((day, i) => (
          <button
            className={ix === i ? 'current' : ''}
            key={i}
            aria-current={ix === i ? 'step' : undefined}
            onClick={() => onDay(i)}
          >
            {dayLabel(day.day)}
          </button>
        ))}
      </nav>
      <div className="play-grid">
        <div className="play-column">
          <section className="card daily-status">
            <h2>{ui.systems}</h2>
            <div className="status-grid">
              {(['power', 'water_supply', 'telecom', 'stores', 'card_payments'] as const).map((k) => (
                <div key={k}>
                  <span>{systemName[k]}</span>
                  <b className={'status ' + d.systems[k]}>{statusName[d.systems[k]]}</b>
                </div>
              ))}
            </div>
          </section>
          <section className="card reserves">
            <h2>{ui.reserves}</h2>
            <div className="reserve-grid">
              {stockNeeds.map((n) => (
                <div key={n}>
                  <span>{needName[n]}</span>
                  <strong>
                    {fmt(d.daysLeft[n] ?? 0)} <small>{ui.days}</small>
                  </strong>
                </div>
              ))}
            </div>
          </section>
          {events.map((e) => {
            const v = pack.events.find((x) => x.id === e.eventId)!;
            return (
              <article className="message-card" key={v.id}>
                <span className="eyebrow">{ui.event}</span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
                {e.code === 'EVENT_MITIGATED' && <small>{mitigatedText[v.id]}</small>}
              </article>
            );
          })}
        </div>
        <aside className="card log">
          <h2>{ui.daily}</h2>
          <ul>
            {lines.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
          <div className="mood">
            <span>{ui.householdMood}</span>
            <b>{fmt(d.household.morale)} / 100</b>
          </div>
          {d.tidbitIds.map((id) => {
            const t = pack.tidbits.find((x) => x.id === id)!;
            return (
              <div className="note" key={id}>
                <strong>{t.title}</strong>
                <p>{t.text}</p>
              </div>
            );
          })}
        </aside>
      </div>
      <div className="actions play-actions">
        <button className="secondary" onClick={() => onDay(ix - 1)} disabled={ix === 0}>
          {ui.prevDay}
        </button>
        <button
          className="primary"
          onClick={() => (ix + 1 === result.days.length ? onFinish() : onDay(ix + 1))}
        >
          {ix + 1 === result.days.length ? ui.debrief : ui.nextDay} →
        </button>
        {ix + 1 < result.days.length && (
          <button className="text-button" onClick={onFinish}>
            {ui.skip}
          </button>
        )}
      </div>
    </>
  );
}
export function Report({
  result,
  previous,
  suggestions,
  list,
  onRetry,
  onOther,
}: {
  result: RunResult;
  previous: Comparison | null;
  suggestions: Suggestion[];
  list: ShoppingList;
  onRetry: () => void;
  onOther: () => void;
}) {
  const sc = pack.scenarios.find((s) => s.id === result.instance.scenarioId)!;
  const first = result.firstFailure,
    short = result.days
      .map((d) => ({
        day: d.day,
        need: (Object.keys(d.met) as NeedId[]).find((n) => d.met[n] != null && d.met[n]! < 1),
      }))
      .find((d) => d.need);
  const helped = result.helpedMost
      .filter((c) => c.daysGained !== 0 || c.outcomeWithout !== result.outcome)
      .slice(0, 3),
    change = previous ? result.selfSufficientDays - previous.days : 0;
  return (
    <>
      <div className="section-top">
        <p className="eyebrow">
          <i></i>
          {ui.report} / {sc.title}
        </p>
        <h1 tabIndex={-1}>{outcomeName[result.outcome]}</h1>
        <p>
          {first
            ? firstGap(first.day, first.need, true)
            : short
              ? firstGap(short.day, short.need!, false)
              : ui.noShort}
        </p>
      </div>
      <div className="report-banner">
        <div>
          <small>{ui.independent}</small>
          <strong>
            {result.selfSufficientDays}
            <i>
              {' '}
              / {result.instance.durationDays} {ui.days}
            </i>
          </strong>
        </div>
        <div>
          <small>{ui.usedBudget}</small>
          <strong>
            {fmt(result.spend)} <i>{ui.points}</i>
          </strong>
        </div>
        <div>
          <small>{ui.seed}</small>
          <b>{result.instance.seed}</b>
        </div>
      </div>
      {previous && (
        <p className="compare">
          {ui.previous} · {outcomeName[previous.outcome]} → {outcomeName[result.outcome]}
          {deltaDays(change)}。
        </p>
      )}
      <div className="report-grid">
        <section className="card">
          <h2>{ui.helpful}</h2>
          <p className="hint">{ui.helpExplain}</p>
          {helped.length ? (
            <ul className="plain-list">
              {helped.map((c) => (
                <li key={c.category}>
                  <strong>{categoryName[c.category]}</strong>
                  <span>
                    {ui.without} · {outcomeName[c.outcomeWithout]}
                    {c.daysGained > 0 ? deltaDays(-c.daysGained) : ''}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>{ui.noDifference}</p>
          )}
        </section>
        <section className="card">
          <h2>{ui.oneMore}</h2>
          {suggestions[0] ? (
            <>
              <p className="hint">{ui.possible}</p>
              <strong>
                {pack.items.find((i) => i.id === suggestions[0].itemId)?.name} × {suggestions[0].quantity}
              </strong>
              <p>
                {fmt(suggestions[0].cost)} {ui.points} · {fmt(suggestions[0].volumeL)} L ·{' '}
                {outcomeName[suggestions[0].outcomeAfter]}
                {suggestions[0].daysGained > 0 ? deltaDays(suggestions[0].daysGained) : ''}
              </p>
            </>
          ) : (
            <p>{ui.noSuggestion}</p>
          )}
        </section>
      </div>
      <div className="actions">
        <button className="primary" onClick={onRetry}>
          {ui.tryAgain} →
        </button>
        <button className="secondary" onClick={onOther}>
          {ui.otherScenario}
        </button>
      </div>
      <details className="card shopping">
        <summary>
          {ui.stockList}{' '}
          <span>
            {ui.total} {fmt(list.total)} {ui.points}
          </span>
        </summary>
        <div className="shop-inner">
          <h2>{ui.shopHeading}</h2>
          {list.lines.length ? (
            <ul className="plain-list">
              {list.lines.map((l) => (
                <li key={l.itemId}>
                  <span>
                    {l.name} × {l.quantity}
                  </span>
                  <b>
                    {fmt(l.total)} {ui.points}
                  </b>
                </li>
              ))}
            </ul>
          ) : (
            <p>{ui.empty}</p>
          )}
          <p className="hint">{list.disclaimer}</p>
          <button className="secondary" onClick={() => window.print()}>
            {ui.print}
          </button>
        </div>
      </details>
      <details className="card model-details">
        <summary>{ui.foldTip}</summary>
        <p>{ui.modelText}</p>
      </details>
      <p className="model-caption">{pack.meta.disclaimer}</p>
    </>
  );
}
