import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  Coverage,
  ItemDef,
  Loadout,
  PlanCheck,
  PlayerProfile,
  StrategyChoice,
} from '../../schema/game-contract';
import { pack, itemNotes } from '../../content/demo/pack';
import { Apartment } from './Apartment';
import { editQuantity, planLimit } from './planLimits';
import { fmt, needName, ui } from './locale';

export function Plate({
  floor,
  water = 1,
  power = true,
}: {
  floor: number;
  water?: number;
  power?: boolean;
}) {
  return (
    <figure className="plate">
      <figcaption>
        <span className="cross" aria-hidden="true">
          ⌖
        </span>
        {ui.artPlate}
      </figcaption>
      <Apartment floor={floor} water={water} power={power} />
      <div className="plate-foot">
        <span>
          {floor}F / {ui.firstFloor}
        </span>
        <span>{ui.heroLegend}</span>
      </div>
    </figure>
  );
}
export function Home({ floor, onStart }: { floor: number; onStart: () => void }) {
  return (
    <section className="home-view">
      <div className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <i></i>
            {ui.heroKicker}
          </p>
          <h1 tabIndex={-1}>{ui.heroTitle}</h1>
          <p className="hero-sub">{ui.heroSub}</p>
          <p className="hero-desc">{ui.heroBody}</p>
          <div className="hero-cta">
            <button className="primary large" onClick={onStart}>
              {ui.heroCta} <span aria-hidden="true">↗</span>
            </button>
            <span>{ui.heroTime}</span>
          </div>
        </div>
        <Plate floor={floor} />
      </div>
      <div className="home-bottom">
        {ui.introStats.map(([n, u, label]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{n}</strong>
            <small>{u}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Profile({
  profile,
  onSubmit,
  onBack,
}: {
  profile: PlayerProfile;
  onSubmit: (p: PlayerProfile) => void;
  onBack: () => void;
}) {
  const [people, setPeople] = useState(String(profile.household.length)),
    [floor, setFloor] = useState(String(profile.home.floor ?? 1));
  const [budget, setBudget] = useState(String(profile.budget)),
    [litres, setLitres] = useState(String(profile.storage.litres));
  const [balcony, setBalcony] = useState(profile.home.outdoor.includes('balcony'));
  function submit(e: FormEvent) {
    e.preventDefault();
    const level = Number(floor),
      volume = Number(litres);
    onSubmit({
      ...profile,
      budget: Number(budget),
      household: Array.from({ length: Number(people) }, (_, i) => ({
        id: 'p' + (i + 1),
        age: 'adult',
        needs: [],
      })),
      storage: {
        ...profile.storage,
        litres: volume,
        preset: pack.storagePresets.find((s) => s.litres === volume)?.id,
      },
      home: {
        ...profile.home,
        floor: level,
        type:
          level >= pack.standards.highRisePressureLossFloor ? 'apartment_high_rise' : 'apartment_low_rise',
        outdoor: balcony ? ['balcony'] : [],
      },
    });
  }
  return (
    <>
      <div className="section-top">
        <h1 tabIndex={-1}>{ui.profile}</h1>
        <p>{ui.profileIntro}</p>
      </div>
      <div className="profile-grid">
        <form className="card profile-form" onSubmit={submit}>
          <div className="form-grid">
            {(
              [
                [ui.people, people, setPeople, 1, 6, ui.peopleUnit],
                [ui.floor, floor, setFloor, 1, 60, ui.floorUnit],
                [ui.budget, budget, setBudget, 1, 9999, ui.points],
                [ui.space, litres, setLitres, 1, 9999, 'L'],
              ] as const
            ).map(([label, value, set, min, max, unit]) => (
              <label key={label}>
                {label}
                <span className="input-unit">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={min}
                    max={max}
                    step="1"
                    required
                    value={value}
                    onChange={(e) => set(e.target.value)}
                  />
                  <span>{unit}</span>
                </span>
              </label>
            ))}
          </div>
          <label className="check">
            <input type="checkbox" checked={balcony} onChange={(e) => setBalcony(e.target.checked)} />
            {ui.outdoor}
          </label>
          <p className="hint">{ui.profileHint}</p>
          <div className="actions">
            <button className="secondary" type="button" onClick={onBack}>
              {ui.back}
            </button>
            <button className="primary" type="submit">
              {ui.profileSubmit} →
            </button>
          </div>
        </form>
        <Plate floor={Number(floor) || 1} />
      </div>
    </>
  );
}
export function Meter({
  label,
  value,
  max,
  unit,
}: {
  label: string;
  value: number;
  max: number;
  unit: string;
}) {
  return (
    <div className={'meter ' + (value > max ? 'over' : '')}>
      <div>
        <span>{label}</span>
        <b>
          {fmt(value)}{' '}
          <small>
            / {fmt(max)} {unit}
          </small>
        </b>
      </div>
      <progress aria-label={label} max={max} value={Math.min(value, max)} />
    </div>
  );
}
const filters: { label: string; categories: ItemDef['category'][] }[] = [
  { label: ui.filterAll, categories: [] },
  { label: ui.filterBasic, categories: ['water_storage', 'food'] },
  { label: ui.filterEnergy, categories: ['power', 'comms'] },
  { label: ui.filterHome, categories: ['sanitation', 'cash_docs', 'comfort'] },
];
const symbols: Record<string, string> = {
  water_storage: '≋',
  food: '▤',
  power: 'ϟ',
  comms: '◉',
  sanitation: '✧',
  cash_docs: '▧',
  comfort: '♧',
};
export function Planner({
  profile,
  loadout,
  strategy,
  plan,
  coverage,
  onChange,
  onStrategy,
  onNext,
  onBack,
}: {
  profile: PlayerProfile;
  loadout: Loadout;
  strategy: StrategyChoice;
  plan: PlanCheck;
  coverage: Coverage;
  onChange: (id: string, delta: number) => void;
  onStrategy: (id: string, value: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const [filter, setFilter] = useState(0);
  const limit = planLimit(plan),
    missingLocation = limit === 'needsBalcony',
    bad = !!limit;
  return (
    <>
      <div className="section-top">
        <h1 tabIndex={-1}>{ui.plan}</h1>
        <p>{ui.planIntro}</p>
      </div>
      <div className="planner-grid">
        <div>
          <div className="mobile-meters">
            <Meter label={ui.usedBudget} value={plan.cost} max={plan.budget} unit={ui.points} />
            <Meter label={ui.usedSpace} value={plan.volumeL} max={plan.storageL} unit="L" />
          </div>
          <div className="filters" role="group" aria-label={ui.filters}>
            {filters.map((f, i) => (
              <button key={f.label} aria-pressed={i === filter} onClick={() => setFilter(i)}>
                {f.label}
              </button>
            ))}
          </div>
          <div className="items">
            {pack.items
              .filter((i) => !filter || filters[filter].categories.includes(i.category))
              .map((item) => {
                const count = loadout.items[item.id] ?? 0,
                  addition = editQuantity(pack, profile, loadout, strategy, item, 1),
                  reason = addition.reason ? ui[addition.reason] : '';
                return (
                  <article className={'item ' + (count ? 'stocked' : '')} key={item.id} data-item={item.id}>
                    <span className={'item-symbol c-' + item.category} aria-hidden="true">
                      {symbols[item.category]}
                    </span>
                    <div className="item-copy">
                      <h3>{item.name}</h3>
                      <p>{itemNotes[item.id]}</p>
                      <small>
                        {fmt(addition.check.cost - plan.cost)} {ui.points} · {fmt(item.volumeL)} L
                      </small>
                    </div>
                    <div className="quantity">
                      <div>
                        <button
                          type="button"
                          disabled={!count}
                          aria-label={ui.remove + item.name}
                          onClick={() => onChange(item.id, -1)}
                        >
                          −
                        </button>
                        <output aria-label={item.name + ui.quantity}>{count}</output>
                        <button
                          type="button"
                          disabled={!!reason}
                          title={reason || ui.add + item.name}
                          aria-label={ui.add + item.name}
                          onClick={() => onChange(item.id, 1)}
                        >
                          +
                        </button>
                      </div>
                      {reason && <small>{reason}</small>}
                    </div>
                  </article>
                );
              })}
          </div>
          <section className="card strategies">
            <h2>{ui.strategy}</h2>
            <div>
              {pack.strategies.map((s) => (
                <label key={s.id}>
                  {s.name}
                  <select
                    value={strategy[s.id] ?? s.defaultOption}
                    onChange={(e) => onStrategy(s.id, e.target.value)}
                  >
                    {s.options.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <small>
                    {s.options.find((o) => o.id === (strategy[s.id] ?? s.defaultOption))?.description}
                  </small>
                </label>
              ))}
            </div>
          </section>
        </div>
        <aside className="card plan-aside">
          <h2>{ui.loadout}</h2>
          <div aria-live="polite">
            <Meter label={ui.usedBudget} value={plan.cost} max={plan.budget} unit={ui.points} />
            <Meter label={ui.usedSpace} value={plan.volumeL} max={plan.storageL} unit="L" />
          </div>
          <h3>{ui.coverage}</h3>
          <ul className="coverage">
            {(['water', 'food', 'power', 'information', 'sanitation'] as const).map((n) => (
              <li key={n}>
                <span>{needName[n]}</span>
                <b>
                  {coverage.sustained.includes(n)
                    ? ui.continuous
                    : fmt(coverage.days[n] ?? 0) + ' ' + ui.days}
                </b>
              </li>
            ))}
          </ul>
          <p className="hint">{ui.coverageNote}</p>
          {bad && (
            <p role="alert" className="alert">
              {missingLocation ? ui.locationLimit : ui.hardLimit}
            </p>
          )}
          <button className="primary full" disabled={bad} onClick={onNext}>
            {ui.selectScenario} →
          </button>
          <button className="text-button full" onClick={onBack}>
            {ui.changeProfile}
          </button>
        </aside>
      </div>
    </>
  );
}
export function Scenarios({
  id,
  seed,
  onSeed,
  onId,
  onNext,
  onBack,
}: {
  id: string;
  seed: string;
  onSeed: (s: string) => void;
  onId: (id: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <>
      <div className="section-top">
        <h1 tabIndex={-1}>{ui.scenario}</h1>
        <p>{ui.scenarioIntro}</p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onNext();
        }}
        className="scenario-form"
      >
        <fieldset className="scenario-options">
          <legend className="sr">{ui.scenario}</legend>
          {pack.scenarios.map((s, i) => (
            <label key={s.id} className={'scenario-option ' + (id === s.id ? 'selected' : '')}>
              <input
                type="radio"
                name="scenario"
                value={s.id}
                checked={id === s.id}
                onChange={() => onId(s.id)}
              />
              <div>
                <span className="tag">
                  {ui.hypothesis} ·{' '}
                  {s.durationDays.min === s.durationDays.max
                    ? s.durationDays.min
                    : s.durationDays.min + '–' + s.durationDays.max}
                  {ui.days}
                </span>
                <h2>{s.title}</h2>
                <p>{s.summary}</p>
              </div>
              <span className="scenario-mark" aria-hidden="true">
                {i ? '▧' : 'ϟ'}
              </span>
            </label>
          ))}
          <label className={'scenario-option compact ' + (id === 'random' ? 'selected' : '')}>
            <input type="radio" name="scenario" checked={id === 'random'} onChange={() => onId('random')} />
            <div>
              <h3>{ui.random}</h3>
              <p>{ui.randomNote}</p>
            </div>
          </label>
        </fieldset>
        <div className="card seed">
          <label>
            {ui.seed}
            <input
              required
              type="text"
              maxLength={64}
              pattern=".*\S.*"
              value={seed}
              onChange={(e) => onSeed(e.target.value)}
            />
          </label>
          <small>{ui.seedHint}</small>
        </div>
        <div className="actions">
          <button className="secondary" type="button" onClick={onBack}>
            {ui.back}
          </button>
          <button className="primary" type="submit">
            {ui.simulate} →
          </button>
        </div>
      </form>
    </>
  );
}
