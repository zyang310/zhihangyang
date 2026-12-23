import { bittle } from './objects';
import { oval, type P2 } from './paint';
import type { Draw, Pen } from './pen';
import { BIG_MAP, KEYS, bigMap, flatPoster } from './room';

// Zhihang's desk from the chair, with the computer facing you. Everything is in picture units, with
// 0,0 in the middle of the desk's back edge; the computer's screen is laid over it in Desktop.tsx.

const WOOD = '#dfa468';
const GRAIN = '#c08a55';
export const SHADE = '#c98f58';

/** A side of the drawing that lines up with its place on the page. */
export type Box = { x: number; y: number; w: number; h: number };

export function rounded(x: number, y: number, w: number, h: number, r: number): P2[] {
  const corners: P2[] = [[x + w - r, y + h - r], [x + r, y + h - r], [x + r, y + r], [x + w - r, y + r]];
  return corners.flatMap(([cx, cy], k) => Array.from({ length: 5 }, (_, i): P2 => {
    const t = ((k + i / 4) * Math.PI) / 2;
    return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
  }));
}

/** The wall behind the desk. */
export const WALL_BOX: Box = { x: 0, y: 0, w: 18, h: 11 };
export const wall: Draw = (pen) => pen.shape([[-0.5, -0.5], [18.5, -0.5], [18.5, 11.5], [-0.5, 11.5]], '#cfe2c8', 3, false);

// ─── The keyboard ───────────────────────────────────────────────────────────
type Key = [wide: number, color: string];
const caps = (n: number): Key[] => Array.from({ length: n }, () => [1, KEYS.cap]);
/** Each row is 15 keys wide. */
const ROWS: Key[][] = [
  [[1, KEYS.esc], ...caps(12), [2, KEYS.side]],
  [[1.5, KEYS.side], ...caps(12), [1.5, KEYS.side]],
  [[1.75, KEYS.side], ...caps(11), [2.25, KEYS.enter]],
  [[2.25, KEYS.side], ...caps(10), [1.75, KEYS.side], [1, KEYS.arrow]],
  [[1.25, KEYS.side], [1.25, KEYS.side], [1.25, KEYS.side], [6.25, KEYS.cap], [1, KEYS.side], [1, KEYS.side], [1, KEYS.arrow], [1, KEYS.arrow], [1, KEYS.arrow]],
];

/** A mechanical keyboard with tall keycaps, on a coiled cable. `y` is its back edge. */
function keyboard(pen: Pen, y: number) {
  // Rows get a little wider and deeper towards you
  const at = (a: number, b: number, up = 0): P2 => [(a - 7.5) * 0.34 * (1 + b * 0.012), y + b * 0.16 * (1 + b * 0.02) - up];
  const [l, r] = [-0.35, 15.35];

  const coil: P2[] = [];
  for (let i = 0; i <= 150; i++) {
    const t = i / 150;
    const turn = t * Math.PI * 2 * 9;
    coil.push([-1.5 - t * 1.15 + Math.cos(turn) * 0.07, y - 0.32 - t * 0.12 + Math.sin(turn) * 0.1]);
  }
  pen.mark([[-1.25, y], [-1.27, y - 0.2], coil[0]], 0.04, KEYS.esc);
  pen.mark(coil, 0.035, KEYS.esc);
  pen.mark([coil[150], [-2.95, y - 0.6], [-2.6, y - 1.05], [-1.9, y - 1.3]], 0.04, KEYS.esc);

  pen.shape([at(l, 5, -0.14), at(r + 0.4, 5, -0.14), at(r + 0.6, 0.4), at(l, 0.4)], SHADE, 3, false);
  pen.shape([at(l, 5.2), at(r, 5.2), at(r, 5.2, -0.15), at(l, 5.2, -0.15)], KEYS.case, 2);
  pen.shape([at(l, -0.35), at(r, -0.35), at(r, 5.25), at(l, 5.25)], KEYS.case, 0);
  ROWS.forEach((row, b) => {
    let a = 0;
    for (const [wide, color] of row) {
      const [a0, a1] = [a + 0.05, a + wide - 0.05];
      pen.shape([at(a0, b + 0.06, 0.03), at(a1, b + 0.06, 0.03), at(a1, b + 0.96), at(a0, b + 0.96)], color, 2);
      pen.shape([at(a0 + 0.13, b + 0.06, 0.05), at(a1 - 0.13, b + 0.06, 0.05), at(a1 - 0.11, b + 0.7, 0.05), at(a0 + 0.11, b + 0.7, 0.05)], color, 0, false);
      a += wide;
    }
  });
}

// ─── The desk ───────────────────────────────────────────────────────────────
export const DESK_BOX: Box = { x: -13, y: 0, w: 26, h: 7 };
export const deskTop: Draw = (pen) => {
  const { x, w, h } = DESK_BOX;
  const X = x + w;
  pen.shape([[x, 0], [X, 0], [X, h], [x, h]], WOOD, 3, false);
  for (const [i, v] of [1.05, 2.35, 4].entries()) {
    pen.mark([[x, v], [X, v]], 0.026, GRAIN);
    for (let u = x + 2 + i * 1.7; u < X; u += 6.1) pen.mark([[u, v], [u * 1.02, [2.35, 4, h][i]]], 0.026, GRAIN);
  }
  pen.shape([[x, -0.02], [X, -0.02], [X, 0.13], [x, 0.13]], SHADE, 3, false);
  pen.mark([[x, 0], [X, 0]], 0.05, '#5a4438');
  // The monitor's foot
  pen.shape(oval(0.3, 1.31, 2.1, 0.29, 30), SHADE, 3, false);
  pen.shape(oval(0, 1.27, 1.7, 0.25, 30), '#6b6a75', 2);
  pen.shape(oval(0, 1.2, 1.7, 0.25, 30), '#a7a59f', 3);
  pen.shape([[-0.4, 0.2], [0.4, 0.2], [0.5, 1.2], [-0.5, 1.2]], '#7d7c86', 3);
  keyboard(pen, 1.78);
  // Mouse
  pen.shape(oval(3.2, 2.32, 0.28, 0.32, 22), SHADE, 3, false);
  pen.shape(oval(3.13, 2.24, 0.23, 0.31, 22), KEYS.cap, 3);
  pen.mark([[3.13, 1.94], [3.13, 2.18]], 0.022, '#565560');
  pen.mark([[3.13, 2.01], [3.13, 2.1]], 0.06, KEYS.esc);
};

/** The monitor's case, `h` units tall. */
export const CASE = 13;
export const monitorCase = (h: number): Draw => (pen) => pen.shape(rounded(0, 0, CASE, h, 0.28), '#565560', 3);

// ─── Things around the computer ─────────────────────────────────────────────
export interface Thing {
  name: string;
  draw: Draw;
  /** The drawing's own size; its foot is the bottom of the box. */
  box: Box;
  /** How much bigger or smaller to show it. */
  size?: number;
  /** The gap to the left or right of the computer, and how far its middle is from the middle of that. */
  side: 'left' | 'right';
  x?: number;
  /** Where its foot is: below 0 is up the wall, above 0 is on the desk and closer to you. */
  y: number;
  /** Where clicking it goes. */
  opens?: string;
}

/** The chip from COMP 311, standing on its pins. */
const chip: Draw = (pen) => {
  pen.shape(oval(0.85, 1.48, 0.85, 0.1, 22), SHADE, 3, false);
  const f = pen.facing(0, 1.5);
  for (let i = 0; i < 6; i++) {
    const k = 0.27 + i * 0.176;
    for (const [u, v, w, h] of [[k, 0, 0.09, 0.2], [k, 1.3, 0.09, 0.2], [0, k, 0.2, 0.09], [1.3, k, 0.2, 0.09]]) f.rect(u, v, w, h, '#d9dde2', true);
  }
  f.rect(0.15, 0.15, 1.2, 1.2, '#343a46', true);
  f.rect(0.29, 0.29, 0.92, 0.92, '#566072', true);
  f.circle(0.4, 1.09, 0.045, '#d9dde2');
  f.text(0.75, 0.79, 'COMP', 0.29, '#ffffff');
  f.text(0.75, 0.42, '311', 0.42, '#ffffff');
};

/** Bittle, running on a phone on a stand. */
const phone: Draw = (pen) => {
  pen.shape(oval(0.52, 1.44, 0.58, 0.09, 22), SHADE, 3, false);
  pen.shape([[0.16, 1.34], [0.69, 1.34], [0.78, 1.46], [0.07, 1.46]], '#c98f58', 3);
  pen.shape(rounded(0, 0.06, 0.85, 1.3, 0.1), '#2e2440', 3);
  bittle(pen.facing(0, 1.38));
};

// To put something new on the desk, draw it standing on the bottom of its box and add it here.
export const ON_THE_WALL: Thing[] = [
  { name: 'desk-map', draw: bigMap, box: { x: 0, y: 0, ...BIG_MAP }, size: 0.7, side: 'left', x: -2.5, y: -2, opens: 'map' },
  { name: 'desk-poster', draw: flatPoster, box: { x: 0, y: 0, w: 1.35, h: 1.65 }, size: 1.12, side: 'right', y: -3.4, opens: 'desk/hack110' },
];
export const ON_THE_DESK: Thing[] = [
  { name: 'desk-chip', draw: chip, box: { x: 0, y: 0, w: 1.5, h: 1.5 }, side: 'left', y: 0.75, opens: 'desk/comp311-uta' },
  { name: 'desk-phone', draw: phone, box: { x: 0, y: 0, w: 0.85, h: 1.46 }, side: 'right', y: 0.72, opens: 'desk/bittle' },
];
