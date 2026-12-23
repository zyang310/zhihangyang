import { SHELVES, type Shelved } from './books';
import { SHADE, rounded, type Box } from './closeup';
import { cat } from './objects';
import { rgb, shade, smooth, type P2 } from './paint';
import type { Draw, Pen } from './pen';
import { CREAM, DARK_WOOD, TRIM, WOOD, blossom, readingCover } from './room';

// Zhi Hang's bookcase, facing you. In picture units, from the case's top left corner; the page lays
// everything out around it in ShelfView.tsx. The books are in books.ts.

const TOP = 0.2;
const SIDE = 0.22;
const BOARD = 0.16;
/** From one shelf to the next. */
const ROW = 1.62;
const OPEN = ROW - BOARD;
/** The boards are seen a little from above. */
const LEDGE = 0.09;
export const CASE_BOX: Box = { x: 0, y: 0, w: 7.2, h: TOP + ROW * SHELVES.length + 1.03 };

/** Where things on a shelf stand, counting from the top one. */
const footOf = (row: number) => TOP + row * ROW + OPEN - LEDGE / 2;
const rect = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** Draws something around 0,0 at another size and place. */
const put = (pen: Pen, x: number, y: number, k: number, draw: Draw) => pen.mini([0, 0, 0], [x / 2, -x / 2, -y / 1.2], k, draw);

/** The far side of a book's spine. */
const darker = (color: string) => `#${shade(rgb(color), 0.76).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

function spine(pen: Pen, { title, color, tall }: Shelved, x: number, foot: number, w: number, i: number) {
  const h = tall * OPEN;
  const f = pen.facing(x, foot);
  f.rect(0, 0, w, h, color, true);
  f.rect(w * 0.78, 0.04, w * 0.16, h - 0.08, darker(color), false);
  if (title) {
    f.down(w / 2, h - 0.12, title, Math.min(w * 0.62, 0.26), CREAM);
    return;
  }
  for (const v of [[0.1, 0.88], [0.14, 0.2, 0.84], [0.1, 0.8, 0.86]][i % 3]) f.line([[w * 0.14, h * v], [w * 0.86, h * v]], 0.026, '#fdf3d6');
  if (i % 4 === 1) f.rect(w * 0.2, h * 0.56, w * 0.6, h * 0.16, '#fdf3d6', false);
}

export const bookcase: Draw = (pen) => {
  const { w, h } = CASE_BOX;
  pen.shape(rect(0, 0, w, h), WOOD, 3);
  const inside = w - SIDE * 2;
  const k = inside / 3.72;
  SHELVES.forEach(({ from, books }, row) => {
    const y = TOP + row * ROW;
    pen.shape(rect(SIDE, y, inside, OPEN), '#a56e45', 3);
    // Shade under the board above, light on the one below
    pen.shape(rect(SIDE, y, inside, 0.16), '#7d4e30', 3, false);
    pen.shape(rect(SIDE, y, 0.1, OPEN), '#8c5a38', 3, false);
    pen.shape(rect(SIDE, y + OPEN - LEDGE, inside, LEDGE), '#dca873', 3, false);
    let x = SIDE + from * k;
    books.forEach((book, i) => {
      const thick = book.thick * k;
      spine(pen, book, x, footOf(row), thick, i);
      x += thick;
    });
    pen.mark([[SIDE, y + OPEN], [w - SIDE, y + OPEN]], 0.035, DARK_WOOD);
  });
  for (const x of [SIDE, w - SIDE]) pen.mark([[x, TOP], [x, h - 1.03]], 0.035, DARK_WOOD);
  pen.shape(rect(-0.08, -0.02, w + 0.16, TOP), '#d59d66', 3);
  // The base
  pen.outline(rect(SIDE + 0.1, h - 0.8, inside - 0.2, 0.56), WOOD);
  pen.mark([[0, h - 0.14], [w, h - 0.14]], 0.03, DARK_WOOD);
};

// ─── On the shelves ─────────────────────────────────────────────────────────
/** The book Zhi Hang is reading, cover out. */
export const reading: Draw = (pen) => {
  pen.shape(rect(0.06, 0.05, 1.08, 1.27), '#fbf4e2', 3);
  pen.shape(rounded(0, 0, 1.08, 1.29, 0.04), '#2f3a5c', 3);
  put(pen, 0, 1.29, 2.08, (p) => readingCover(p.facing(0, 0)));
};

/** The Old Well at Chapel Hill. */
export const oldWell: Draw = (pen) => {
  const f = pen.facing(0.65, 1.3);
  f.rect(-0.65, 0, 1.3, 0.08, '#c98f74', true);
  f.rect(-0.55, 0.08, 1.1, 0.07, '#e9e4d8', true);
  const column = (u: number, r: number, color: string) => {
    f.rect(u - r, 0.15, r * 2, 0.48, color);
    f.rect(u - r * 1.5, 0.57, r * 3, 0.06, color);
    for (const s of [-r, r]) f.line([[u + s, 0.15], [u + s, 0.62]], 0.014, '#6e6a72');
  };
  for (const u of [-0.29, 0.29]) column(u, 0.035, '#ddd9cc');
  f.rect(-0.045, 0.15, 0.09, 0.2, '#e9e4d8', true);
  f.poly([[-0.07, 0.35], [0.07, 0.35], [0.12, 0.42], [-0.12, 0.42]], '#7bafd4', true);
  for (const u of [-0.45, -0.17, 0.17, 0.45]) column(u, 0.055, '#fbfaf6');
  const dome = Array.from({ length: 19 }, (_, i): P2 => [-Math.cos((i / 18) * Math.PI) * 0.51, 0.77 + Math.sin((i / 18) * Math.PI) * 0.41]);
  f.poly(dome, '#7bafd4', true);
  for (const u of [-0.32, -0.12, 0.12, 0.32]) f.line(Array.from({ length: 7 }, (_, i): P2 => [u * Math.cos((i / 6) * 1.45), 0.77 + Math.sin((i / 6) * 1.45) * 0.4 * Math.sqrt(1 - (u / 0.55) ** 2 * 0.6)]), 0.018, '#4f86ad');
  f.rect(-0.55, 0.63, 1.1, 0.13, '#fbfaf6', true);
  f.circle(0, 1.22, 0.05, '#fbfaf6', true);
};

/** A takeout box from the family restaurant, asleep. */
export const takeout: Draw = (pen) => {
  const f = pen.facing(0.4, 0.86);
  pen.mark(Array.from({ length: 13 }, (_, i): P2 => [0.4 - Math.cos((i / 12) * Math.PI) * 0.33, 0.34 - Math.sin((i / 12) * Math.PI) * 0.33]), 0.028, '#6e6a72');
  f.poly([[-0.36, 0.52], [0.36, 0.52], [0.24, 0.66], [-0.24, 0.66]], '#f1ecdf', true);
  f.poly([[-0.27, 0], [0.27, 0], [0.37, 0.52], [-0.37, 0.52]], '#fffdf6', true);
  for (const u of [-0.12, 0.12]) f.line([[u - 0.05, 0.3], [u, 0.26], [u + 0.05, 0.3]], 0.03, '#3a3034');
  for (const u of [-0.19, 0.19]) f.circle(u, 0.2, 0.042, '#f2a096');
  f.line([[-0.035, 0.21], [0, 0.185], [0.035, 0.21]], 0.024, '#c4483a');
};
/** The lucky cat, moved from where it was drawn. */
export const luckyCat: Draw = (pen) => pen.mini([6.75, 2.28, 1.09], [0.21, -0.21, -0.74], 1.05, cat);

export interface Kept {
  /** What it looks like is in drawings.ts, under this name. */
  name: string;
  box: Box;
  /** Its lower left corner on the bookcase. */
  x: number;
  foot: number;
  /** Where clicking it goes. */
  opens?: string;
}
export const KEPT: Kept[] = [
  { name: 'shelf-reading', box: { x: 0, y: 0, w: 1.14, h: 1.32 }, x: 0.62, foot: footOf(1), opens: 'shelf/three-body' },
  { name: 'shelf-well', box: { x: 0, y: 0, w: 1.3, h: 1.3 }, x: 0.75, foot: footOf(3), opens: 'desk/college' },
  { name: 'shelf-takeout', box: { x: 0, y: 0, w: 0.8, h: 0.86 }, x: 3.4, foot: 0, opens: 'desk/restaurant' },
  { name: 'shelf-cat', box: { x: 0, y: 0, w: 0.7, h: 0.95 }, x: 5.3, foot: 0 },
];

// ─── Around the bookcase ────────────────────────────────────────────────────
/** The floor, from the foot of the wall. 0 is the middle of the bookcase. */
export const FLOOR_BOX: Box = { x: -16, y: 0, w: 32, h: 10 };
export const floor: Draw = (pen) => {
  const { x, w, h } = FLOOR_BOX;
  pen.shape(rect(x, 0, w, h), '#eec48e', 3, false);
  // The boards run towards you
  for (let i = -15; i <= 15; i++) {
    const at = (y: number, n = i): P2 => [n * 1.15 * (1 + y * 0.09), y];
    const end = Math.min(h, (-x / (Math.abs(i || 1) * 1.15) - 1) / 0.09);
    if (end > 0) pen.mark([at(0), at(end)], 0.026, '#c08a55');
    for (let y = 0.7 + ((i * i) % 3) * 0.9; y < Math.min(h, end); y += 2.6) if (Math.abs(at(y, i + 1)[0]) < -x) pen.mark([at(y), at(y, i + 1)], 0.026, '#c08a55');
  }
  pen.shape(rect(x, -0.5, w, 0.5), TRIM, 3, false);
  for (const y of [-0.5, 0]) pen.mark([[x, y], [x + w, y]], 0.035, '#5a4438');
  pen.shape([[-3.7, 0.2], [3.9, 0.2], [4.2, 0.62], [-3.5, 0.62]], SHADE, 3, false);
};

/** The end of the bed, which stands beside the bookcase. */
export const BED_BOX: Box = { x: 0, y: 0, w: 5.8, h: 4.9 };
export const bed: Draw = (pen) => {
  pen.shape(rect(0.3, 0, 5.2, 2.6), WOOD, 3);
  for (let x = 0.62; x < 5.1; x += 0.52) pen.shape(rect(x, 0.3, 0.26, 1.5), DARK_WOOD, 3, false);
  pen.shape([[0.35, 2.15], [5.45, 2.15], [5.8, 3.1], [0, 3.1]], CREAM, 3);
  for (const x of [0.62, 3.08]) {
    const blob = (y: number): P2[] => smooth([[x, y], [x + 1.05, y - 0.1], [x + 2.1, y], [x + 2.2, y + 0.42], [x + 2.1, y + 0.85], [x + 1.05, y + 0.92], [x, y + 0.85], [x - 0.1, y + 0.42]], 5);
    pen.shape(blob(1.52), '#dfe6ee', 3);
    pen.shape(blob(1.42), '#fffdf6', 3);
  }
  pen.shape([[0.24, 2.42], [5.56, 2.42], [5.8, 3.05], [0, 3.05]], '#f7efe0', 3);
  pen.shape([[0.1, 2.75], [5.7, 2.75], [5.86, 3.3], [-0.06, 3.3]], '#7fb0d2', 3);
  pen.shape(rounded(-0.06, 3.25, 5.92, 1.3, 0.08), '#6fa3c8', 3);
  const end = pen.facing(0, 4.55);
  for (const [u, v] of [[0.8, 0.8], [2, 0.45], [3.2, 0.85], [4.4, 0.45], [5.2, 0.9]]) blossom(end, u, v, 0.24, CREAM);
  for (const x of [0.1, 5.4]) pen.shape(rect(x, 4.55, 0.3, 0.35), DARK_WOOD, 3);
};
