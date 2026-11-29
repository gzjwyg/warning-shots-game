import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { bookshelf, localize, references, safeWebUrl } from '../../content/demo/catalog';
import type { ReadingEntry } from '../../content/demo/catalog';
import { pack } from '../../content/demo/pack';
import { ui } from './locale';

type Panel = 'shelf' | 'references';
const lang = pack.meta.locale;
function Modal({
  title,
  description,
  onClose,
  children,
  footer,
  wide = false,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    titleId = useId(),
    bodyId = useId();
  useLayoutEffect(() => {
    const dialog = ref.current!,
      opener = document.activeElement as HTMLElement | null;
    const previousY = window.scrollY,
      previousX = window.scrollX;
    dialog.showModal();
    const currentOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.documentElement.style.overflow = currentOverflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      window.scrollTo({ left: previousX, top: previousY, behavior: 'instant' });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={'dialog ' + (wide ? 'wide' : '')}
      aria-labelledby={titleId}
      aria-describedby={description ? bodyId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="dialog-inner">
        <header className="dialog-head">
          <div>
            <h2 id={titleId}>{title}</h2>
            {description && <p id={bodyId}>{description}</p>}
          </div>
        </header>
        <div className="dialog-scroll" tabIndex={0}>
          {children}
        </div>
        <footer className="dialog-foot">{footer}</footer>
      </div>
    </dialog>
  );
}
function DismissButton({
  label,
  onClose,
  quiet = false,
}: {
  label: string;
  onClose: () => void;
  quiet?: boolean;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return (
    <button
      type="button"
      className={quiet ? 'secondary' : 'primary'}
      onClick={onClose}
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchEnd={(e) => {
        const t = e.changedTouches[0],
          from = start.current;
        start.current = null;
        // Chromium can suppress the synthetic click following an inertial reader scroll.
        if (from && t && !e.touches.length && Math.hypot(t.clientX - from.x, t.clientY - from.y) < 8) {
          e.preventDefault();
          onClose();
        }
      }}
    >
      {label}
    </button>
  );
}
function Reader({ book, onBack, onGame }: { book: ReadingEntry; onBack: () => void; onGame: () => void }) {
  const entry = localize(book.contents, lang),
    href = safeWebUrl(entry.sourceUrl);
  return (
    <Modal
      title={entry.title}
      onClose={onBack}
      footer={
        <>
          <DismissButton label={ui.backShelf} onClose={onBack} quiet />
          <DismissButton label={ui.close} onClose={onGame} />
        </>
      }
    >
      <article className="reading-text" lang={entry.language} data-book={book.id}>
        <p className="reading-credit">
          {ui[book.medium]} <span>／</span> {entry.author} {ui.by} · {ui.originalWork}
        </p>
        {entry.sections?.map((s) => (
          <section key={s.heading}>
            <h3>{s.heading}</h3>
            {s.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        ))}
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {ui.bodyExternal} ↗
          </a>
        )}
      </article>
    </Modal>
  );
}
function Shelf({ onClose }: { onClose: () => void }) {
  const [active, setActive] = useState<ReadingEntry | null>(null);
  // Close stacked dialogs from the top down so each native opener regains focus.
  const exitToGame = () => {
    setActive(null);
    requestAnimationFrame(onClose);
  };
  return (
    <>
      <Modal
        title={ui.shelf}
        description={ui.shelfIntro}
        onClose={onClose}
        wide
        footer={<DismissButton label={ui.close} onClose={onClose} />}
      >
        <div className="book-grid">
          {bookshelf.map((book) => {
            const entry = localize(book.contents, lang);
            return (
              <button
                key={book.id}
                className={'book-choice ' + book.medium}
                onClick={() => setActive(book)}
                aria-label={ui.readSample + '《' + entry.title + '》'}
              >
                <div aria-hidden="true" className="book-cover">
                  <span>{ui[book.medium]}</span>
                  <strong>{entry.title}</strong>
                  <i></i>
                  <small>
                    {entry.author} {ui.by}
                  </small>
                </div>
                <div className="book-word">
                  <span className="tag">{ui[book.medium]}</span>
                  <h3>{entry.title}</h3>
                  <p>{entry.blurb}</p>
                  <b>{ui.reader} →</b>
                </div>
              </button>
            );
          })}
        </div>
      </Modal>
      {active && <Reader book={active} onBack={() => setActive(null)} onGame={exitToGame} />}
    </>
  );
}
export function LibraryPanels({ panel, onClose }: { panel: Panel | null; onClose: () => void }) {
  if (panel === 'shelf') return <Shelf onClose={onClose} />;
  if (panel !== 'references') return null;
  return (
    <Modal
      title={ui.references}
      description={ui.refIntro}
      onClose={onClose}
      wide
      footer={<DismissButton label={ui.close} onClose={onClose} />}
    >
      <div className="source-list">
        {(['opinion', 'official', 'fiction'] as const).map((kind) => (
          <section key={kind}>
            <h3>{ui[kind]}</h3>
            {references
              .filter((r) => r.kind === kind)
              .map((r) => {
                const url = safeWebUrl(r.url);
                return (
                  <article key={r.id} data-ref={r.id}>
                    <h4>{localize(r.title, lang)}</h4>
                    <div className="credit">
                      {r.author} · {r.publisher}
                      {r.date && ' · ' + r.date}
                    </div>
                    <p>{localize(r.note, lang)}</p>
                    <small>
                      {ui.refsRelated} ·{' '}
                      {r.scenarios.map((id) => pack.scenarios.find((s) => s.id === id)?.title).join(' / ')}
                    </small>
                    {url && (
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        {ui.openOriginal}
                        <span className="sr"> · {localize(r.title, lang)}</span>
                      </a>
                    )}
                  </article>
                );
              })}
          </section>
        ))}
      </div>
    </Modal>
  );
}
