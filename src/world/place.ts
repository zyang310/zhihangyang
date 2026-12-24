import type { P2, P3 } from './paint';
import type { Pen } from './pen';

export type Rect = [x0: number, y0: number, x1: number, y1: number];

export interface Sprite {
  /** What it looks like is in drawings.ts, under this name. */
  name: string;
  /** Its footprint, for what's in front of what and where you can't walk. */
  at: Rect;
  /** Where clicking it goes, like 'shelf' or 'desk/bittle'. */
  opens?: string;
  /** Drawn just in front of the sprites before it, wherever those go. */
  onTop?: boolean;
  /** Part of the room rather than on the floor. */
  back?: boolean;
  /** The visitor can pick it up, and then it's gone. */
  loose?: boolean;
  /** How many pictures it flips through, and how often. */
  frames?: number;
  every?: number;
  noShadow?: boolean;
  /** An animal's name. Click to pet it. It's drawn at 0,0 and wanders off from the middle of `at`. */
  pet?: string;
  /** How fast it walks, in units a second. */
  pace?: number;
}

/** Something painted around the scene. */
export interface Piece {
  name: string;
  /** Over the floor's lower edges, instead of behind everything. */
  front?: boolean;
  still?: boolean;
  /** Fades into the page towards its foot. */
  fades?: boolean;
}

export interface Tile {
  /** The name of its drawing. */
  floor: string;
  at: Rect;
  sprites: Sprite[];
}

const DEEP = 0.42;
const GAP = 0.05;

const inset = ([x0, y0, x1, y1]: Rect): Rect => [x0 + GAP, y0 + GAP, x1 - GAP, y1 - GAP];

export function slab(pen: Pen, at: Rect, top: string, side: string) {
  const [x0, y0, x1, y1] = inset(at);
  pen.box(x0, y0, -DEEP, x1 - x0, y1 - y0, DEEP, side, { top });
}

/** Shadows fall to the right, across the floor they're on. */
export function shadows(pen: Pen, { at, sprites }: Tile, color: string) {
  const [X0, Y0, X1, Y1] = inset(at);
  for (const s of sprites) {
    if (s.back || s.onTop || s.noShadow) continue;
    const [x0, y0, x1, y1] = s.at;
    const a = Math.max(X0, x0);
    const b = Math.max(Y0, y0 + 0.12);
    const c = Math.min(X1, x1 + 0.34);
    const d = Math.min(Y1, y1 + 0.06);
    pen.face([[a, b, 0], [x1, b, 0], [c, b + 0.18, 0], [c, d, 0], [a, d, 0]], color, 3, false);
  }
}

export interface Spot {
  /** Where Zhi Hang stands to look at it. */
  stand: P2;
  /** Where its name shows for the keyboard. */
  tag: P3;
  /** What the camera centres on, if not halfway up to the name. */
  look?: P3;
  /** How close the camera comes, in pixels per unit. */
  u?: number;
  /** Or how much of the picture to get in, in units across and down. */
  fit?: P2;
}

/** A whole scene. x runs down-right and y runs down-left on screen, with the back corner at 0,0. */
export interface Place {
  tiles: Tile[];
  /** How far the floor reaches along x and y. */
  size: P2;
  /** The scene in picture units, walls included. */
  view: { x0: number; x1: number; y0: number; y1: number };
  /** Where the camera starts on a phone, which can't fit everything. */
  phone: { x: number; y: number; u: number };
  /** What the camera centres on while the menu is open. */
  middle: P3;
  start: P2;
  spots: Record<string, Spot>;
  /** Painted around the scene. */
  scenery: Piece[];
  /** Where the animals wander. */
  roam?: Rect;
  way: Way;
}

/** The way in from outside, where a visit starts. */
export interface Way {
  /** Where Zhi Hang waits. */
  wait: P2;
  /** Where they step into the room. */
  door: P2;
  /** What there is to walk on out there. */
  ground: Piece[];
  /** What's behind it. It's gone by the time they're in the room. */
  backdrop: Piece[];
}
