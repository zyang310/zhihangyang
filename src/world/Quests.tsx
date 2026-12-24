import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SHEET } from './note';
import { lineUp, pictureOf } from './pictures';
import { QUESTS, type Quest, type QuestId } from './todo';
import type { Lying } from './World';

interface Props {
  done: QuestId[];
  /** Where the note lay, if it was picked up just now. */
  from: Lying | null;
  /** The keyboard picked it up, so it goes on from here. */
  byKey?: boolean;
  /** Nobody's looking at the room right now. */
  away: boolean;
  /** It would cover half the room, so it stays put away until it's wanted. */
  cramped: boolean;
  still: boolean;
  /** Points out what a quest is about, or nothing. */
  onPoint(quest: Quest | null): void;
  onGo(quest: Quest): void;
  /** The last one was just ticked off. */
  onAll(): void;
}

/** How long it takes to pick the note up, in milliseconds. */
const PICK_UP = 1150;

/**
 * Moves the note from the floor up to the visitor, and then to its corner. It starts out exactly where it lay, as flat
 * as it was there.
 */
function pickUp(sheet: HTMLElement, home: HTMLElement, [start, end, under]: Lying) {
  const { transform, transformOrigin } = getComputedStyle(home);
  const [ox, oy] = transformOrigin.split(' ').map(parseFloat);
  const back = new DOMMatrix()
    .translate(home.offsetLeft + ox, home.offsetTop + oy)
    .multiply(new DOMMatrix(transform))
    .translate(-ox, -oy)
    .inverse();
  const [w, h] = [sheet.offsetWidth, sheet.offsetHeight];
  const to = (matrix: DOMMatrix) => back.multiply(matrix).toString();
  const flat = new DOMMatrix([(end[0] - start[0]) / w, (end[1] - start[1]) / w, (under[0] - start[0]) / h, (under[1] - start[1]) / h, ...start]);
  const held = (turn: number, size: number) => to(new DOMMatrix().translate(window.innerWidth / 2, window.innerHeight / 2).rotate(turn).scale(size * Math.min(1, (window.innerWidth - 40) / (w * 1.15))).translate(-w / 2, -h / 2));
  return sheet.animate(
    [
      { transform: to(flat), easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)' },
      { transform: held(4, 1.12), offset: 0.46, easing: 'ease-in-out' },
      { transform: held(1.5, 1.15), offset: 0.66, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' },
      { transform: 'none' },
    ],
    PICK_UP,
  );
}

/** The note with things to do. Out of the way, only its top edge shows. */
export function Quests({ done, from, byKey, away, cramped, still, onPoint, onGo, onAll }: Props) {
  const [open, setOpen] = useState(!!from || !cramped);
  // Ticks wait until the visitor is back from doing it, so they get to see them
  const [ticked, setTicked] = useState(from ? [] : done);
  /** It's in the visitor's hand. On its way up, it's still under the finger that picked it up, and can't be clicked. */
  const [here, setHere] = useState(!from);
  const home = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLButtonElement>(null);
  const all = useRef(onAll);
  all.current = onAll;

  useLayoutEffect(() => {
    if (!from) return;
    if (byKey) title.current?.focus({ preventScroll: true });
    if (still) {
      const timer = window.setTimeout(() => setHere(true), 300);
      return () => clearTimeout(timer);
    }
    const flight = pickUp(sheet.current!, home.current!, from);
    flight.onfinish = () => setHere(true);
    return () => flight.cancel();
  }, [from, byKey, still]);

  useEffect(() => {
    if (away || !here || ticked.length === done.length) return;
    const timer = window.setTimeout(() => {
      setTicked(done);
      if (!open && !still) sheet.current?.animate([{}, { translate: '0 -1.1rem', offset: 0.35 }, { translate: '0 0', offset: 0.65 }, { translate: '0 -0.3rem', offset: 0.8 }, {}], 600);
      if (done.length === QUESTS.length) all.current();
    }, 500);
    return () => clearTimeout(timer);
  }, [away, here, done, ticked, open, still]);

  // There, a tap on the room puts it away
  useEffect(() => {
    if (!open || !cramped || away) return;
    const onDown = (e: PointerEvent) => home.current?.contains(e.target as Node) || setOpen(false);
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [open, cramped, away]);

  const page = pictureOf('note-sheet');
  return (
    <section ref={home} className="quests" data-open={open || undefined} data-away={away || undefined} data-here={here || undefined} aria-label="Quests">
      <div ref={sheet} className="held">
        <img src={page.src} alt="" draggable={false} style={lineUp(page, SHEET)} />
        <h2>
          <button ref={title} type="button" aria-expanded={open} title={open ? 'Put it away' : 'Take it out'} onClick={() => setOpen(!open)}>
            Quests{' '}
            <span key={ticked.length} data-new={ticked.length > 0 || undefined}>
              {ticked.length}/{QUESTS.length}
            </span>
            <svg className="fold" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4.5 7.5c2 1.5 3.9 3.2 5.5 5.3 1.5-2.1 3.3-3.9 5.5-5.4" />
            </svg>
          </button>
          <svg className="under" viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 5C30 2.5 62 2.2 118 4.6" />
          </svg>
        </h2>
        <ul>
          {QUESTS.map((quest) => {
            const did = ticked.includes(quest.id);
            return (
              <li key={quest.id} data-done={did || undefined}>
                <button
                  type="button"
                  onClick={() => {
                    if (cramped) setOpen(false);
                    onGo(quest);
                  }}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && onPoint(quest)}
                  onPointerLeave={() => onPoint(null)}
                  onFocus={(e) => e.currentTarget.matches(':focus-visible') && onPoint(quest)}
                  onBlur={() => onPoint(null)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path className="box" d="M5 5.6c4.6-.5 9.2-.4 13.9-.1.3 4.4.2 8.9-.2 13.3-4.5.4-9 .4-13.5 0-.5-4.4-.5-8.8-.2-13.2Z" />
                    <path className="tick" pathLength="1" d="M7.5 11.5c1.5 1.5 2.8 3.2 3.9 5.1C13.6 11.5 17 7 21.5 3" />
                  </svg>
                  {quest.words}
                  {did && <span className="done"> (done)</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
