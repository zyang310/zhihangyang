import { SHAPE, locate, type CountryId } from './atlas';
import type { Box } from './closeup';
import { forget } from './painter';

// Zooming in on a country. The world map grows until the country fills the window, and the part of it
// you then see is painted again with finer coasts.

/** What has to stay in view: west, east, south and north. */
const EDGES: Record<CountryId, [west: number, east: number, south: number, north: number]> = {
  japan: [128.2, 147, 30.7, 45.9],
  china: [72.5, 138, 17.8, 54],
  denmark: [7.6, 15.4, 54.45, 57.9],
  // Only the south, where the pins are
  sweden: [9.6, 19.2, 55.1, 60.2],
  usa: [-125.5, -60.5, 24, 49.8],
};
const PART = Object.fromEntries(
  Object.entries(EDGES).map(([id, [west, east, south, north]]) => {
    const [x, y] = locate([west, north]);
    const [right, bottom] = locate([east, south]);
    return [id, { x, y, w: right - x, h: bottom - y }];
  }),
) as Record<CountryId, Box>;

/** Countries whose painting also shows all of a smaller one you can go straight to, so the map never runs out on the way. */
const BESIDE: Partial<Record<CountryId, CountryId>> = { sweden: 'denmark', china: 'japan' };

/** The window, and how much of its edges is taken. */
export interface Room {
  w: number;
  h: number;
  top: number;
  left: number;
  right: number;
  bottom: number;
}

/** Where the whole world map goes (in the window's pixels) for a country to fill the free part of the room. */
export function lookAt(id: CountryId, home: Box, { w, h, top, left, right, bottom }: Room): Box {
  const { x, y, w: pw, h: ph } = PART[id];
  const pad = Math.min(24, w * 0.03);
  const k = Math.min((w - left - right - pad * 2) / (pw * home.w), (h - top - bottom - pad) / (ph * home.h));
  const [mw, mh] = [home.w * k, home.h * k];
  // Without showing past the edge of the map, if that can be helped
  const place = (want: number, size: number, from: number, to: number) => (size < to - from ? want : Math.max(to - size, Math.min(from, want)));
  return {
    x: place((left + w - right) / 2 - (x + pw / 2) * mw, mw, left, w - right),
    y: place(top + (h - top - bottom - pad) / 2 - (y + ph / 2) * mh, mh, 0, h - bottom),
    w: mw,
    h: mh,
  };
}

export interface CloseUp {
  name: string;
  /** The part of the world map it covers, in shares of its width and height. */
  area: Box;
  box: Box;
  /** How tall the whole world map would be at this size. */
  tall: number;
}

/** Window pixels to a unit of the drawing. */
export const UNIT = 92;

/** The part of the world map seen in these rooms, and a little more on every side. */
function seen(id: CountryId, home: Box, rooms: Room[], extra: number): Box {
  const views = rooms.map((room) => ({ room, map: lookAt(id, home, room) }));
  const span = (from: number[], to: number[]): [number, number] => {
    const [a, b] = [Math.min(...from), Math.max(...to)];
    const start = Math.max(0, a - (b - a) * extra);
    return [start, Math.min(1, b + (b - a) * extra) - start];
  };
  const [x, w] = span(views.map(({ map }) => -map.x / map.w), views.map(({ map, room }) => (room.w - map.x) / map.w));
  const [y, h] = span(views.map(({ map }) => -map.y / map.h), views.map(({ map, room }) => (room.h - map.y) / map.h));
  return { x, y, w, h };
}
const around = (a: Box, b: Box): Box => {
  const [x, y] = [Math.min(a.x, b.x), Math.min(a.y, b.y)];
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
};
const covers = (a: Box, b: Box) => a.x <= b.x && a.y <= b.y && a.x + a.w >= b.x + b.w && a.y + a.h >= b.y + b.h;

let count = 0;
/** A painting big enough for all these rooms, and as sharp as the first of them needs. */
function closeUp(country: CountryId, home: Box, rooms: Room[], had?: CloseUp): CloseUp {
  const tall = lookAt(country, home, rooms[0]).h;
  const beside = BESIDE[country];
  const needs = (extra: number) => {
    const own = seen(country, home, rooms, extra);
    return beside ? around(own, seen(beside, home, rooms, extra)) : own;
  };
  if (had) {
    if (covers(had.area, needs(0)) && had.tall / tall > 0.75 && had.tall / tall < 1.35) return had;
    forget(had.name);
  }
  const area = needs(0.05);
  const [w, h] = [(area.w * tall * SHAPE) / UNIT, (area.h * tall) / UNIT];
  return { name: `map-${country}-${++count}`, area, box: { x: 0, y: 0, w, h }, tall };
}

const kept = new Map<CountryId, CloseUp[]>();
/**
 * The finer paintings of a country, back to front. The first suits the usual rooms, and is enough for most others.
 * One that shows more of the map, beside a big window or one that was moved, gets a painting of its own on top.
 */
export function closeUpsOf(id: CountryId, home: Box, usual: Room[], now?: Room): CloseUp[] {
  const [had, hadOwn] = kept.get(id) ?? [];
  const first = closeUp(id, home, usual, had);
  const enough = !now || covers(first.area, seen(id, home, [now], 0));
  const own = enough ? hadOwn : closeUp(id, home, [now], hadOwn);
  kept.set(id, own ? [first, own] : [first]);
  return enough || !own ? [first] : [first, own];
}
