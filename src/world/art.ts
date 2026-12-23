import * as o from './objects';
import { oval, type P2 } from './paint';
import type { Draw } from './pen';
import { sasShirt } from './room';
import { LOOKS, person } from './person';
import { sesame, strawberry, sunshine } from './pets';
import { LONG, ROUND, cloudAt, hills } from './scenery';

// Drawings for the computer: its icons, and the hills on its wallpaper.

const portrait = (look: (typeof LOOKS)[keyof typeof LOOKS]): Draw => (pen) => person(pen, 0, 0, 0, look);

export const ICONS: Record<string, Draw> = {
  home: portrait(LOOKS.now),
  mogi: o.mogi,
  cloverpatch: o.clover,
  systft: o.hexes,
  'project-hub': o.board,
  bittle: o.phone,
  sas: sasShirt,
  restaurant: o.takeout(0, 0),
  copenhagen: o.boat,
  'comp311-uta': o.chip,
  'pearl-hack': o.oyster,
  'before-college': portrait(LOOKS.kid),
  college: o.oldWell,
};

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

/** From back to front, 18 units across and 11 down. */
export const WALLPAPER: Record<string, Draw> = {
  'far-hills': hills(8.8, [[1.2, 3.6, 2.4], [4.4, 5, 2.6], [8.2, 3.4, 2.5], [12.2, 5.6, 2.9], [16.2, 4.1, 2.7]], '#a8cbc4'),
  clouds: (pen) => [cloudAt(3.4, 2.5, 1, LONG), cloudAt(13.9, 2.1, 0.8, ROUND), cloudAt(9.4, 4.4, 0.8, LONG)].forEach((draw) => draw(pen)),
  'near-hills': hills(10.6, [[-0.4, 3.2, 2.9], [6.4, 2.7, 3], [10.4, 2.2, 2.4], [17.4, 3.5, 3.2]], '#86b5a4'),
  meadow: ground([[-1, 9], [2, 8.75], [5, 8.95], [9, 9.35], [13, 9.1], [16, 8.7], [19, 8.8]], '#9cc487', '#5f9a6a'),
  pets: (pen) => [at(strawberry, 14.1, 9.95, 0.9), at(sesame, 12.4, 10.2, 0.54), at(sunshine, 15.9, 10.15, 0.48)].forEach((draw) => draw(pen)),
};
