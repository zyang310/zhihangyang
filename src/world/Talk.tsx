import { useEffect, useImperativeHandle, useMemo, useState, type CSSProperties, type Ref, type RefObject } from 'react';
import { parseBody } from '../data/library';
import { PROFILE } from '../data/profile';
import { ABOUT, pathTo } from './content';
import { Drawing } from './Drawing';
import { lineUp, pictureOf } from './pictures';
import { PORTRAIT, TAG, TALL, WIDE } from './portrait';

/** Letters a second. */
const PACE = 45;
/** They pop up when they're mentioned: how much bigger than in the room, and how far from the right. */
const PETS: [name: string, size: number, right: number][] = [
  ['Strawberry', 1, 3.05],
  ['Sesame', 1.2, 1.5],
  ['Sunshine', 1.25, 0.1],
];
/** How many letters after its name something in the room stays raised. */
const LINGER = 12;

interface Props {
  box: Ref<HTMLElement>;
  /** Says the next thing, for a click on Zhi Hang. */
  next: RefObject<(() => void) | null>;
  still: boolean;
  narrow: boolean;
  /** Points out the place being talked about, or nothing. */
  onPoint(id: string | null): void;
  onClose(): void;
}

/** What Zhi Hang says when you click them, one thing at a time. */
export function Talk({ box, next, still, narrow, onPoint, onClose }: Props) {
  const lines = useMemo(() => parseBody(ABOUT).map((parts) => parts.map((part) => (typeof part === 'string' ? { text: part, id: '' } : part))), []);
  // Nothing's said until there's paper to write it on
  const [ready, setReady] = useState(false);
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState(0);
  const [over, setOver] = useState<string | null>(null);
  const line = lines[at];
  const whole = line.map(({ text }) => text).join('');
  const done = still || said >= whole.length;

  useEffect(() => {
    if (done || !ready) return;
    const from = performance.now();
    const timer = window.setInterval(() => setSaid(Math.floor(((performance.now() - from) / 1000) * PACE)), 30);
    return () => clearInterval(timer);
  }, [at, done, ready]);

  // Things in the room move as they come up, and when the word for them is pointed at
  let end = 0;
  let about: string | null = null;
  for (const { text, id } of line) {
    const start = end;
    end += text.length;
    if (id && !done && said > start && said < end + LINGER) about = id;
  }
  const point = over ?? about;
  useEffect(() => onPoint(point), [point, onPoint]);

  /** The rest of this one, then the next, and after the last one that's it. */
  const go = () => {
    if (!done) setSaid(whole.length);
    else if (at === lines.length - 1) onClose();
    else {
      setAt(at + 1);
      setSaid(0);
    }
  };
  useImperativeHandle(next, () => go);

  const heard = done ? whole : whole.slice(0, said);
  const open = ready && !done && Math.floor(said / 4) % 2 === 0 && /\w/.test(whole[said] ?? '');
  const sheet = pictureOf(narrow ? 'talk-tall' : 'talk-wide');

  return (
    <section ref={box} className="talk" data-ready={ready || undefined} tabIndex={-1} aria-label={`${PROFILE.firstName} says`} onClick={(e) => (e.target as HTMLElement).closest('a') || go()}>
      {PETS.map(([name, size, right]) => {
        const { src, w, h } = pictureOf(`room-${name.toLowerCase()}`);
        return <img key={name} className="guest" data-out={heard.includes(name) || undefined} src={src} alt="" draggable={false} style={{ '--w': w * size, '--h': h * size, '--right': right } as CSSProperties} />;
      })}
      <div className="portrait" data-open={open || undefined}>
        {['talk-me', 'talk-me-1', 'talk-me-2'].map((name) => (
          <Drawing key={name} name={name} box={PORTRAIT} />
        ))}
      </div>
      <div className="paper" aria-hidden="true">
        <img src={sheet.src} alt="" draggable={false} style={lineUp(sheet, narrow ? TALL : WIDE)} onLoad={() => setReady(true)} onError={() => setReady(true)} />
      </div>
      <b className="name-tag">
        <Drawing name="talk-tag" box={TAG} />
        <span>{PROFILE.firstName}</span>
      </b>
      <div className="says" aria-live="polite">
        {lines.map((parts, i) => {
          let left = i === at ? (done ? Infinity : said) : 0;
          return (
            // They're all here, so the paper is big enough for the longest one from the start
            <p key={i} data-now={i === at || undefined}>
              {parts.map(({ text, id }, k) => {
                const shown = text.slice(0, Math.max(0, left));
                left -= text.length;
                const words = (
                  <>
                    {shown}
                    <span className="unsaid">{text.slice(shown.length)}</span>
                  </>
                );
                return id ? (
                  <a key={k} href={`#${pathTo(id)}`} onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(id)} onPointerLeave={() => setOver(null)}>
                    {words}
                  </a>
                ) : (
                  <span key={k}>{words}</span>
                );
              })}
            </p>
          );
        })}
      </div>
      <button type="button" className="more" data-ready={done || undefined} aria-label={at === lines.length - 1 ? 'Close' : 'Next'}>
        <svg viewBox="0 0 26 24" aria-hidden="true">
          <path d="M3 4.2C9.5 3 16.5 2.8 23 3.6 20.2 9.8 16.6 15.6 12.2 21 8.4 15.9 5.3 10.3 3 4.2Z" />
        </svg>
      </button>
    </section>
  );
}
