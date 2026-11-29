import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { engine } from '@shelter/engine';
import { defaultSeed, pack } from '../../content/demo/pack';
import { Home, Planner, Profile, Scenarios } from './Planning';
import { Playback, Report } from './Playback';
import { LibraryPanels } from './LibraryPanels';
import { comparisonKey, request, restore, save } from './session';
import type { Phase, Session } from './session';
import { ui } from './locale';
import { editQuantity, planLimit } from './planLimits';
import './style.css';

const stages = ['profile', 'plan', 'scenario', 'play', 'report'] as const;
function App() {
  const [s, setSession] = useState<Session>(restore);
  const [panel, setPanel] = useState<'shelf' | 'references' | null>(null);
  const oldPhase = useRef(s.phase);
  const req = useMemo(() => request(s), [s.profile, s.loadout, s.strategy, s.scenarioId, s.seed]);
  const plan = useMemo(
    () => engine.checkPlan(pack, s.profile, s.loadout, s.strategy),
    [s.profile, s.loadout, s.strategy],
  );
  const coverage = useMemo(
    () => engine.coverage(pack, s.profile, s.loadout, s.strategy),
    [s.profile, s.loadout, s.strategy],
  );
  const active = s.phase === 'play' || s.phase === 'report';
  const result = useMemo(() => (active ? engine.simulate(pack, req) : null), [active, req]);
  const report = useMemo(
    () =>
      s.phase === 'report'
        ? {
            suggestions: engine.suggest(pack, req, Math.max(0, plan.budget - plan.cost)),
            list: engine.shoppingList(pack, s.profile, s.loadout, new Date().toISOString().slice(0, 10)),
          }
        : null,
    [s.phase, req, plan, s.profile, s.loadout],
  );
  useEffect(() => {
    save(s);
  }, [s]);
  useEffect(() => {
    if (oldPhase.current !== s.phase) {
      oldPhase.current = s.phase;
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
    }
  }, [s.phase]);
  const patch = (delta: Partial<Session>) => setSession((p) => ({ ...p, ...delta }));
  const phase = (next: Phase) => patch({ phase: next });
  const archive = (next: Phase) => {
    if (result)
      patch({
        previous: {
          key: comparisonKey(s, result.instance.scenarioId),
          days: result.selfSufficientDays,
          outcome: result.outcome,
        },
        phase: next,
        day: 0,
      });
  };
  const change = (id: string, delta: number) =>
    setSession((prev) => {
      const item = pack.items.find((i) => i.id === id);
      if (!item) return prev;
      const next = editQuantity(pack, prev.profile, prev.loadout, prev.strategy, item, delta);
      return next.reason ? prev : { ...prev, loadout: next.loadout };
    });
  const gotoDay = (day: number) => {
    if (!result || day === s.day) return;
    patch({ day: Math.max(0, Math.min(day, result.days.length - 1)) });
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
    });
  };
  const validPlan = !planLimit(plan);
  return (
    <>
      <a className="skip-link" href="#game">
        {ui.skipGame}
      </a>
      <header className="mast">
        <div className="mast-inner">
          <button className="brand" onClick={() => phase('home')} aria-label={ui.home}>
            <span className="brand-mark" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
            </span>
            <span>{ui.brand}</span>
          </button>
          <nav aria-label={ui.libraryNav}>
            <button onClick={() => setPanel('shelf')}>
              <span className="mini-book" aria-hidden="true"></span>
              {ui.shelf}
            </button>
            <button onClick={() => setPanel('references')}>
              <span aria-hidden="true" className="ref-icon">
                ≡
              </span>
              {ui.references}
            </button>
          </nav>
        </div>
      </header>
      <main id="game" className={'wrap phase-' + s.phase}>
        {s.phase !== 'home' && (
          <ol className="steps" aria-label={ui.stage}>
            {stages.map((v, i) => (
              <li
                key={v}
                className={
                  v === s.phase
                    ? 'current'
                    : i < stages.indexOf(s.phase as (typeof stages)[number])
                      ? 'done'
                      : ''
                }
                aria-current={v === s.phase ? 'step' : undefined}
              >
                <i></i>
                {ui[v]}
              </li>
            ))}
          </ol>
        )}
        {s.phase === 'home' && <Home floor={s.profile.home.floor ?? 14} onStart={() => phase('profile')} />}
        {s.phase === 'profile' && (
          <Profile
            profile={s.profile}
            onSubmit={(p) => patch({ profile: p, phase: 'plan' })}
            onBack={() => phase('home')}
          />
        )}
        {s.phase === 'plan' && (
          <Planner
            profile={s.profile}
            loadout={s.loadout}
            strategy={s.strategy}
            plan={plan}
            coverage={coverage}
            onChange={change}
            onStrategy={(id, value) => patch({ strategy: { ...s.strategy, [id]: value } })}
            onNext={() => phase(validPlan ? 'scenario' : 'plan')}
            onBack={() => phase('profile')}
          />
        )}
        {s.phase === 'scenario' && (
          <Scenarios
            id={s.scenarioId}
            seed={s.seed}
            onSeed={(seed) => patch({ seed })}
            onId={(scenarioId) => patch({ scenarioId })}
            onBack={() => phase('plan')}
            onNext={() =>
              patch({ phase: validPlan ? 'play' : 'plan', seed: s.seed.trim() || defaultSeed, day: 0 })
            }
          />
        )}
        {s.phase === 'play' && result && (
          <Playback result={result} index={s.day} onDay={gotoDay} onFinish={() => phase('report')} />
        )}
        {s.phase === 'report' && result && report && (
          <Report
            result={result}
            previous={s.previous?.key === comparisonKey(s, result.instance.scenarioId) ? s.previous : null}
            suggestions={report.suggestions}
            list={report.list}
            onRetry={() => archive('plan')}
            onOther={() => archive('scenario')}
          />
        )}
      </main>
      <footer className="site-foot">
        <div>
          <span>
            {ui.edition} <b>·</b> {ui.introFoot}
          </span>
          <div className="foot-tools">
            <button onClick={() => setPanel('shelf')}>{ui.shelf}</button>
            <button onClick={() => setPanel('references')}>{ui.references}</button>
          </div>
        </div>
      </footer>
      <LibraryPanels panel={panel} onClose={() => setPanel(null)} />
    </>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
