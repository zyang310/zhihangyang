import * as o from './objects';
import type { P2, P3 } from './paint';
import type { Draw } from './pen';
import * as pets from './pets';
import { slab, tile, type Place, type Sprite } from './place';
import * as r from './room';
import { LONG, ROUND, cloudAt, hills, sunAt } from './scenery';

// Zhihang's bedroom. To move something, change its numbers here; furniture that other things sit
// on (BED, SHELF, DESK) keeps its position in room.ts.

const { ROOM, BED, SHELF, DESK, CHAIR } = r;

/** One of the things in objects.ts at a new size and place. `was` is the floor position it was drawn around. */
const mini = (draw: Draw, was: P3, k: number, to: P3): Draw => (pen) => pen.mini(was, to, k, draw);

/** Something on a shelf: how far along from the near end, which row, and the bookcase's edges in front of it. */
const figurine = (draw: Draw, was: P3, k: number, along: number, row: number): Sprite => ({
  draw: (pen) => {
    // Near the front, or the shelf above would hide its top
    pen.through(r.opening(row), mini(draw, was, k, [SHELF.x + 0.66, SHELF.y + SHELF.d - along, r.onShelf(row)]));
  },
  at: [0, 0, 0, 0],
  onTop: true,
  detail: 2,
  opens: 'shelf',
});

const PIANO: P3 = [9.05, 0.12, 0];
const CHIP: P3 = [DESK.x + 0.36, DESK.y + 0.5, DESK.z];
const PHONE: P3 = [DESK.x + 2.9, DESK.y + 0.95, DESK.z];

/** Something sitting on the furniture before it. */
const onTop = { at: [0, 0, 0, 0] as [number, number, number, number], onTop: true, detail: 2 as const };

/** An animal, where it starts out, how often it swishes its tail, how much room it takes and how fast it walks. */
const pet = (draw: (x: number, y: number) => Draw, name: string, [x, y]: P2, every: number, w: number, pace: number): Sprite => ({
  draw: draw(0, 0),
  at: [x - w, y - w, x + w, y + w],
  pet: name,
  pace,
  frames: 2,
  every,
  noShadow: true,
  detail: 2,
});

export const BEDROOM: Place = {
  size: [12, 9],
  view: { x0: -9.9, x1: 12.5, y0: -5.4, y1: 11.3 },
  phone: { x: 0, y: 3.3, u: 26 },
  middle: [4.6, 3.2, 1],
  start: [6.6, 5.2],
  tiles: [
    tile(
      [0, 0, ROOM.w, ROOM.d],
      [
        { draw: r.walls, at: [0, 0, 0, 0], back: true },
        { draw: r.worldMap, at: [0, 0, 0, 0], back: true, opens: 'map', detail: 2 },
        { draw: r.poster, at: [0, 0, 0, 0], back: true, opens: 'desk/hack110' },
        { draw: r.rug, at: [0, 0, 0, 0], back: true },

        { draw: r.bed, at: [BED.x, BED.y, BED.x + BED.w, BED.y + BED.d] },

        { draw: r.bookshelf, at: [SHELF.x, SHELF.y, SHELF.x + SHELF.w, SHELF.y + SHELF.d], opens: 'shelf', detail: 2 },
        { draw: (pen) => pen.through(r.opening(1), mini(r.reading(0, 0, 0), [0, 0, 0], 0.6, [SHELF.x + 0.74, SHELF.y + SHELF.d - 0.78, r.onShelf(1)])), ...onTop, opens: 'shelf' },
        figurine(o.oldWell, [10.3, 6, 0], 0.13, 0.75, 3),
        { draw: mini(o.cat, [6.75, 2.28, 1.09], 0.85, [0.44, 4.35, SHELF.h]), ...onTop, opens: 'shelf', frames: 2, every: 700 },
        { draw: o.takeout(0.46, 5.35, SHELF.h), ...onTop, opens: 'desk/restaurant' },

        { draw: r.desk, at: [DESK.x, DESK.y, DESK.x + DESK.w, DESK.y + DESK.d], opens: 'desk', detail: 2 },
        { draw: mini(o.chip, [6.6, 11, 0], 0.36, CHIP), ...onTop, opens: 'desk' },
        { draw: r.monitor, ...onTop, opens: 'desk', frames: 2, every: 1400 },
        { draw: mini(o.phone, [13.37, 10.67, 0], 0.4, PHONE), ...onTop, opens: 'desk' },
        { draw: r.chair, at: [CHAIR.x, CHAIR.y, CHAIR.x + CHAIR.w, CHAIR.y + CHAIR.d], opens: 'desk', detail: 2 },

        { draw: mini(o.piano, [4.75, 6.35, 0], 1.12, PIANO), at: [PIANO[0], PIANO[1], PIANO[0] + 2.36, PIANO[1] + 0.95], opens: 'piano', detail: 2 },
        { draw: mini(o.bench, [5.35, 7.5, 0], 1.12, [PIANO[0] + 0.62, 1.55, 0]), at: [PIANO[0] + 0.62, 1.55, PIANO[0] + 1.72, 2.05], opens: 'piano', detail: 2 },

        pet(pets.strawberry, 'Strawberry', [4.9, 7.95], 420, 0.4, 1.35),
        pet(pets.sesame, 'Sesame', [6.7, 7.75], 1300, 0.28, 0.95),
        pet(pets.sunshine, 'Sunshine', [8, 8.1], 1050, 0.28, 1.1),
      ],
      (pen, shade) => {
        slab(pen, [0, 0, ROOM.w, ROOM.d], '#eec48e', '#b98452');
        r.boards(pen);
        shade('#cf9d66');
      },
    ),
  ],
  spots: {
    shelf: { stand: [2.4, 4.4], tag: [0.5, 6.9, SHELF.h + 0.15], look: [0.75, 5.5, 1.95], fit: [5.4, 7.4] },
    map: { stand: [5.05, 3.1], tag: [3.8, 0, 4.05], look: [3.75, 0, 2.8], fit: [6.4, 6.2] },
    desk: { stand: [7.7, 2.6], tag: [DESK.x + 1.6, DESK.y + 0.4, 2.45], look: [DESK.x + 1.6, DESK.y + 0.6, 1.35], fit: [5.2, 4.4] },
    piano: { stand: [9.2, 2.7], tag: [PIANO[0] + 1.15, 0.4, 1.95], look: [PIANO[0] + 1.05, 0.9, 0.85], fit: [5, 4.4] },
  },
  // Not too close to the bookcase, so nobody sits in front of it
  roam: [2.7, 3.1, 11.3, 8.7],
  scenery: [
    { draw: sunAt(10.9, -2.3), still: true },
    { draw: hills(4.4, [[-12.2, 2.7, 1.6], [-10.3, 3.5, 1.7]], '#b9cfcb'), still: true, fades: true },
    { draw: hills(5.6, [[13, 4.2, 1.8], [15.3, 3, 1.5], [14.2, 2.3, 1.4]], '#b9cfcb'), still: true, fades: true },
    { draw: cloudAt(11.7, -1.5, 1.05, LONG) },
    { draw: cloudAt(-10.9, 2.6, 0.75, ROUND) },
    { draw: cloudAt(-8.7, 5.9, 1.05, LONG), front: true },
    { draw: cloudAt(-4.6, 7.75, 0.9, ROUND), front: true },
    { draw: cloudAt(0.7, 10.35, 0.85, ROUND), front: true },
    { draw: cloudAt(5.9, 9.55, 1.1, LONG), front: true },
    { draw: cloudAt(9.4, 7.65, 0.85, ROUND), front: true },
    { draw: cloudAt(12.6, 6.6, 1, LONG), front: true },
  ],
};
