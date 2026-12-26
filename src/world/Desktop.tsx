import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { PROFILE } from '../data/profile';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { DESK_BOX, ON_THE_DESK, ON_THE_WALL, WALL_BOX, type Thing } from './closeup';
import { FOLDERS, HELLO, PROJECTS, itemById, projectById, windowFor, type Item } from './content';
import { Drawing } from './Drawing';
import { Frame, type Win } from './Frame';
import { useOutside } from './outside';
import { PhotoGrid } from './PhotoGrid';
import { Timeline } from './Timeline';
import { Words } from './Words';
import './projects.css';

// The address names the front page. All projects share one window, even when another window covers it.

const Icon = ({ id }: { id: string }) => <Drawing name={`icon-${id}`} className="icon" />;

function ProjectBrowser({ page }: { page: string }) {
  const project = projectById(page) ?? PROJECTS.items[0];
  const detail = useRef<HTMLElement>(null);
  const list = useRef<HTMLElement>(null);
  const overview = page === 'projects';

  useEffect(() => {
    // In the one-column layout the link that was just activated is hidden.
    const pane = overview ? list.current : detail.current;
    if (pane && !pane.closest('.window')?.contains(document.activeElement)) pane.focus({ preventScroll: true });
  }, [page, overview]);

  const summary = project.facts.find(({ label }) => label === 'What')?.value;
  const facts = project.facts.filter(({ label }) => label !== 'What');
  return (
    <div className="project-browser" data-overview={overview || undefined}>
      <nav ref={list} aria-label="Browse projects" tabIndex={-1}>
        {PROJECTS.items.map((item) => (
          <a key={item.id} href={`#desk/${item.id}`} aria-current={project === item ? 'page' : undefined}>
            <Icon id={item.id} />
            <span>{item.title}<small>{item.dates}</small></span>
          </a>
        ))}
      </nav>
      <article ref={detail} key={project.id} tabIndex={-1} aria-label={project.title}>
        <a className="all-projects" href="#desk/projects">← All projects</a>
        <div className="project-title">
          <Icon id={project.id} />
          <div>
            <h3>{project.title}</h3>
            <span>{project.dates}</span>
          </div>
        </div>
        {summary && <p className="project-summary">{summary}</p>}
        {facts.map(({ label, value }) => (
          <p className="project-fact" key={label}>{label !== 'Stack' && <b>{label} </b>}{value}</p>
        ))}
        {project.links.length > 0 && (
          <div className="project-actions">
            {project.links.map(({ href, label }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                {label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        )}
        <Words text={project.body} />
        {project.photos.length > 0 && <PhotoGrid photos={project.photos} />}
      </article>
    </div>
  );
}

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
      {item.timeline && <Timeline steps={item.timeline} />}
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

function ItemList({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <a href={`#desk/${item.id}`}>
            <Icon id={item.id} />
            <b>{item.title}</b>
            <span>{item.dates}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function HomePage() {
  return (
    <article className="page home">
      <div className="hero">
        <div>
          <h3>Hi, I’m Zhi Hang.</h3>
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
          <ItemList items={folder.items} />
        </section>
      ))}
    </article>
  );
}

// ─── The menu bar ───────────────────────────────────────────────────────────
const MENUS = [
  ...FOLDERS.map((folder) => {
    const links = folder.items.map((item) => ({ label: item.title, href: `#desk/${item.id}` }));
    if (folder === PROJECTS) links.unshift({ label: 'All projects', href: '#desk/projects' });
    return { title: folder.title, links };
  }),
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
      <button type="button" className="leave-desk" onClick={onLeave}>
        <span aria-hidden="true">← </span>Room
      </button>
    </header>
  );
}

/** Projects and the story share the left side; experience has the right. */
const SIDES = ['projects', 'experience', 'story'];

/** From back to front. */
const WALLPAPER: [name: string, how?: string][] = [['far-hills', 'fades'], ['clouds', 'drift'], ['near-hills'], ['meadow'], ['pets']];

// ─── The desk around it ─────────────────────────────────────────────────────
/** Shortcuts for the curious. The computer's own icons lead to the same places, so the keyboard skips these. */
function Things({ things }: { things: Thing[] }) {
  return things.map(({ name, box, size = 1, side, x = 0, y, opens }) => (
    <a key={name} className={`thing on-${side}`} href={opens && `#${opens}`} tabIndex={-1} aria-hidden="true" draggable={false} style={{ '--x': x, '--y': y, '--w': box.w * size, '--h': box.h * size } as CSSProperties}>
      <Drawing name={name} box={box} />
    </a>
  ));
}

// ─── All of it ──────────────────────────────────────────────────────────────
interface Props {
  /** The window in front: home, the projects list, or an item. */
  front?: string;
  onGo(path: string | null, quietly?: boolean): void;
  /** Gets up from the desk, after a click on it. */
  onBack(): void;
}

export function Desktop({ front, onGo, onBack }: Props) {
  const self = useRef<HTMLElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const [wins, setWins] = useState<Record<string, Win & { page: string }>>({});
  const active = front && windowFor(front);
  const [down, setDown] = useState<string | null>(null);
  const fresh = useRef(true);
  const wide = useMediaQuery('(min-width: 901px)');

  // Whatever the address names is open and in front. Sitting down with nothing named opens Home.
  useEffect(() => {
    if (!front || !active) {
      if (fresh.current) onGo('desk/home', true);
      else self.current?.focus({ preventScroll: true });
      return;
    }
    fresh.current = false;
    setDown(null);
    setWins((now) => {
      const z = 1 + Math.max(0, ...Object.values(now).map((win) => win.z));
      if (now[active]) return { ...now, [active]: { ...now[active], page: front, z } };
      const { clientWidth: W = 1200, clientHeight: H = 800 } = area.current ?? {};
      const n = Object.keys(now).length;
      // The two index windows leave the icons showing on either side.
      const index = active === 'home' || active === 'projects';
      const w = Math.min(W - 32, index ? Math.min(780, Math.max(active === 'projects' ? 650 : 520, W - 290)) : 560);
      const x = index ? (W - w) / 2 : Math.max(16, Math.min(W - w - 16, (W - w) / 2 + (((n * 74) % 260) - 110)));
      const y = index ? Math.min(28, H * 0.04) : 20 + ((n * 38) % 150);
      const h = active === 'projects' ? Math.min(530, Math.max(320, H - y - 32)) : undefined;
      return { ...now, [active]: { x, y, w, h, z, page: front } };
    });
  }, [active, front, onGo]);

  const close = useCallback(
    (id: string) => {
      const rest = { ...wins };
      delete rest[id];
      setWins(rest);
      const next = Object.keys(rest).sort((a, b) => rest[b].z - rest[a].z)[0];
      onGo(next ? `desk/${rest[next].page}` : 'desk', true);
    },
    [wins, onGo],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (down) setDown(null);
      else if (active) close(active);
      else onGo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [down, active, close, onGo]);

  return (
    <section {...useOutside('.screen, .case', onBack)} ref={self} className="desk" tabIndex={-1} aria-label="Zhi Hang’s computer">
      <Drawing name="wall" box={WALL_BOX} className="desk-wall" />
      {wide && <Things things={ON_THE_WALL} />}
      <Drawing name="desk-top" box={DESK_BOX} className="desk-top" />
      <div className="case" />
      <div className="screen" onPointerDown={() => setDown(null)}>
        <div className="wallpaper">
          {WALLPAPER.map(([name, how]) => (
            <Drawing key={name} name={`screen-${name}`} box={{ x: 0, y: 0, w: 18, h: 11 }} className={how} />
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
                title={id === 'projects' ? PROJECTS.title : item?.title ?? 'Home'}
                win={win}
                className={id === 'projects' ? 'project-window' : ''}
                front={id === active}
                onFront={() => onGo(`desk/${win.page}`, true)}
                onClose={() => close(id)}
                onChange={(change) => setWins((now) => ({ ...now, [id]: { ...now[id], ...change } }))}
              >
                {id === 'projects' ? (
                  <ProjectBrowser page={win.page} />
                ) : item ? <ItemPage item={item} /> : <HomePage />}
              </Frame>
            );
          })}
        </div>
      </div>
      <Things things={ON_THE_DESK} />
    </section>
  );
}
