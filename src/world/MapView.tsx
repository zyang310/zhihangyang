import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { FINER, WORLD, locate } from './atlas';
import { CITIES, slug, type City } from './cities';
import type { Box } from './closeup';
import { CITY_NOTES, COUNTRY_NOTES, cityOf } from './content';
import { UNIT, closeUpsOf, lookAt, type CloseUp, type Room } from './country';
import { Drawing } from './Drawing';
import { Frame, type Win } from './Frame';
import { useOutside } from './outside';
import { finishedPicture, order } from './painter';
import { PhotoGrid } from './PhotoGrid';
import { lineUp } from './pictures';
import { Pin } from './Pin';
import { BIG_MAP } from './room';
import { StepBack } from './StepBack';
import { Words } from './Words';

type Shapes = [number, number][][];
const BOX = { x: 0, y: 0, ...BIG_MAP };
const outline = (shapes: Shapes) => shapes.map((pts) => `M${pts.map(([x, y]) => `${(x * BIG_MAP.w).toFixed(3)} ${(y * BIG_MAP.h).toFixed(3)}`).join('L')}Z`).join('');
/** A ring around a country too small to click. */
const ring = (shapes: Shapes) => {
  const xs = shapes.flat().map(([x]) => x * BIG_MAP.w);
  const ys = shapes.flat().map(([, y]) => y * BIG_MAP.h);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { cx: (left + right) / 2, cy: (top + bottom) / 2, r: Math.max(0.3, Math.hypot(right - left, bottom - top) / 2) };
};
const DETAIL = window.devicePixelRatio >= 1.5 ? 1.5 : 1;

const REM = parseFloat(getComputedStyle(document.documentElement).fontSize);

interface Size {
  w: number;
  h: number;
}

const narrow = ({ w }: Size) => w <= 720;

/** A city's window as it was left: moved, resized, or (until then) wherever it goes by itself. */
interface Placed extends Partial<Win> {
  city?: string;
  /** It was made this tall for another city, so this one's window is only as tall if it needs to be. */
  loose?: boolean;
}
const place = (size: Size, placed: Placed): Win => {
  const usual = Math.min(36 * REM, Math.max(22 * REM, size.w * 0.38)) - 1.2 * REM;
  const w = Math.min(placed.w ?? usual, size.w - 16);
  const x = Math.max(8, Math.min(placed.x ?? size.w, size.w - w - (placed.x === undefined ? 1.2 * REM : 8)));
  return { x, y: placed.y ?? 1.2 * REM, w, h: placed.h, z: 1, full: placed.full };
};

/** The part of the screen left for the map: below its name, and beside the city's window (above it, on a phone). */
const roomFor = (size: Size, win?: Win): Room => {
  const { w, h } = size;
  const room = { w, h, top: (narrow(size) ? 3.4 : 4.4) * REM, left: 0, right: 0, bottom: 0 };
  if (win && narrow(size)) room.bottom = Math.min(h * MOST, win.h ? win.h + 0.5 * REM : h * 0.56);
  else if (win && win.x + win.w / 2 < w / 2) room.left = Math.min(w * MOST, win.x + win.w);
  else if (win) room.right = Math.min(w * MOST, w - win.x);
  return room;
};
/** A window bigger than this share of the screen starts to cover the country. */
const MOST = 0.68;
/** With no window open, and with one nobody has touched. */
const usualRooms = (size: Size) => [roomFor(size), roomFor(size, place(size, {}))];

/** A city's name and its pin, or a dot. */
function Spot({ city, href, here }: { city: City; href?: string; here: boolean }) {
  const [x, y] = locate(city.at);
  const side = city.side ?? city.pin ?? 'right';
  const props = {
    className: `city city-${side}${city.pin ? ` city-pinned lean-${city.pin}` : ''}${city.low ? ' city-low' : ''}${city.minor ? ' city-minor' : ''}`,
    style: { left: `${x * 100}%`, top: `${y * 100}%` },
  };
  const inside: ReactNode = (
    <>
      {city.pin ? <Pin lean={city.pin} /> : <i />}
      <span>{city.name}</span>
    </>
  );
  return href ? (
    <a href={href} aria-current={here || undefined} {...props}>
      {inside}
    </a>
  ) : (
    <div {...props}>{inside}</div>
  );
}

/** What Zhi Hang did in a city. */
function CityPage({ id }: { id: string }) {
  const { when, body, photos, spots } = CITY_NOTES[id];
  return (
    <>
      {when && <p className="when">{when}</p>}
      {body && <Words text={body} />}
      {photos && <PhotoGrid photos={photos} />}
      {spots?.map(({ name, photos }) => (
        <section key={name} className="spot">
          <h3>{name}</h3>
          <PhotoGrid photos={photos} />
        </section>
      ))}
    </>
  );
}

/**
 * A country's finer painting on the map. Going straight to another country, the one showing more of the map lies
 * under the other, which fades in or out: the world map between them would be a blur at that size.
 */
interface Near extends CloseUp {
  /** The whole map before any zooming. */
  home: Box;
  under?: boolean;
  /** The last country's, until the map has moved on. */
  gone?: boolean;
}

/**
 * It's laid out as big as it's painted and shrunk to its place on the map. Laid out small, it would be put on a whole
 * pixel, which the zoom makes many times bigger, and two paintings of one coast would lie side by side.
 */
const placeNear = ({ area, box, home }: Near) => {
  const width = box.w * UNIT;
  return { width, transform: `translate(${area.x * home.w}px, ${area.y * home.h}px) scale(${(area.w * home.w) / width})` };
};

const overlap = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Has a country painted at the size it'll be seen. */
const paintUp = (one: CloseUp, now = false) => order({ name: one.name, area: one.area, box: one.box, detail: DETAIL }, now);

/** The finer painting, once there is one. Until then the world map shows, a little blurred. */
function NearPicture({ one }: { one: Near }) {
  const [, setReady] = useState(false);
  const picture = finishedPicture(one.name);
  useEffect(() => {
    let here = true;
    void paintUp(one, true).then(() => here && setReady(true));
    return () => {
      here = false;
    };
  }, [one]);
  const { w, h } = one.box;
  return (
    <span className="drawing" style={{ aspectRatio: `${w} / ${h}` }}>
      {picture && <img src={picture.src} alt="" draggable={false} decoding="sync" style={lineUp(picture, one.box)} />}
    </span>
  );
}

interface Props {
  country?: string;
  city?: string;
  onGo(path: string | null): void;
  onBack(): void;
}

/** The world map, up close and facing you. Clicking a country zooms in on it, a pin there opens a window, and the sea leads back out. */
export function MapView({ country, city, onGo, onBack }: Props) {
  const self = useRef<HTMLElement>(null);
  const table = useRef<HTMLDivElement>(null);
  /** The place the world map takes up, and the map itself, which zooms. */
  const sheet = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const places = useRef<HTMLElement>(null);
  const spots = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ w: window.innerWidth, h: window.innerHeight });
  const [near, setNear] = useState<Near[]>([]);
  const open = COUNTRY_NOTES.find((c) => c.id === country);
  const visiting = cityOf(country, city);
  // The country stays drawn while the map zooms back out
  const [lately, setLately] = useState(open);
  if (open && open !== lately) setLately(open);

  // Every city's window opens where the last one was left. The map moves over once it's let go.
  const [placed, setPlaced] = useState<Placed>({});
  const [aim, setAim] = useState<Placed>(placed);
  if (placed.city !== city) {
    const next = { ...placed, city, full: false, loose: true };
    setPlaced(next);
    setAim(next);
  }
  const win = place(size, placed);
  const space = roomFor(size, win);
  /** Too little map beside the window for the names of cities nobody's been to. */
  const cramped = !!visiting && space.w - space.left - space.right < 44 * REM;

  /** Where the whole map is laid out, before any zooming. */
  const home = (): Box | undefined => {
    const [view, world] = [table.current, sheet.current];
    if (!view || !world) return;
    // To the fraction of a pixel, which zooming in makes whole ones
    const { width, height } = getComputedStyle(world);
    return { x: world.offsetLeft - view.scrollLeft, y: world.offsetTop, w: parseFloat(width), h: parseFloat(height) };
  };

  // A phone shows part of the world at a time, starting at Asia. The countries get painted in the meantime.
  useLayoutEffect(() => {
    const [view, world] = [table.current, sheet.current];
    if (view && world) {
      const { offsetLeft: x, offsetWidth: w } = world;
      view.scrollLeft = Math.min(x + locate(COUNTRY_NOTES[0].at)[0] * w - view.clientWidth / 2, w + x * 2 - view.clientWidth);
    }
    const soon = setTimeout(() => {
      const [at, now] = [home(), { w: window.innerWidth, h: window.innerHeight }];
      if (!at) return;
      for (const { id } of COUNTRY_NOTES) void paintUp(closeUpsOf(id, at, usualRooms(now))[0]);
    }, 900);
    return () => clearTimeout(soon);
  }, []);

  useEffect(() => {
    let wait = 0;
    const onResize = () => {
      clearTimeout(wait);
      wait = window.setTimeout(() => setSize({ w: window.innerWidth, h: window.innerHeight }), 120);
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(wait);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // The camera. The names ride along on a layer of their own, so they keep their size while the map grows.
  const shown = useRef<{ size: Size; country?: string }>();
  useLayoutEffect(() => {
    const [world, names, at] = [map.current, spots.current, home()];
    if (!world || !at) return;
    const room = roomFor(size, place(size, aim));
    const to = open ? lookAt(open.id, at, visiting ? room : roomFor(size)) : at;

    const before = shown.current;
    shown.current = { size, country: open?.id };
    const put = (el: HTMLElement | null, box: Box, moving: boolean) => {
      if (!el) return;
      if (!moving) el.style.transition = 'none';
      if (el === world) el.style.transform = `translate(${box.x - at.x}px, ${box.y - at.y}px) scale(${box.w / at.w})`;
      else Object.assign(el.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
      if (moving) return;
      void el.offsetWidth;
      el.style.transition = '';
    };
    const moving = !!before && before.size === size;
    // Names that were just added start where the map is now
    if (moving && open && before.country !== open.id) put(names, before.country ? to : at, false);
    world.dataset.moving = '';
    put(world, to, moving);
    put(names, to, moving);
    const trips = world.getAnimations().map((trip) => trip.finished);
    void Promise.allSettled(trips).then(() => {
      // Unless it's already on its way somewhere else
      if (!world.getAnimations().length) delete world.dataset.moving;
    });

    if (!open) return;
    let here = true;
    const next = closeUpsOf(open.id, at, usualRooms(size), visiting && room).map((one): Near => ({ ...one, home: at }));
    const made = next.map((one) => paintUp(one, true));
    const show = () => {
      if (!moving || !before.country || before.country === open.id) return setNear(next);
      const swap = () =>
        setNear((had) => {
          const old = had.filter((one) => !one.gone).map((one): Near => ({ ...one, gone: true }));
          // Far apart, there's nothing to line up, and each fades by itself
          if (!old.some((one) => overlap(one.area, next[0].area))) return [...old, ...next];
          const [below, above] = old[0].area.w > next[0].area.w ? [old, next] : [next, old];
          return [...below.map((one) => ({ ...one, under: true })), ...above.map((one) => ({ ...one, under: false }))];
        });
      if (next.every(({ name }) => finishedPicture(name))) return swap();
      // The last country stays until this one is painted
      void Promise.all(made).then(() => here && swap());
    };
    // Something this big would hold up a map that's on the move
    const wait = moving && before.country === open.id ? setTimeout(show, 800) : show();
    return () => {
      here = false;
      clearTimeout(wait ?? undefined);
    };
  }, [open, visiting, size, aim]);

  useEffect(() => {
    if (!near.some((one) => one.gone)) return;
    const done = setTimeout(() => setNear((had) => had.filter((one) => !one.gone)), 800);
    return () => clearTimeout(done);
  }, [near]);

  // The keyboard follows, and comes back to what it left.
  const last = useRef<{ country?: string; city?: string }>({});
  useEffect(() => {
    const was = last.current;
    last.current = { country, city };
    if (places.current) places.current.inert = !!country;
    if (city) return; // its window takes over
    const back = country ? was.city && spots.current?.querySelector<HTMLElement>(`[href="#map/${country}/${was.city}"]`) : was.country && places.current?.querySelector<HTMLElement>(`[href="#map/${was.country}"]`);
    (back || (country ? spots.current : self.current))?.focus({ preventScroll: true });
  }, [country, city]);

  // The country you're in is no way out, unless a window is open. Its neighbours lead to themselves.
  const outside = useOutside(visiting ? '.window, .elsewhere' : '.window, path, circle', onBack);

  return (
    <section {...outside} ref={self} className={`atlas${open ? ' atlas-open' : ''}`} tabIndex={-1} aria-label="Where Zhi Hang has been">
      <div ref={table} className="atlas-table">
        <div ref={sheet} className="atlas-sheet">
          <div ref={map} className="atlas-map">
            <Drawing name="map" box={BOX} />
            {near.map((one) => (
              <div key={one.name} className={`atlas-near${one.under ? ' near-under' : one.gone ? ' near-leaving' : ''}`} style={placeNear(one)}>
                <NearPicture one={one} />
              </div>
            ))}
            <svg viewBox={`0 0 ${BIG_MAP.w} ${BIG_MAP.h}`} aria-hidden="true">
              {COUNTRY_NOTES.map(({ id, small }) => {
                if (id === open?.id) return <path key={id} d={outline(FINER.countries[id])} />;
                const go = { className: 'elsewhere', onClick: () => onGo(`map/${id}`) };
                // Only from far away: up close it's big enough
                return small && !open ? <circle key={id} {...go} {...ring(WORLD.countries[id])} /> : <path key={id} {...go} d={outline((open ? FINER : WORLD).countries[id])} />;
              })}
            </svg>
            <nav ref={places} className="places" aria-label="Countries">
              {COUNTRY_NOTES.map(({ id, name, at, beside }) => {
                const [x, y] = locate(at);
                return (
                  <a key={id} href={`#map/${id}`} className={`place${beside ? ` place-${beside}` : ''}`} style={{ left: `${x * 100}%`, top: `${y * 100}%` }}>
                    {name}
                  </a>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
      {lately && (
        <div key={lately.id} ref={spots} className="cities" tabIndex={-1} role="group" aria-label={`Cities in ${lately.name}`} data-tight={cramped || undefined}>
          {CITIES[lately.id].map((spot) => {
            const id = slug(spot.name);
            return <Spot key={id} city={spot} href={cityOf(lately.id, id) && `#map/${lately.id}/${id}`} here={spot === visiting} />;
          })}
        </div>
      )}
      <header>
        <StepBack to={open ? 'Back to the world map' : 'Back to the room'} onClick={() => onGo(open ? 'map' : null)} />
        {open ? (
          <h2>{open.name}</h2>
        ) : (
          <p className="atlas-key">
            <span className="visited">Visited</span>
            <span className="home">Home</span>
            <span className="pinned">Cities I’ve been to</span>
          </p>
        )}
      </header>
      {open && visiting && city && (
        <div className="atlas-side">
          <Frame
            key={city}
            title={visiting.name}
            className="city-window"
            win={{ ...win, h: placed.loose ? undefined : win.h }}
            limit={(placed.loose && win.h) || (narrow(size) && !win.h && roomFor(size, win).bottom - 0.5 * REM) || undefined}
            sheet={narrow(size)}
            front
            onClose={() => onGo(`map/${open.id}`)}
            onChange={(change) => setPlaced((now) => ({ ...now, ...change, loose: change.h ? false : now.loose }))}
            onDone={() => setAim(placed)}
          >
            <CityPage id={city} />
          </Frame>
        </div>
      )}
    </section>
  );
}
