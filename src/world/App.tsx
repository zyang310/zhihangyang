import { Component, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PROFILE } from '../data/profile';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { BookCard, PianoCard } from './Cards';
import { COVERS, PLACES, titleOf, whereIs, type Zone } from './content';
import { Links } from './Links';
import { Quests } from './Quests';
import { Talk } from './Talk';
import { THANKS, doneBefore, hasNote, keepDone, keepNote, type QuestId } from './todo';
import { useWayIn } from './useWayIn';
import { Welcome } from './Welcome';
import { World, type Lying } from './World';

const Desktop = lazy(() => import('./Desktop').then(({ Desktop }) => ({ default: Desktop })));
const MapView = lazy(() => import('./MapView').then(({ MapView }) => ({ default: MapView })));
const ShelfView = lazy(() => import('./ShelfView').then(({ ShelfView }) => ({ default: ShelfView })));
const PianoView = lazy(() => import('./PianoView').then(({ PianoView }) => ({ default: PianoView })));

// React caches a failed lazy import. A fresh page can fetch a new deployment's chunks,
// but only reload on request so a persistent network error can't cause a reload loop.
class ViewBoundary extends Component<{ children: ReactNode; onLeave(): void }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="view-status" role="alert">
        <p>Couldn’t open this part of the room.</p>
        <button type="button" autoFocus onClick={() => window.location.reload()}>Try again</button>
        <button type="button" onClick={this.props.onLeave}>Back to the room</button>
      </section>
    );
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
  const cramped = useMediaQuery('(max-width: 720px), (max-height: 520px)');
  // Where the visitor is lives in the address (#map/china), so links and the back button work. The room itself is
  // #room, and with nothing there they're still outside.
  const [hash, setHash] = useState(() => window.location.hash);
  const where = useMemo(() => whereIs(hash), [hash]);
  const zone = where?.zone ?? null;
  const sub = where?.sub;
  const city = where?.city;
  const inside = hash.length > 1;
  const [done, setDone] = useState(doneBefore);
  /** The note with the quests, once it's off the floor. If that was just now, where it was and whether the keyboard did it. */
  const [note, setNote] = useState<{ from: Lying | null; byKey?: boolean } | null>(() => (hasNote() ? { from: null } : null));
  const [knows, setKnows] = useState(memory.has);
  const host = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLElement>(null);
  const card = useRef<HTMLElement>(null);
  const world = useRef<World | null>(null);
  const last = useRef<Zone | null>(null);
  const out = useRef(() => {});
  const next = useRef<(() => void) | null>(null);

  /** Goes somewhere, or back to the whole room. `quietly` leaves no step for the back button. '' is outside. */
  const go = useCallback((path: string | null, quietly = false) => {
    const to = path === '' ? '' : `#${path ?? 'room'}`;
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

  const point = useCallback((id: string | null) => world.current?.light(id), []);

  const did = useCallback((id: QuestId) => setDone((was) => (was.includes(id) ? was : [...was, id])), []);
  useEffect(() => keepDone(done), [done]);
  useEffect(() => {
    if (zone && zone !== 'piano') did(zone === 'about' ? 'me' : zone);
  }, [zone, did]);

  const pickUp = useCallback(() => {
    const byKey = !!document.activeElement?.matches('.tag-note');
    const from = world.current?.take();
    if (!from) return;
    keepNote();
    setNote({ from, byKey });
    go(null);
  }, [go]);
  const onFloor = useRef(!note);
  onFloor.current = !note;

  const outside = useRef(!inside);
  outside.current = !inside;
  const comeIn = useRef(() => {});
  useEffect(() => {
    if (!host.current) return;
    const scene = new World(host.current, {
      onOpen: (path) => (path === 'note' ? pickUp() : path === 'about' && next.current ? next.current() : path ? go(path) : out.current()),
      onComeIn: () => comeIn.current(),
      onPet: (name) => name === 'Strawberry' && did('dog'),
      outside: outside.current,
      note: onFloor.current,
      labels: PLACES,
      still,
    });
    world.current = scene;
    void scene.load();
    return () => {
      scene.destroy();
      world.current = null;
    };
  }, [go, did, pickUp, still]);

  const wayIn = useWayIn({ world, inside, direct: !!zone, still, onArrive: useCallback(() => go(null, true), [go]) });
  comeIn.current = wayIn.comeIn;

  // Bring the camera up to the place, beside its card if it has one.
  useEffect(() => {
    const el = card.current;
    // The keyboard shouldn't wander behind something that covers the room.
    for (const behind of [name.current, host.current]) if (behind) behind.inert = !!zone && COVERS.includes(zone);
    const inset = !el ? undefined : narrow || zone === 'about' ? { right: 0, bottom: el.offsetHeight, top: name.current?.offsetHeight ?? 0 } : { right: el.offsetWidth + 16, bottom: 0, top: 0 };
    world.current?.focus(zone, inset);
    if (el) {
      el.scrollTo(0, 0);
      // Enter goes on talking
      (el.querySelector<HTMLElement>('.more') ?? el).focus({ preventScroll: true });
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
      <Welcome cramped={cramped} going={wayIn.going} gone={inside} onComeIn={wayIn.comeIn} />
      <div className="way-in" aria-hidden="true" />

      <header ref={name} className="masthead" data-away={!(inside || wayIn.past) || undefined}>
        <h1>
          <a
            href={import.meta.env.BASE_URL}
            title="Back outside"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              if (!inside) return;
              wayIn.walkOut();
              go('');
            }}
          >
            {PROFILE.name} <span lang="zh-Hans">{PROFILE.chineseName}</span>
          </a>
        </h1>
        <p>{cramped ? PROFILE.shortTagline : PROFILE.tagline}</p>
        <Links />
      </header>

      <main ref={host} className="world" data-near={zone ?? undefined} aria-label="Zhi Hang's bedroom, drawn from above" />

      {inside && !zone && (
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

      {note && (
        <Quests
          done={done}
          from={note.from}
          byKey={note.byKey}
          away={!inside || !!zone}
          cramped={cramped}
          still={still}
          onPoint={(quest) => world.current?.light(quest && (quest.pets ?? quest.opens ?? null))}
          onGo={({ opens, pets }) => (pets ? world.current?.pet(pets) : go(opens!))}
          onAll={() => world.current?.celebrate(THANKS)}
        />
      )}

      <ViewBoundary key={`view-${zone}`} onLeave={() => go(null)}>
        <Suspense
          fallback={
            <div className="view-status" role="status">
              <p>Opening {PLACES.find((place) => place.id === zone)?.title}…</p>
              <button type="button" onClick={() => go(null)}>Back to the room</button>
            </div>
          }
        >
          {zone === 'shelf' && <ShelfView open={!!sub} onBack={stepOut} />}
          {zone === 'piano' && <PianoView open={!!sub} onPlay={() => did('piano')} onBack={stepOut} />}
          {zone === 'map' && <MapView country={sub} city={city} onGo={go} onBack={stepOut} />}
          {zone === 'desk' && <Desktop front={sub} onGo={go} onBack={stepOut} />}
        </Suspense>
        {zone === 'about' && <Talk box={card} next={next} still={still} narrow={narrow} onPoint={point} onClose={() => go(null)} />}
        {zone === 'shelf' && sub && <BookCard panel={card} onClose={back} />}
        {zone === 'piano' && sub && <PianoCard panel={card} onClose={back} />}
      </ViewBoundary>
      {zone && !knows && !city && !((zone === 'shelf' || zone === 'piano') && sub) && HINTS[zone] && (
        <p key={zone === 'map' ? sub : zone} className="hint" aria-hidden="true">
          {HINTS[zone]}
        </p>
      )}
    </>
  );
}
