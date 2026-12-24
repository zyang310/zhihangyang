import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { WALL_BOX, type Box } from './closeup';
import { Drawing } from './Drawing';
import { LEARNED, SHEETS, langOf, type Sheet } from './music';
import { useOutside } from './outside';
import { BOOKS, BOOK_DEEP, BOOK_END, CANON_BOX, KEYS_AT, KEYS_BOX, PAGE_BOX, PIANO_BOX, PIANO_KEYS, LID, STAND, inRow, keyAt, type Book, type PianoKey } from './piano';
import { pictureOf } from './pictures';
import { FLOOR_BOX } from './shelf';
import { Sound } from './sound';
import { StepBack } from './StepBack';

interface Props {
  /** The music card is open beside the piano. */
  open: boolean;
  /** Somebody played a note. */
  onPlay(): void;
  onBack(): void;
}

/** Where something goes on the piano, in units of the drawings in piano.ts. */
const place = (x: number, y: number, w: number) => ({ '--x': x, '--y': y, '--w': w }) as CSSProperties;

// ─── The keys ───────────────────────────────────────────────────────────────
/** The computer's own keys that play too: the middle row is the white ones from middle C, with the black ones above. */
const TYPED = ['KeyA', 'KeyW', 'KeyS', 'KeyE', 'KeyD', 'KeyF', 'KeyT', 'KeyG', 'KeyY', 'KeyH', 'KeyU', 'KeyJ', 'KeyK', 'KeyO', 'KeyL', 'KeyP', 'Semicolon', 'Quote'];
const MIDDLE_C = 60;
/** The keys people are likeliest to try come first. */
const FROM_THE_MIDDLE = PIANO_KEYS.map(({ note }) => note).sort((a, b) => Math.abs(a - 66) - Math.abs(b - 66));

/** Cuts one key out of the picture that has them all down. */
function cutOut({ x, w, h, black, cut: [left, right] }: PianoKey): CSSProperties {
  const down = pictureOf('piano-keys-1');
  const across = (v: number) => `${(v / w) * 100}%`;
  // As far down as the black keys reach
  const back = `${(1.36 / h) * 100}%`;
  return {
    left: `${(x / KEYS_BOX.w) * 100}%`,
    width: `${(w / KEYS_BOX.w) * 100}%`,
    height: `${(h / KEYS_BOX.h) * 100}%`,
    backgroundImage: `url(${down.src})`,
    backgroundSize: `${(down.w / w) * 100}% ${(down.h / h) * 100}%`,
    backgroundPosition: `${((down.x - x) / (w - down.w)) * 100}% ${(down.y / (h - down.h)) * 100}%`,
    clipPath: black ? undefined : `polygon(${across(left)} 0, ${across(w - right)} 0, ${across(w - right)} ${back}, 100% ${back}, 100% 100%, 0 100%, 0 ${back}, ${across(left)} ${back})`,
  };
}

function Keys({ onPlay }: { onPlay(): void }) {
  const self = useRef<HTMLDivElement>(null);
  const sound = useRef<Sound | null>(null);
  /** What's holding each key down: a finger, the mouse, or a key on the computer. */
  const held = useRef(new Map<number | string, { note: number; release(): void }>());

  const played = useRef(onPlay);
  played.current = onPlay;

  const letGo = useCallback((by: number | string) => {
    const now = held.current.get(by);
    if (!now) return;
    held.current.delete(by);
    now.release();
    if (![...held.current.values()].some(({ note }) => note === now.note)) self.current?.querySelector(`[data-note="${now.note}"]`)?.classList.remove('down');
  }, []);

  const press = useCallback(
    (by: number | string, note?: number) => {
      if (held.current.get(by)?.note === note) return;
      letGo(by);
      if (note === undefined) return;
      held.current.set(by, { note, release: sound.current!.strike(note) });
      self.current?.querySelector(`[data-note="${note}"]`)?.classList.add('down');
      played.current();
    },
    [letGo],
  );

  useEffect(() => {
    const keys = held.current;
    sound.current = new Sound();
    sound.current.warmUp(FROM_THE_MIDDLE);
    // Starting up takes a moment, so do it now rather than on the first note. Without a click so far, it has to wait.
    if (navigator.userActivation?.hasBeenActive) sound.current.wake();
    const onDown = (e: KeyboardEvent) => {
      const i = TYPED.indexOf(e.code);
      if (i < 0 || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      press(e.code, MIDDLE_C + i);
    };
    const onUp = (e: KeyboardEvent) => letGo(e.code);
    // A key that's let go in another window is never heard of again
    const onBlur = () => [...keys.keys()].forEach(letGo);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
      onBlur();
      sound.current?.close();
      sound.current = null;
    };
  }, [press, letGo]);

  /** The note under a finger. */
  const under = (e: PointerEvent) => {
    const { left, top, width } = self.current!.getBoundingClientRect();
    const u = width / KEYS_BOX.w;
    return keyAt((e.clientX - left) / u, (e.clientY - top) / u)?.note;
  };
  const up = (e: PointerEvent) => {
    letGo(e.pointerId);
    // Phones only allow sound once a finger has been lifted
    sound.current?.wake();
  };

  return (
    <div
      ref={self}
      className="piano-keys"
      role="group"
      aria-label="Piano keys. The keys from A to the apostrophe on your keyboard play them too."
      style={place(...KEYS_AT, KEYS_BOX.w)}
      onPointerDown={(e) => {
        if (e.button) return;
        // So that sliding along the keys plays them all
        e.currentTarget.setPointerCapture(e.pointerId);
        press(e.pointerId, under(e));
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && press(e.pointerId, under(e))}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <Drawing name="piano-keys" box={KEYS_BOX} />
      {PIANO_KEYS.map((key) => (
        <button
          key={key.note}
          type="button"
          tabIndex={-1}
          className="piano-key"
          data-note={key.note}
          aria-label={key.name}
          style={cutOut(key)}
          onClick={() => {
            // Screen readers click without a pointer
            press('click', key.note);
            window.setTimeout(() => letGo('click'), 300);
          }}
        />
      ))}
    </div>
  );
}

// ─── The sheet music ────────────────────────────────────────────────────────
function Page({ sheet, x, foot, w }: { sheet: Sheet; x: number; foot: number; w: number }) {
  const box: Box = sheet.picture ? CANON_BOX : PAGE_BOX;
  return (
    <a className="kept piano-page" href="#piano/music" style={place(x, foot - (w * box.h) / box.w, w)}>
      <Drawing name={sheet.picture ?? 'piano-page'} box={box} />
      <span className={sheet.picture ? 'piano-title told' : 'piano-title'}>{sheet.title}</span>
    </a>
  );
}

/** Lines pages up around the middle of a space, overlapping them if they don't fit. */
function lineOut(widths: number[], from: number, to: number, gap: number) {
  const total = widths.reduce((sum, w) => sum + w, 0);
  const step = widths.length > 1 ? Math.min(gap, (to - from - total) / (widths.length - 1)) : 0;
  let x = (from + to - total - step * (widths.length - 1)) / 2;
  return widths.map((w) => {
    const at = x;
    x += w + step;
    return at;
  });
}

const ON_STAND = SHEETS.map(({ picture }) => (picture ? 5 : 2.4));
const STAND_X = lineOut(ON_STAND, 3.8, PIANO_BOX.w - 3.8, 0.2);

// ─── The books on top ───────────────────────────────────────────────────────
/** A picture that's drawn from a corner, rather than to fill a space. */
const CORNER: Box = { x: 0, y: 0, w: 1, h: 1 };
/** Where something in the row goes, in units of the row. */
const stand = (along: number, back = 0, up = 0) => {
  const [x, y] = inRow(along, back, up);
  return { '--x': x, '--y': y } as CSSProperties;
};

/** The part of a book you can point at. It stays put while the book moves, or the book would slip out from under the mouse. */
function edges({ thick, tall }: Book): CSSProperties {
  const [left, top] = [inRow(0, BOOK_DEEP, 0)[0], inRow(thick, BOOK_DEEP, tall)[1]];
  const w = inRow(thick, 0, 0)[0] - left;
  const corners = [inRow(0, 0, 0), inRow(thick, 0, 0), inRow(thick, 0, tall), inRow(thick, BOOK_DEEP, tall), inRow(0, BOOK_DEEP, tall), inRow(0, BOOK_DEEP, 0)];
  return {
    '--x': left,
    '--y': top,
    '--w': w,
    '--h': -top,
    clipPath: `polygon(${corners.map(([x, y]) => `${((x - left) / w) * 100}% ${((y - top) / -top) * 100}%`).join(', ')})`,
  } as CSSProperties;
}

/** How big a title can be and still fit on the spine, on one line or two. */
function titleSize(title: string, { tall }: Book) {
  // Chinese characters are as wide as they're tall
  const han = !!langOf(title);
  const wide = title.length * (han ? 1.1 : 0.42);
  const room = tall - 0.36;
  const one = Math.min(han ? 0.34 : 0.25, room / wide);
  return one > 0.17 ? one : Math.max(0.12, Math.min(0.18, (room * 1.85) / wide));
}

let along = 0;
const ROW = LEARNED.map((sheet, i) => {
  const n = i % BOOKS.length;
  const at = along;
  along += BOOKS[n].thick;
  return { sheet, book: BOOKS[n], picture: `piano-book-${n}`, at };
});
const ROW_LEFT = inRow(-BOOK_END.thick, BOOK_DEEP, 0)[0];
const ROW_WIDE = inRow(along + BOOK_END.thick, 0, 0)[0] - ROW_LEFT;
/** A long row is made smaller, so that the far end is still on the lid, and under the top of the window. */
const ROW_SIZE = Math.min(1, 8.6 / ROW_WIDE, (LID - 0.15) / -inRow(along, 0, 0)[1], 2.5 / -inRow(along, BOOK_DEEP, 1.8)[1]);

/** The pieces Zhi Hang has learned. They only show their spines: the music in them isn't his to share. */
function Books() {
  const x = PIANO_BOX.w / 2 - (ROW_LEFT + ROW_WIDE / 2) * ROW_SIZE;
  return (
    <ul className="piano-books" aria-label="Pieces Zhi Hang has learned" style={{ '--x': x, '--y': -0.1, '--size': ROW_SIZE } as CSSProperties}>
      <li aria-hidden="true" style={stand(along)}>
        <Drawing name="piano-end" box={CORNER} />
      </li>
      {ROW.map(({ sheet, book, picture, at }, i) => (
        <li key={sheet.title} className="piano-book" style={{ ...stand(at), zIndex: ROW.length - i, color: book.ink }}>
          <span className="piano-book-edges" style={edges(book)} />
          <div>
            <Drawing name={picture} box={CORNER} />
            <p style={{ ...stand(0, 0, book.tall), '--w': book.thick, '--h': book.tall } as CSSProperties}>
              <b lang={langOf(sheet.title)} style={{ '--text': titleSize(sheet.title, book) } as CSSProperties}>
                {sheet.title}
              </b>
              <span lang={langOf(sheet.composer)}>{sheet.composer}</span>
            </p>
          </div>
        </li>
      ))}
      <li aria-hidden="true" style={{ ...stand(-BOOK_END.thick), zIndex: ROW.length + 1 }}>
        <Drawing name="piano-end-1" box={CORNER} />
      </li>
    </ul>
  );
}

// ─── All of it ──────────────────────────────────────────────────────────────
/** The piano, up close and facing you. */
export function PianoView({ open, onPlay, onBack }: Props) {
  const self = useRef<HTMLElement>(null);

  // On a phone the piano is wider than the screen, so start in the middle, with the keys in view
  useLayoutEffect(() => {
    const el = self.current!;
    el.scrollTo((el.scrollWidth - el.clientWidth) / 2, el.scrollHeight);
  }, []);

  useEffect(() => {
    if (!open) self.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <section {...useOutside(open ? '.piano-keys' : '.piano-keys, .piano-body, .piano-books', onBack)} ref={self} className={`piano${open ? ' piano-open' : ''}`} tabIndex={-1} aria-label="Zhi Hang’s piano">
      <div className="piano-room">
        <Drawing name="wall" box={WALL_BOX} className="piano-wall" />
        <div className="piano-scene">
          <Drawing name="shelf-floor" box={FLOOR_BOX} className="piano-floor" />
          <Drawing name="piano-body" box={PIANO_BOX} className="piano-body" />
          {LEARNED.length > 0 && <Books />}
          {SHEETS.map((sheet, i) => (
            <Page key={sheet.title} sheet={sheet} x={STAND_X[i]} foot={STAND} w={ON_STAND[i]} />
          ))}
          <Keys onPlay={onPlay} />
        </div>
      </div>
      <StepBack to="Back to the room" onClick={onBack} />
    </section>
  );
}
