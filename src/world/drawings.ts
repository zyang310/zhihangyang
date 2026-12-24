import { ICONS, WALLPAPER } from './art';
import { BEDROOM, CHIP, PHONE, PIANO } from './bedroom';
import * as c from './closeup';
import * as n from './note';
import * as o from './objects';
import type { P3 } from './paint';
import { paint, toBlob, type Draw } from './pen';
import { LOOKS, person, type Pose, type View } from './person';
import * as pets from './pets';
import * as p from './piano';
import { shadows, slab } from './place';
import { posters } from './posters';
import * as r from './room';
import { LONG, ROUND, cloudAt, hills, sunAt } from './scenery';
import * as s from './shelf';
import * as t from './portrait';
import { dawn, lawn, stones } from './yard';

// Every drawing on the site, by name. The site doesn't draw them itself: `npm run paint` paints each one into
// src/assets/painted, and visitors get the finished pictures. Run it again after changing any drawing.

interface Painting {
  draw: Draw;
  /** For its own randomness: another number is another take on the same drawing. */
  seed?: number;
  frame?: number;
  /** How many times the usual number of pixels, for things that are seen close up or far away. */
  detail?: number;
}

// ─── The room ───────────────────────────────────────────────────────────────
const { ROOM, SHELF } = r;

/** One of the things in objects.ts at a new size and place. `was` is the floor position it was drawn around. */
const mini = (draw: Draw, was: P3, k: number, to: P3): Draw => (pen) => pen.mini(was, to, k, draw);

/** Something on a shelf: how far along from the near end, which row, and the bookcase's edges in front of it. */
const figurine = (draw: Draw, was: P3, k: number, along: number, row: number): Draw => (pen) => {
  // Near the front, or the shelf above would hide its top
  pen.through(r.opening(row), mini(draw, was, k, [SHELF.x + 0.66, SHELF.y + SHELF.d - along, r.onShelf(row)]));
};

const FLOOR: Draw = (pen) => {
  slab(pen, [0, 0, ROOM.w, ROOM.d], '#eec48e', '#b98452');
  r.boards(pen);
  shadows(pen, BEDROOM.tiles[0], '#cf9d66');
};

/** What's in bedroom.ts, by the names it has there. A seed is one take on a drawing's randomness: keep it, and it stays the same. */
const FURNITURE: Record<string, [seed: number, draw: Draw, detail?: number]> = {
  walls: [1, r.walls],
  map: [2, r.worldMap, 2],
  posters: [21, posters, 3],
  rug: [4, r.rug],
  note: [22, n.lying, 3],
  bed: [5, r.bed],
  bookcase: [6, r.bookshelf, 2],
  reading: [7, (pen) => pen.through(r.opening(1), mini(r.reading(0, 0, 0), [0, 0, 0], 0.6, [SHELF.x + 0.74, SHELF.y + SHELF.d - 0.78, r.onShelf(1)])), 2],
  well: [8, figurine(o.oldWell, [10.3, 6, 0], 0.13, 0.75, 3), 2],
  cat: [9, mini(o.cat, [6.75, 2.28, 1.09], 0.85, [0.44, 4.35, SHELF.h]), 2],
  takeout: [10, o.takeout(0.46, 5.35, SHELF.h), 2],
  desk: [11, r.desk, 2],
  chip: [12, mini(o.chip, [6.6, 11, 0], 0.36, CHIP), 2],
  monitor: [13, r.monitor, 2],
  phone: [14, mini(o.phone, [13.37, 10.67, 0], 0.4, PHONE), 2],
  chair: [15, r.chair, 2],
  piano: [16, mini(o.piano, [4.75, 6.35, 0], 1.12, PIANO), 2],
  bench: [17, mini(o.bench, [5.35, 7.5, 0], 1.12, [PIANO[0] + 0.62, 1.55, 0]), 2],
  // The animals are drawn at 0,0 and moved to where they are
  strawberry: [18, pets.strawberry(0, 0), 2],
  sesame: [19, pets.sesame(0, 0), 2],
  sunshine: [20, pets.sunshine(0, 0), 2],
};

const SCENERY: Record<string, Draw> = {
  sun: sunAt(10.9, -2.3),
  'hills-left': hills(4.4, [[-12.2, 2.7, 1.6], [-10.3, 3.5, 1.7]], '#b9cfcb'),
  'hills-right': hills(5.6, [[13, 4.2, 1.8], [15.3, 3, 1.5], [14.2, 2.3, 1.4]], '#b9cfcb'),
  'cloud-1': cloudAt(11.7, -1.5, 1.05, LONG),
  'cloud-2': cloudAt(-10.9, 2.6, 0.75, ROUND),
  'cloud-3': cloudAt(-8.7, 5.9, 1.05, LONG),
  'cloud-4': cloudAt(-4.6, 7.75, 0.9, ROUND),
  'cloud-5': cloudAt(0.7, 10.35, 0.85, ROUND),
  'cloud-6': cloudAt(5.9, 9.55, 1.1, LONG),
  'cloud-7': cloudAt(9.4, 7.65, 0.85, ROUND),
  'cloud-8': cloudAt(12.6, 6.6, 1, LONG),
};

/** Outside. These are seen from closer than the rest. */
const YARD: Record<string, [seed: number, draw: Draw, detail: number]> = {
  dawn: [90, dawn, 1],
  'dawn-hills': [91, hills(11.7, [[10.6, 1.9, 1.3], [12.2, 2.6, 1.6]], '#b9cfcb'), 2],
  'dawn-cloud-1': [92, cloudAt(12.95, 10.5, 0.75, LONG), 2],
  'dawn-cloud-2': [93, cloudAt(14.2, 9.6, 0.6, ROUND), 2],
  stones: [94, stones, 2],
  lawn: [95, lawn, 2],
};

const room: [string, Painting][] = [
  ['room-floor', { draw: FLOOR, seed: 3 }],
  ...BEDROOM.tiles[0].sprites.flatMap(({ name, frames = 1, pet }) => {
    const [seed, draw, detail] = FURNITURE[name];
    // Animals have two more pictures, for walking
    return Array.from({ length: frames + (pet ? 2 : 0) }, (_, frame): [string, Painting] => [`room-${name}${frame ? `-${frame}` : ''}`, { draw, seed, frame, detail }]);
  }),
  ...BEDROOM.scenery.map(({ name }, i): [string, Painting] => [`room-${name}`, { draw: SCENERY[name], seed: 70 + i }]),
  ...[...BEDROOM.way.backdrop, ...BEDROOM.way.ground].map(({ name }): [string, Painting] => {
    const [seed, draw, detail] = YARD[name];
    return [`room-${name}`, { draw, seed, detail }];
  }),
  ...(['front', 'back'] as View[]).flatMap((view) =>
    ([0, 1, 2] as Pose[]).map((pose): [string, Painting] => [`me-${view}-${pose}`, { draw: (pen) => person(pen, 0, 0, 0, LOOKS.now, view, pose), seed: 9 + pose, detail: 3 }]),
  ),
  ['heart', { draw: r.heart, seed: 7, detail: 2 }],
];

// ─── Up close ───────────────────────────────────────────────────────────────
const named = (prefix: string, draws: Record<string, Draw>, detail?: number) => Object.entries(draws).map(([name, draw]): [string, Painting] => [`${prefix}-${name}`, { draw, detail }]);

export const PAINTINGS: Record<string, Painting> = Object.fromEntries([
  ...room,
  ...named('icon', ICONS),
  ...named('screen', WALLPAPER),
  ['wall', { draw: c.wall, detail: 0.5 }],
  ['desk-top', { draw: c.deskTop }],
  // Stretched to fit the window, except along its edges (see .case in world.css)
  ['desk-case', { draw: c.monitorCase(4) }],
  ['desk-map', { draw: r.bigMap }],
  ...named('desk', { chip: c.chip, phone: c.phone }, 2),
  ['shelf-floor', { draw: s.floor, detail: 0.6 }],
  ['shelf-bed', { draw: s.bed }],
  ...named('shelf', { case: s.bookcase, reading: s.reading, well: s.oldWell, takeout: s.takeout, cat: s.luckyCat }, 1.5),
  ['map', { draw: r.bigMap, detail: 1.5 }],
  ...[0, 1, 2].map((frame): [string, Painting] => [`talk-me${frame ? `-${frame}` : ''}`, { draw: t.portrait, seed: 12, frame, detail: 2 }]),
  ...named('talk', { wide: t.wide, tall: t.tall, tag: t.tag }, 1.5),
  ['note-mark', { draw: n.mark, seed: 7, detail: 2 }],
  ['note-sheet', { draw: n.sheet, seed: 5, detail: 1.5 }],
  ...named('pin', { left: (pen) => r.pin(pen, [0, 0], -1, 1), right: (pen) => r.pin(pen, [0, 0], 1, 1) }, 1.2),
  // Last, because these are fetched in this order and the piano is what people are least likely to open first
  ['piano-body', { draw: p.pianoBody }],
  ['piano-keys', { draw: p.pianoKeys, detail: 1.5 }],
  ['piano-keys-1', { draw: p.pianoKeys, frame: 1, detail: 1.5 }],
  ['piano-canon', { draw: p.canon }],
  ['piano-page', { draw: p.page }],
  ['piano-end', { draw: p.bookEnd }],
  ['piano-end-1', { draw: p.bookEnd, frame: 1 }],
  ...p.BOOKS.map((_, i): [string, Painting] => [`piano-book-${i}`, { draw: p.book, frame: i }]),
]);

/** Paints one of them. For scripts/paint.mjs, which runs this in a browser. */
export async function paintOne(name: string) {
  const { draw, seed = 11, frame = 0, detail = 1 } = PAINTINGS[name];
  const { canvas, x, y, w, h } = paint(draw, seed, frame, detail);
  const bytes = new Uint8Array(await (await toBlob(canvas)).arrayBuffer());
  let file = '';
  for (let i = 0; i < bytes.length; i += 8192) file += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return { at: [x, y, w, h], file: btoa(file) };
}
