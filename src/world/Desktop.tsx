import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { PROFILE } from '../data/profile';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { ICONS, WALL, WALLPAPER } from './art';
import { CASE, DESK_BOX, ON_THE_DESK, ON_THE_WALL, WALL_BOX, deskTop, monitorCase, wall, type Thing } from './closeup';
import { FOLDERS, HELLO, itemById, type Item } from './content';
import { Drawing } from './Drawing';
import { Frame, type Win } from './Frame';
import { useOutside } from './outside';
import { PhotoGrid } from './PhotoGrid';
import { StepBack } from './StepBack';
import { Words } from './Words';

// Zhihang's computer, on their desk: a desktop with the projects down one side, experience down the other, and a
// window for each. The window in front is the one in the address, so links and the back button work.

const Icon = ({ id }: { id: string }) => <Drawing name={id} className="icon" {...ICONS[id]} />;

// ─── What's in the windows ──────────────────────────────────────────────────
function ItemPage({ item }: { item: Item }) {
  const facts = [...(item.dates ? [{ label: 'When', value: item.dates }] : []), ...item.facts];
  return (
    <article className="page">
      <div className="page-top">
        <Icon id={item.id} />
        <h3>{item.title}</h3>
      </div>
      {facts.length > 0 && (
        <dl>
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Words text={item.body} />
      {item.photos.length > 0 && <PhotoGrid photos={item.photos} />}
      {item.links.length > 0 && (
        <p className="links">
          {item.links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </p>
      )}
    </article>
  );
}

function HomePage() {
  return (
    <article className="page home">
      <div className="hero">
        <div>
          <h3>Hi, I’m Zhihang.</h3>
          <Words text={HELLO} />
          <p className="links">
            {PROFILE.links.map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </p>
        </div>
        <Icon id="home" />
      </div>
      {FOLDERS.map((folder) => (
        <section key={folder.title}>
          <h4>{folder.title}</h4>
          <ul>
            {folder.items.map((item) => (
              <li key={item.id}>
                <a href={`#desk/${item.id}`}>
                  <Icon id={item.id} />
                  <b>{item.title}</b>
                  <span>{item.dates}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}

// ─── The menu bar ───────────────────────────────────────────────────────────
const MENUS = [
  ...FOLDERS.map(({ title, items }) => ({ title, links: items.map((item) => ({ label: item.title, href: `#desk/${item.id}` })) })),
  { title: 'Contact', links: PROFILE.links },
];

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return <time>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time>;
}

function Bar({ down, setDown, onLeave }: { down: string | null; setDown(title: string | null): void; onLeave(): void }) {
  return (
    <header className="bar">
      <a className="bar-name" href="#desk/home">
        {PROFILE.name}
      </a>
      <nav aria-label="Computer" onPointerDown={(e) => e.stopPropagation()}>
        {MENUS.map(({ title, links }) => (
          <div key={title} onPointerEnter={(e) => down && e.pointerType === 'mouse' && setDown(title)}>
            <button type="button" aria-expanded={down === title} onClick={() => setDown(down === title ? null : title)}>
              {title}
            </button>
            {down === title && (
              <ul>
                {links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} onClick={() => setDown(null)}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </nav>
      <Clock />
      <StepBack to="Back to the room" onClick={onLeave} />
    </header>
  );
}

/** Projects and the story share the left side; experience has the right. */
const SIDES = ['projects', 'experience', 'story'];

// ─── The desk around it ─────────────────────────────────────────────────────
/** The case is painted to fit the window, to the nearest half unit; the last bit is stretched. */
function MonitorCase() {
  const self = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(0);
  useLayoutEffect(() => {
    const el = self.current;
    if (!el) return;
    const measure = () => setTall(Math.round((CASE * 2 * el.clientHeight) / el.clientWidth) / 2);
    const watcher = new ResizeObserver(measure);
    watcher.observe(el);
    measure();
    return () => watcher.disconnect();
  }, []);
  const draw = useMemo(() => monitorCase(tall), [tall]);
  return (
    <div ref={self} className="case">
      {tall > 0 && <Drawing name={`case-${tall}`} draw={draw} box={{ x: 0, y: 0, w: CASE, h: tall }} />}
    </div>
  );
}

/** Shortcuts for the curious. The computer's own icons lead to the same places, so the keyboard skips these. */
function Things({ things }: { things: Thing[] }) {
  return things.map(({ name, draw, box, size = 1, side, x = 0, y, opens }) => (
    <a key={name} className={`thing on-${side}`} href={opens && `#${opens}`} tabIndex={-1} aria-hidden="true" draggable={false} style={{ '--x': x, '--y': y, '--w': box.w * size, '--h': box.h * size } as CSSProperties}>
      <Drawing name={name} draw={draw} box={box} detail={box.w > 5 ? 1 : 2} />
    </a>
  ));
}

// ─── All of it ──────────────────────────────────────────────────────────────
interface Props {
  /** The window in front: 'home' or an item. */
  front?: string;
  onGo(path: string | null, quietly?: boolean): void;
  /** Gets up from the desk, after a click on it. */
  onBack(): void;
}

export function Desktop({ front, onGo, onBack }: Props) {
  const self = useRef<HTMLElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const [wins, setWins] = useState<Record<string, Win>>({});
  const [down, setDown] = useState<string | null>(null);
  const fresh = useRef(true);
  const wide = useMediaQuery('(min-width: 901px)');

  // Whatever the address names is open and in front. Sitting down with nothing named opens Home.
  useEffect(() => {
    if (!front) {
      if (fresh.current) onGo('desk/home', true);
      else self.current?.focus({ preventScroll: true });
      return;
    }
    fresh.current = false;
    setDown(null);
    setWins((now) => {
      const z = 1 + Math.max(0, ...Object.values(now).map((win) => win.z));
      if (now[front]) return { ...now, [front]: { ...now[front], z } };
      const { clientWidth: W = 1200, clientHeight: H = 800 } = area.current ?? {};
      const n = Object.keys(now).length;
      // Home leaves the icons showing on either side
      const w = Math.min(W - 32, front === 'home' ? Math.min(780, Math.max(520, W - 290)) : 560);
      const x = front === 'home' ? (W - w) / 2 : Math.max(16, Math.min(W - w - 16, (W - w) / 2 + (((n * 74) % 260) - 110)));
      const y = front === 'home' ? Math.min(28, H * 0.04) : 20 + ((n * 38) % 150);
      return { ...now, [front]: { x, y, w, z } };
    });
  }, [front, onGo]);

  const close = useCallback(
    (id: string) => {
      const rest = { ...wins };
      delete rest[id];
      setWins(rest);
      const next = Object.keys(rest).sort((a, b) => rest[b].z - rest[a].z)[0];
      onGo(next ? `desk/${next}` : 'desk', true);
    },
    [wins, onGo],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (down) setDown(null);
      else if (front) close(front);
      else onGo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [down, front, close, onGo]);

  return (
    <section {...useOutside('.screen, .case', onBack)} ref={self} className="desk" tabIndex={-1} aria-label="Zhihang’s computer">
      <Drawing name="desk-wall" draw={wall} detail={0.5} box={WALL_BOX} className="desk-wall" />
      {wide && <Things things={ON_THE_WALL} />}
      <Drawing name="desk-top" draw={deskTop} box={DESK_BOX} className="desk-top" />
      <MonitorCase />
      <div className="screen" onPointerDown={() => setDown(null)}>
        <div className="wallpaper">
          {WALLPAPER.map(({ name, draw, fades, drifts }) => (
            <Drawing key={name} name={name} draw={draw} box={WALL} className={`${fades ? 'fades' : ''}${drifts ? 'drift' : ''}`} />
          ))}
        </div>
        <Bar down={down} setDown={setDown} onLeave={() => onGo(null)} />
        <div ref={area} className="area">
          <div className="icons">
            {FOLDERS.map((folder, i) => (
              <nav key={folder.title} aria-label={folder.title} className={SIDES[i]}>
                <h2>{folder.title}</h2>
                {folder.items.map((item) => (
                  <a key={item.id} href={`#desk/${item.id}`}>
                    <Icon id={item.id} />
                    <span>{item.title}</span>
                  </a>
                ))}
              </nav>
            ))}
          </div>
          {Object.entries(wins).map(([id, win]) => {
            const item = itemById(id);
            return (
              <Frame
                key={id}
                title={item?.title ?? 'Home'}
                win={win}
                front={id === front}
                onFront={() => onGo(`desk/${id}`, true)}
                onClose={() => close(id)}
                onChange={(change) => setWins((now) => ({ ...now, [id]: { ...now[id], ...change } }))}
              >
                {item ? <ItemPage item={item} /> : <HomePage />}
              </Frame>
            );
          })}
        </div>
      </div>
      <Things things={ON_THE_DESK} />
    </section>
  );
}
