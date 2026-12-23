import * as o from './objects';
import { oval, type P2 } from './paint';
import type { Draw } from './pen';
import { LOOKS, person } from './person';
import { sesame, strawberry, sunshine } from './pets';
import { LONG, ROUND, cloudAt, hills } from './scenery';

// Drawings for the computer: its icons, and the hills on its wallpaper.

const portrait = (look: (typeof LOOKS)[keyof typeof LOOKS]): Draw => (pen) => person(pen, 0, 0, 0, look);

export const ICONS: Record<string, { draw: Draw }> = {
  home: { draw: portrait(LOOKS.now) },
  'project-hub': { draw: o.board },
  bittle: { draw: o.phone },
  hack110: { draw: o.desk },
  bookshelf: { draw: o.shelf },
  restaurant: { draw: o.takeout(0, 0) },
  copenhagen: { draw: o.boat },
  'comp311-uta': { draw: o.chip },
  'pearl-hack': { draw: o.oyster },
  'before-college': { draw: portrait(LOOKS.kid) },
  college: { draw: o.oldWell },
};

/** The wallpaper is this many units across and down. */
export const WALL = { x: 0, y: 0, w: 18, h: 11 };

/** An animal at a place in the picture rather than on the floor, with a shadow this wide. */
const at = (pet: (x: number, y: number) => Draw, x: number, y: number, wide: number): Draw => (pen) => {
  pen.shape(oval(x + wide * 0.12, y, wide, wide * 0.2, 22), '#7fae78', 3, false);
  pet(y + x / 2, y - x / 2)(pen);
};

const ground = (top: P2[], color: string, blades: string): Draw => (pen) => {
  pen.shape([[-1, 13], ...top, [19, 13]], color, 3);
  for (let i = 0; i < 46; i++) {
    const x = pen.rnd() * 18;
    const k = top.findIndex(([tx]) => tx > x);
    const [[ax, ay], [bx, by]] = [top[k - 1], top[k]];
    const y = ay + ((by - ay) * (x - ax)) / (bx - ax) + 0.25 + pen.rnd() * 1.4;
    for (const lean of [-0.09, 0, 0.09]) pen.mark([[x + lean * 0.4, y], [x + lean, y - 0.16 - pen.rnd() * 0.08]], 0.028, blades);
  }
};

export const WALLPAPER: { name: string; draw: Draw; fades?: boolean; drifts?: boolean }[] = [
  { name: 'far-hills', draw: hills(8.8, [[1.2, 3.6, 2.4], [4.4, 5, 2.6], [8.2, 3.4, 2.5], [12.2, 5.6, 2.9], [16.2, 4.1, 2.7]], '#a8cbc4'), fades: true },
  { name: 'wall-clouds', draw: (pen) => [cloudAt(3.4, 2.5, 1, LONG), cloudAt(13.9, 2.1, 0.8, ROUND), cloudAt(9.4, 4.4, 0.8, LONG)].forEach((draw) => draw(pen)), drifts: true },
  { name: 'near-hills', draw: hills(10.6, [[-0.4, 3.2, 2.9], [6.4, 2.7, 3], [10.4, 2.2, 2.4], [17.4, 3.5, 3.2]], '#86b5a4') },
  { name: 'meadow', draw: ground([[-1, 9], [2, 8.75], [5, 8.95], [9, 9.35], [13, 9.1], [16, 8.7], [19, 8.8]], '#9cc487', '#5f9a6a') },
  { name: 'wall-pets', draw: (pen) => [at(strawberry, 14.1, 9.95, 0.9), at(sesame, 12.4, 10.2, 0.54), at(sunshine, 15.9, 10.15, 0.48)].forEach((draw) => draw(pen)) },
];
