import type { P2, P3 } from './paint';
import type { Place, Sprite } from './place';
import { BED, CHAIR, DESK, ROOM, SHELF } from './room';

// Zhi Hang's bedroom: what's in it and where. drawings.ts says what each thing looks like, by the same names. To move
// something, change its numbers here and run `npm run paint`; furniture that other things sit on (BED, SHELF, DESK)
// keeps its position in room.ts.

export const PIANO: P3 = [9.05, 0.12, 0];
export const CHIP: P3 = [DESK.x + 0.36, DESK.y + 0.5, DESK.z];
export const PHONE: P3 = [DESK.x + 2.9, DESK.y + 0.95, DESK.z];

/** The note with the quests on it, in the open part of the floor: its middle, its size, and how far it's turned. */
export const NOTE = { at: [9.55, 6.95] as P2, w: 1.32, d: 1.55, turn: 0.16 };
/** A place on that note, from 0,0 at the start of its title to 1,1 in the opposite corner. */
export function onNote(u: number, v: number): P2 {
  const [a, b] = [(u - 0.5) * NOTE.w, (v - 0.5) * NOTE.d];
  const [c, s] = [Math.cos(NOTE.turn), Math.sin(NOTE.turn)];
  return [NOTE.at[0] + a * c - b * s, NOTE.at[1] + a * s + b * c];
}

/** Something on the walls or the floor. */
const back = (name: string, opens?: string): Sprite => ({ name, opens, at: [0, 0, 0, 0], back: true });
/** Something sitting on the furniture before it. */
const onTop = (name: string, opens: string): Sprite => ({ name, opens, at: [0, 0, 0, 0], onTop: true });

/** An animal, where it starts out, how often it swishes its tail, how much room it takes and how fast it walks. */
const pet = (name: string, [x, y]: P2, every: number, w: number, pace: number): Sprite => ({
  name: name.toLowerCase(),
  at: [x - w, y - w, x + w, y + w],
  pet: name,
  pace,
  frames: 2,
  every,
  noShadow: true,
});

export const BEDROOM: Place = {
  size: [12, 9],
  view: { x0: -9.9, x1: 12.5, y0: -5.4, y1: 11.3 },
  phone: { x: 0, y: 3.3, u: 26 },
  middle: [4.6, 3.2, 1],
  start: [6.6, 5.2],
  tiles: [
    {
      floor: 'floor',
      at: [0, 0, ROOM.w, ROOM.d],
      sprites: [
        back('walls'),
        back('map', 'map'),
        back('posters'),
        back('rug'),
        { ...back('note', 'note'), loose: true },

        { name: 'bed', at: [BED.x, BED.y, BED.x + BED.w, BED.y + BED.d] },

        { name: 'bookcase', at: [SHELF.x, SHELF.y, SHELF.x + SHELF.w, SHELF.y + SHELF.d], opens: 'shelf' },
        onTop('reading', 'shelf'),
        onTop('well', 'shelf'),
        { ...onTop('cat', 'shelf'), frames: 2, every: 700 },
        onTop('takeout', 'desk/restaurant'),

        { name: 'desk', at: [DESK.x, DESK.y, DESK.x + DESK.w, DESK.y + DESK.d], opens: 'desk' },
        onTop('chip', 'desk'),
        { ...onTop('monitor', 'desk'), frames: 2, every: 1400 },
        onTop('phone', 'desk'),
        { name: 'chair', at: [CHAIR.x, CHAIR.y, CHAIR.x + CHAIR.w, CHAIR.y + CHAIR.d], opens: 'desk' },

        { name: 'piano', at: [PIANO[0], PIANO[1], PIANO[0] + 2.36, PIANO[1] + 0.95], opens: 'piano' },
        { name: 'bench', at: [PIANO[0] + 0.62, 1.55, PIANO[0] + 1.72, 2.05], opens: 'piano' },

        pet('Strawberry', [4.9, 7.95], 420, 0.4, 1.35),
        pet('Sesame', [6.7, 7.75], 1300, 0.28, 0.95),
        pet('Sunshine', [8, 8.1], 1050, 0.28, 1.1),
      ],
    },
  ],
  spots: {
    shelf: { stand: [2.4, 4.4], tag: [0.5, 6.9, SHELF.h + 0.15], look: [0.75, 5.5, 1.95], fit: [5.4, 7.4] },
    map: { stand: [5.05, 3.1], tag: [3.8, 0, 4.05], look: [3.75, 0, 2.8], fit: [6.4, 6.2] },
    desk: { stand: [7.7, 2.6], tag: [DESK.x + 1.6, DESK.y + 0.4, 2.45], look: [DESK.x + 1.6, DESK.y + 0.6, 1.35], fit: [5.2, 4.4] },
    piano: { stand: [9.2, 2.7], tag: [PIANO[0] + 1.15, 0.4, 1.95], look: [PIANO[0] + 1.05, 0.9, 0.85], fit: [5, 4.4] },
  },
  // Not too close to the bookcase, so nobody sits in front of it
  roam: [2.7, 3.1, 11.3, 8.7],
  way: {
    wait: [20.2, 5.2],
    door: [11.2, 5.2],
    ground: [{ name: 'stones' }, { name: 'lawn' }],
    backdrop: [{ name: 'dawn' }, { name: 'dawn-hills', fades: true }, { name: 'dawn-cloud-1' }, { name: 'dawn-cloud-2' }],
  },
  scenery: [
    { name: 'sun', still: true },
    { name: 'hills-left', still: true, fades: true },
    { name: 'hills-right', still: true, fades: true },
    { name: 'cloud-1' },
    { name: 'cloud-2' },
    { name: 'cloud-3', front: true },
    { name: 'cloud-4', front: true },
    { name: 'cloud-5', front: true },
    { name: 'cloud-6', front: true },
    { name: 'cloud-7', front: true },
    { name: 'cloud-8', front: true },
  ],
};
