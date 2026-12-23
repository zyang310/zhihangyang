import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { PROFILE } from '../data/profile';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { AboutCard, BookCard, PianoCard } from './Cards';
import { COVERS, PLACES, titleOf, whereIs, type Zone } from './content';
import { ELSEWHERE, pictureOf } from './pictures';
import { World } from './World';

// The room comes first. What's behind the clicks is fetched while the visitor looks around it.
const fetchers = {
  Desktop: () => import('./Desktop').then((m) => m.Desktop),
  MapView: () => import('./MapView').then((m) => m.MapView),
  ShelfView: () => import('./ShelfView').then((m) => m.ShelfView),
  PianoView: () => import('./PianoView').then((m) => m.PianoView),
};
/** If it's gone, the site has been updated since this page was opened. */
const later = <P,>(get: () => Promise<ComponentType<P>>) =>
  lazy(() =>
    get()
      .catch(() => (window.location.reload(), new Promise<never>(() => {})))
      .then((view) => ({ default: view })),
  );
const Desktop = later(fetchers.Desktop);
const MapView = later(fetchers.MapView);
const ShelfView = later(fetchers.ShelfView);
const PianoView = later(fetchers.PianoView);

/** Gets the other views and their pictures, one after another so they're never in the way. */
async function fetchTheRest(stopped: () => boolean) {
  for (const get of Object.values(fetchers)) await get().catch(() => {});
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  for (const name of ELSEWHERE) {
    if (stopped()) return;
    await fetch(pictureOf(name).src, { priority: 'low' } as RequestInit).then((r) => r.blob()).catch(() => {});
  }
}

const TITLE = PROFILE.name;

// How to get back out, until the visitor has done it once
const CLICK = matchMedia('(hover: none)').matches ? 'Tap' : 'Click';
const HINTS: Partial<Record<Zone, string>> = {
  map: `${CLICK} the sea to zoom out`,
  desk: `${CLICK} the desk to step back`,
  shelf: `${CLICK} the wall to step back`,
  piano: `${CLICK} the wall to step back`,
};
const KNOWS = 'knows-the-way-back';
const memory = {
  // Some browsers refuse to store anything
  has: () => {
    try {
      return !!localStorage.getItem(KNOWS);
    } catch {
      return false;
    }
  },
  keep: () => {
    try {
      localStorage.setItem(KNOWS, 'yes');
    } catch {
      /* It'll be said again next time */
    }
  },
};

export function App() {
  const still = useMediaQuery('(prefers-reduced-motion: reduce)');
  const narrow = useMediaQuery('(max-width: 720px)');
  // Where the visitor is lives in the address (#map/china), so links and the back button work.
  const [hash, setHash] = useState(() => window.location.hash);
  const where = useMemo(() => whereIs(hash), [hash]);
  const zone = where?.zone ?? null;
  const sub = where?.sub;
  const city = where?.city;
  const [knows, setKnows] = useState(memory.has);
  const host = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLElement>(null);
  const card = useRef<HTMLElement>(null);
  const world = useRef<World | null>(null);
  const last = useRef<Zone | null>(null);
  const out = useRef(() => {});

  /** Goes somewhere, or back to the whole room. `quietly` leaves no step for the back button. */
  const go = useCallback((path: string | null, quietly = false) => {
    const to = path ? `#${path}` : '';
    if (to === window.location.hash) return;
    window.history[quietly ? 'replaceState' : 'pushState'](null, '', window.location.pathname + window.location.search + to);
    setHash(to);
  }, []);

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  useEffect(() => {
    if (!host.current) return;
    const scene = new World(host.current, { onOpen: (path) => (path ? go(path) : out.current()), labels: PLACES, still });
    world.current = scene;
    let left = false;
    void scene.load().then(() => void (left || fetchTheRest(() => left)));
    return () => {
      left = true;
      scene.destroy();
      world.current = null;
    };
  }, [go, still]);

  // Bring the camera up to the place, beside its card if it has one.
  useEffect(() => {
    const el = card.current;
    // The keyboard shouldn't wander behind something that covers the room.
    for (const behind of [name.current, host.current]) if (behind) behind.inert = !!zone && COVERS.includes(zone);
    const inset = !el ? undefined : narrow ? { right: 0, bottom: el.offsetHeight, top: name.current?.offsetHeight ?? 0 } : { right: el.offsetWidth + 16, bottom: 0, top: 0 };
    world.current?.focus(zone, inset);
    if (el) {
      el.scrollTo(0, 0);
      el.focus({ preventScroll: true });
    } else if (!zone && last.current) world.current?.focusTag(last.current);
    last.current = zone;
  }, [zone, sub, narrow, still]);

  useEffect(() => {
    const title = where && titleOf(where);
    document.title = title ? `${title} | ${TITLE}` : TITLE;
  }, [where]);

  /** One step: from a city to its country, the world, then the room. */
  const back = useCallback(() => go(zone === 'desk' ? null : city ? `${zone}/${sub}` : sub ? zone : null), [go, zone, sub, city]);

  /** The same, for a click around the thing being looked at. */
  const stepOut = useCallback(() => {
    memory.keep();
    setKnows(true);
    back();
  }, [back]);
  out.current = stepOut;

  // Esc steps back too. The computer closes its windows first.
  useEffect(() => {
    if (!zone || zone === 'desk') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && back();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zone, back]);

  return (
    <>
      <header ref={name} className="masthead">
        <h1>
          {PROFILE.name} <span lang="zh-Hans">{PROFILE.chineseName}</span>
        </h1>
        <p>{PROFILE.tagline}</p>
        <nav aria-label="Links">
          <a href={`${import.meta.env.BASE_URL}Zhi_Hang_Yang_Resume.pdf`}>Resume</a>
          {PROFILE.links.map((link) => (
            <a key={link.label} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <main ref={host} className="world" data-near={zone ?? undefined} aria-label="Zhi Hang's bedroom, drawn from above" />

      {!zone && (
        <div className="zoom" role="group" aria-label="Zoom">
          <button type="button" aria-label="Zoom out" onClick={() => world.current?.zoom(1 / 1.35)}>
            −
          </button>
          <button type="button" aria-label="Fit everything" onClick={() => world.current?.reset()}>
            Fit
          </button>
          <button type="button" aria-label="Zoom in" onClick={() => world.current?.zoom(1.35)}>
            +
          </button>
        </div>
      )}

      <Suspense>
        {zone === 'shelf' && <ShelfView open={!!sub} onBack={stepOut} />}
        {zone === 'piano' && <PianoView open={!!sub} onBack={stepOut} />}
        {zone === 'map' && <MapView country={sub} city={city} onGo={go} onBack={stepOut} />}
        {zone === 'desk' && <Desktop front={sub} onGo={go} onBack={stepOut} />}
      </Suspense>
      {zone === 'about' && <AboutCard panel={card} onClose={() => go(null)} />}
      {zone === 'shelf' && sub && <BookCard panel={card} onClose={back} />}
      {zone === 'piano' && sub && <PianoCard panel={card} onClose={back} />}
      {zone && !knows && !city && !((zone === 'shelf' || zone === 'piano') && sub) && HINTS[zone] && (
        <p key={zone === 'map' ? sub : zone} className="hint" aria-hidden="true">
          {HINTS[zone]}
        </p>
      )}
    </>
  );
}
