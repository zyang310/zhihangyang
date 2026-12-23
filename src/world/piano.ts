import { rounded, type Box } from './closeup';
import { oval, smooth, type P2, type P3 } from './paint';
import type { Draw, Pen } from './pen';
import { CREAM, blossom } from './room';

// Zhi Hang's piano, facing you. In picture units, from the left end of its lid; the page lays everything out around it
// in PianoView.tsx. What's on the stand and in the books is in music.ts, and how it sounds is in sound.ts.

const BODY = '#b9643f';
const PANEL = '#d58a5c';
const DARK = '#9a6040';
const GOLD = '#e9b949';
const PAPER = '#fffdf6';
const INK = '#2b2a33';
const rect = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

/** From the lid to the floor. The books and the flowers stand above it. */
export const PIANO_BOX: Box = { x: 0, y: 0, w: 14.2, h: 11.7 };
/** The ledge the sheet music stands on. */
export const STAND = 4.17;
/** How far back the top of the lid goes, seen a little from above. */
export const LID = 0.74;

// ─── The keys ───────────────────────────────────────────────────────────────
/** Four octaves, from C2 to C6. 60 is middle C, and each key is one more than the one to its left. */
const LOW = 36;
const HIGH = 84;
const WIDE = 0.44;
const BLACK_WIDE = 0.27;
const LONG = 2.22;
const BLACK_LONG = 1.32;
const NAMES = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
const isBlack = (note: number) => NAMES[note % 12].endsWith('sharp');

export interface PianoKey {
  note: number;
  name: string;
  black: boolean;
  /** Its left edge on the keyboard, and its size. */
  x: number;
  w: number;
  h: number;
  /** A white key is cut out around the black ones: how much of its back is missing on each side. */
  cut: [left: number, right: number];
}

/** Black keys lean away from the middle of their group. */
const LEAN: Record<number, number> = { 1: -0.04, 3: 0.04, 6: -0.05, 8: 0, 10: 0.05 };
let whites = 0;
export const PIANO_KEYS: PianoKey[] = Array.from({ length: HIGH - LOW + 1 }, (_, i) => {
  const note = LOW + i;
  const black = isBlack(note);
  const name = `${NAMES[note % 12]} ${Math.floor(note / 12) - 1}`;
  if (black) return { note, name, black, x: whites * WIDE - BLACK_WIDE / 2 + LEAN[note % 12], w: BLACK_WIDE, h: BLACK_LONG, cut: [0, 0] };
  const x = whites++ * WIDE;
  const left = note > LOW && isBlack(note - 1) ? BLACK_WIDE / 2 + LEAN[(note - 1) % 12] : 0;
  const right = note < HIGH && isBlack(note + 1) ? BLACK_WIDE / 2 - LEAN[(note + 1) % 12] : 0;
  return { note, name, black, x, w: WIDE, h: LONG, cut: [left, right] };
});
/** The keys are drawn from 0,0, and lie here on the piano. */
export const KEYS_BOX: Box = { x: 0, y: 0, w: whites * WIDE, h: LONG };
export const KEYS_AT: P2 = [(PIANO_BOX.w - KEYS_BOX.w) / 2, 4.9];

/** The key at a place on the keyboard. */
export function keyAt(x: number, y: number): PianoKey | undefined {
  if (y < 0 || y > LONG) return undefined;
  const on = (key: PianoKey) => x >= key.x && x < key.x + key.w && y <= key.h;
  return PIANO_KEYS.find((key) => key.black && on(key)) ?? PIANO_KEYS.find((key) => !key.black && on(key));
}

/** Frame 1 has every key down. The page shows the part of it with the keys being played. */
export const pianoKeys: Draw = (pen) => {
  const down = !!pen.frame;
  pen.shape(rect(0, 0, KEYS_BOX.w, LONG), '#8d7566', 3, false);
  for (const { black, x, w } of PIANO_KEYS) {
    if (black) continue;
    const lip = down ? 0.07 : 0.17;
    pen.shape(rect(x + 0.01, 0, w - 0.02, LONG), '#d9cdb4', 3);
    pen.shape(rect(x + 0.035, 0, w - 0.07, LONG - lip), down ? '#f2cd74' : '#fffdf6', 3, false);
    pen.mark([[x + 0.03, LONG - lip], [x + w - 0.03, LONG - lip]], 0.02, '#a08d78');
  }
  // The shadow of the fallboard, over the back of the keys
  pen.shape(rect(0, 0, KEYS_BOX.w, 0.1), '#a08d78', 3, false);
  for (const { black, x, w } of PIANO_KEYS) {
    if (!black) continue;
    const tip = down ? 0.08 : 0.19;
    if (!down) pen.shape(rect(x + 0.05, 0, w, BLACK_LONG + 0.05), '#b9aa94', 3, false);
    pen.shape(rect(x, 0, w, BLACK_LONG), '#2b2a33', 3);
    pen.shape(rounded(x + 0.045, 0.02, w - 0.09, BLACK_LONG - tip, 0.03), down ? '#b98562' : '#3d3b46', 3, false);
  }
};

// ─── The piano ──────────────────────────────────────────────────────────────
export const pianoBody: Draw = (pen) => {
  const { w, h } = PIANO_BOX;
  const [kx, ky] = KEYS_AT;
  const slip = ky + LONG;
  // Below the keys: the front board, the legs and the pedals
  pen.shape(rect(0.35, slip, w - 0.7, h - slip - 0.12), BODY, 3);
  pen.shape(rect(1.35, slip + 0.95, w - 2.7, 2.35), PANEL, 3);
  pen.outline(rect(1.55, slip + 1.15, w - 3.1, 1.95), PANEL);
  pen.shape(rect(0.35, slip + 0.3, w - 0.7, 0.3), DARK, 3, false);
  for (const x of [0.12, w - 0.72]) {
    pen.shape(rect(x, slip + 0.3, 0.6, h - slip - 0.3), BODY, 3);
    pen.shape(rect(x - 0.08, h - 0.34, 0.76, 0.34), DARK, 3);
  }
  pen.shape(rect(0.72, h - 0.62, w - 1.44, 0.5), BODY, 3);
  for (const x of [-0.62, 0, 0.62]) pen.shape(rounded(w / 2 + x - 0.14, h - 0.55, 0.28, 0.62, 0.12), GOLD, 3);

  // Above them: the lid, and a front with a panel on either side of the music
  pen.shape(rect(0.1, 0.2, w - 0.2, ky - 0.2), BODY, 3);
  for (const x of [0.62, w - 3.52]) {
    pen.shape(rect(x, 0.82, 2.9, 3), PANEL, 3);
    pen.outline(rect(x + 0.17, 0.99, 2.56, 2.66), PANEL);
    // A plum branch, carved
    const s = x < w / 2 ? 1 : -1;
    const at = (u: number, v: number): P2 => [x + 1.45 + s * u, 2.32 - v];
    pen.mark([at(-0.95, -0.95), at(-0.5, -0.5), at(-0.2, 0.05), at(0.3, 0.4), at(0.75, 0.95)], 0.055, BODY);
    pen.mark([at(-0.2, 0.05), at(-0.45, 0.5), at(-0.4, 0.9)], 0.04, BODY);
    pen.mark([at(-0.5, -0.5), at(0.15, -0.5), at(0.6, -0.25)], 0.04, BODY);
    const f = pen.facing(0, 0);
    for (const [u, v, r] of [[0.75, 0.9, 0.24], [-0.42, 0.85, 0.2], [0.62, -0.25, 0.22], [0.08, 0.3, 0.17], [-0.6, -0.55, 0.16]]) {
      const [a, b] = at(u, v);
      blossom(f, a, -b, r, CREAM);
    }
  }
  pen.shape(rect(3.85, 0.82, w - 7.7, 3.35), '#a5563a', 3);
  pen.shape([[-0.1, 0], [0.3, -LID], [w - 0.3, -LID], [w + 0.1, 0]], '#e0a071', 0);
  pen.shape(rect(-0.1, 0, w + 0.2, 0.3), PANEL, 3);
  // The ledge for the music, with a lip that keeps it from sliding off
  pen.shape(rect(3.6, STAND - 0.05, w - 7.2, 0.26), PANEL, 3);

  // Around the keys: the open fallboard, a strip of felt, and a block at either end
  pen.shape(rect(0.1, 4.4, w - 0.2, ky - 4.4), DARK, 3);
  pen.shape(rect(kx, ky - 0.11, KEYS_BOX.w, 0.11), '#c4483a', 3, false);
  for (const x of [-0.05, w - kx - 0.02]) pen.shape(rounded(x, 4.4, kx + 0.07, slip - 4.4 + 0.08, 0.1), BODY, 3);
  pen.shape(rect(-0.05, slip, w + 0.1, 0.36), PANEL, 3);

  // On top, at the ends
  const lid = -0.24;
  pen.shape(rounded(0.75, lid - 0.3, 1.9, 0.3, 0.05), '#3f7fa8', 3);
  pen.mark([[0.95, lid - 0.2], [0.95, lid - 0.08]], 0.05, CREAM);
  pen.shape(rounded(0.9, lid - 0.55, 1.6, 0.26, 0.05), '#e9a93c', 3);
  pen.mark([[2.25, lid - 0.48], [2.25, lid - 0.36]], 0.05, CREAM);
  const pot = 12.95;
  const up = (pts: P2[]) => pts.map(([x, y]): P2 => [x, y + lid]);
  for (const [a, b, c] of [[-0.42, -1.55, '#e8556a'], [0.03, -1.95, '#f6b13c'], [0.45, -1.45, '#e8556a']] as [number, number, string][]) {
    pen.mark(up([[pot, -0.5], [pot + a * 0.5, b * 0.62], [pot + a, b]]), 0.05, '#3a6b34');
    for (let i = 0; i < 5; i++) {
      const t = (i / 5) * Math.PI * 2 + a;
      pen.shape(up(oval(pot + a + Math.cos(t) * 0.13, b + Math.sin(t) * 0.13, 0.1, 0.1, 12)), c, 3, false);
    }
    pen.shape(up(oval(pot + a, b, 0.075, 0.075, 12)), '#fff3c4', 3, false);
  }
  for (const s of [-1, 1]) pen.shape(up(smooth([[pot, -0.62], [pot + s * 0.32, -0.98], [pot + s * 0.5, -0.86], [pot + s * 0.28, -0.66]], 4)), '#6cae4c', 3);
  pen.shape(up([[pot - 0.36, -0.66], [pot + 0.36, -0.66], [pot + 0.27, 0], [pot - 0.27, 0]]), '#8fc2a4', 3);
};

// ─── The books on top ───────────────────────────────────────────────────────
// They stand in a row, turned so that you see every spine and the cover of the nearest one. Each is drawn from the
// bottom corner nearest to you, and PianoView.tsx puts them side by side and writes on the spines.

/** A place in the row: how far along it, how far back from the spines, and how high. */
export const inRow = (along: number, back: number, up: number): P2 => [along * 0.87 - back * 0.5, along * -0.1 - back * 0.17 - up];

export interface Book {
  color: string;
  /** The bands on the spine, and the picture on the cover. */
  trim: string;
  /** The lettering. */
  ink: string;
  thick: number;
  tall: number;
}
/** Taken in turn, so there can be any number of pieces. */
export const BOOKS: Book[] = [
  { color: '#ece3b0', trim: '#c4574a', ink: INK, thick: 0.66, tall: 1.72 },
  { color: '#9ccbd6', trim: '#3f6f8f', ink: INK, thick: 0.62, tall: 1.68 },
  { color: '#d9604c', trim: '#f7dfb8', ink: PAPER, thick: 0.58, tall: 1.62 },
  { color: '#b4d1a6', trim: '#d08a35', ink: INK, thick: 0.58, tall: 1.6 },
  { color: '#6f7fae', trim: '#f0c9a0', ink: PAPER, thick: 0.66, tall: 1.76 },
  { color: '#eab354', trim: '#7d4e30', ink: INK, thick: 0.6, tall: 1.66 },
];
/** From the spine to the edge of the pages. */
export const BOOK_DEEP = 1.36;

/** A box in the row, as far as you can see it: the end facing left, the side facing you, and the top. */
function block(pen: Pen, [a, b, z]: P3, [wide, deep, tall]: P3, color: string) {
  pen.shape([inRow(a, b, z), inRow(a, b + deep, z), inRow(a, b + deep, z + tall), inRow(a, b, z + tall)], color, 1);
  pen.shape([inRow(a, b, z), inRow(a + wide, b, z), inRow(a + wide, b, z + tall), inRow(a, b, z + tall)], color, 3);
  pen.shape([inRow(a, b, z + tall), inRow(a + wide, b, z + tall), inRow(a + wide, b + deep, z + tall), inRow(a, b + deep, z + tall)], color, 0);
}

/** The frame says which of the BOOKS it is. */
export const book: Draw = (pen) => {
  const { color, trim, thick, tall } = BOOKS[pen.frame];
  block(pen, [0, 0, 0], [thick, BOOK_DEEP, tall], color);
  // The pages, between the covers
  pen.shape([inRow(0.07, 0.08, tall), inRow(thick - 0.07, 0.08, tall), inRow(thick - 0.07, BOOK_DEEP, tall), inRow(0.07, BOOK_DEEP, tall)], PAPER, 3, false);
  for (const z of [0.11, tall - 0.11]) pen.mark([inRow(0.03, 0, z), inRow(thick - 0.03, 0, z)], 0.035, trim);
  // Two notes on the cover, held together by a beam
  const at = (b: number, z: number) => inRow(0, b, z);
  const [l, r, foot] = [0.86, 0.5, tall - 0.72];
  for (const b of [l, r]) {
    pen.shape(oval(0, 0, 0.1, 0.075, 14).map(([u, v]): P2 => [at(b + 0.09, foot)[0] + u, at(b + 0.09, foot)[1] + v]), trim, 3, false);
    pen.mark([at(b, foot), at(b, foot + 0.42)], 0.03, trim);
  }
  pen.mark([at(l, foot + 0.42), at(r, foot + 0.42)], 0.08, trim);
};

/** The wooden ends that hold the row up. */
export const BOOK_END = { thick: 0.15, deep: 1.16, tall: 0.86 };
export const bookEnd: Draw = (pen) => {
  const { thick, deep, tall } = BOOK_END;
  block(pen, [0, 0, 0], [thick, deep, tall], '#ecc796');
  // The far one is behind the books. The near one shows the end of the rail between them, held by two pegs.
  if (!pen.frame) return;
  const side = (b: number, z: number, deep: number, tall: number) => [inRow(0, b, z), inRow(0, b + deep, z), inRow(0, b + deep, z + tall), inRow(0, b, z + tall)];
  pen.shape(side(0.24, 0.2, 0.7, 0.16), '#cf9a62', 1);
  for (const b of [0.34, 0.66]) pen.shape(side(b, 0.12, 0.17, 0.42), '#a5673a', 3, false);
};

// ─── Sheet music ────────────────────────────────────────────────────────────
// Drawn at twice the size it's shown, so the lines come out fine.
/** Between two lines of a staff. */
const GAP = 0.15;

/** An open curve through the points. */
const curve = (pts: P2[], n = 6): P2[] => [...smooth([pts[0], ...pts, pts[pts.length - 1]], n).slice(n, pts.length * n), pts[pts.length - 1]];

function staff(pen: Pen, x: number, X: number, y: number) {
  for (let i = 0; i < 5; i++) pen.mark([[x, y + i * GAP], [X, y + i * GAP]], 0.012, INK);
}

/** `step` counts lines and spaces up from the bottom line of the staff whose top line is at `y`. */
const heightOf = (y: number, step: number) => y + (4 - step / 2) * GAP;

function note(pen: Pen, x: number, y: number, step: number) {
  const cy = heightOf(y, step);
  for (let s = -2; s >= step; s -= 2) pen.mark([[x - 0.17, heightOf(y, s)], [x + 0.17, heightOf(y, s)]], 0.012, INK);
  pen.shape(oval(0, 0, 0.1, 0.068, 14).map(([a, b]): P2 => [x + a + b * 0.35, cy + b - a * 0.35]), INK, 3, false);
  const s = step < 4 ? 1 : -1;
  pen.mark([[x + s * 0.09, cy], [x + s * 0.09, cy - s * 0.5]], 0.014, INK);
}

function sharp(pen: Pen, x: number, y: number, step: number) {
  const cy = heightOf(y, step);
  for (const s of [-0.035, 0.035]) {
    pen.mark([[x + s, cy - 0.17], [x + s, cy + 0.17]], 0.01, INK);
    pen.mark([[x - 0.08, cy + s * 1.5 + 0.02], [x + 0.08, cy + s * 1.5 - 0.02]], 0.014, INK);
  }
}

/** Both clefs are drawn around the line they name. */
const TREBLE: P2[] = [[-0.1, -0.45], [-0.45, 0.05], [-0.1, 0.62], [0.45, 0.55], [0.85, -0.05], [0.45, -0.85], [-0.25, -1], [-1.05, -0.45], [-1.1, 0.5], [-0.5, 1.5], [0.2, 2.3], [0.5, 3.2], [0.4, 4], [0.1, 4.3], [-0.2, 3.7], [-0.12, 2.6], [0.2, 0.5], [0.5, -1.6], [0.4, -2.4], [-0.05, -2.7], [-0.45, -2.4]];
const BASS: P2[] = [[-0.75, 0], [-0.7, 0.65], [-0.05, 0.95], [0.65, 0.55], [0.75, -0.25], [0.4, -1.2], [-0.3, -2], [-1, -2.45]];
function clef(pen: Pen, x: number, y: number, step: number, line: P2[]) {
  pen.mark(curve(line).map(([a, b]): P2 => [x + a * GAP, heightOf(y, step) - b * GAP]), 0.026, INK);
}

/** The main theme of the Canon over its bass line, two bars to a row, one step for each note. */
const CANON: { right: number[]; left: number[] }[] = [
  { right: [8, 7, 6, 5, 4, 3, 4, 5], left: [4, 1, 2, -1, 0, -3, 0, 1] },
  { right: [6, 5, 4, 3, 2, 1, 2, 0], left: [4, 1, 2, -1, 0, -3, 0, 1] },
];

/** Pachelbel's Canon in D, open on the stand. */
export const CANON_BOX: Box = { x: 0, y: 0, w: 10, h: 6.5 };
export const canon: Draw = (pen) => {
  const { w, h } = CANON_BOX;
  pen.shape(rect(0, 0, w, h), PAPER, 3);
  const f = pen.facing(0, 0);
  f.text(w / 2, -0.82, 'Canon in D', 0.66, INK);
  f.text(w - 0.6, -1.2, 'Johann Pachelbel', 0.32, INK, '600 1px "Barlow Condensed"', 'right');
  CANON.forEach(({ right, left }, row) => {
    const y = 1.65 + row * 2.4;
    const low = y + 1.2;
    const [x, X] = [0.65, w - 0.55];
    staff(pen, x, X, y);
    staff(pen, x, X, low);
    for (const u of [x, X]) pen.mark([[u, y], [u, low + 4 * GAP]], 0.018, INK);
    const m = (y + low + 4 * GAP) / 2;
    pen.mark(curve([[x - 0.06, y], [x - 0.17, y + 0.3], [x - 0.12, m - 0.2], [x - 0.26, m], [x - 0.12, m + 0.2], [x - 0.17, low + 0.3], [x - 0.06, low + 4 * GAP]]), 0.03, INK);
    clef(pen, x + 0.3, y, 2, TREBLE);
    clef(pen, x + 0.3, low, 6, BASS);
    for (const s of [5, 7]) pen.shape(oval(x + 0.48, heightOf(low, s), 0.025, 0.025, 8), INK, 3, false);
    pen.shape(oval(x + 0.2, heightOf(low, 6), 0.04, 0.04, 10), INK, 3, false);
    for (const [k, step] of [8, 5].entries()) sharp(pen, x + 0.68 + k * 0.17, y, step);
    for (const [k, step] of [6, 3].entries()) sharp(pen, x + 0.68 + k * 0.17, low, step);
    if (!row) for (const s of [y, low]) for (const v of [1.93, 3.93]) f.text(x + 1.2, -(s + v * GAP), '4', 0.4, INK);
    const at = (i: number) => 2.4 + i * 0.84 + (i > 3 ? 0.18 : 0);
    const bar = (at(3) + at(4)) / 2;
    pen.mark([[bar, y], [bar, low + 4 * GAP]], 0.016, INK);
    right.forEach((step, i) => note(pen, at(i), y, step));
    left.forEach((step, i) => note(pen, at(i), low, step));
  });
};

/** A page for any other piece on the stand. The title goes above the music, in PianoView.tsx. */
export const PAGE_BOX: Box = { x: 0, y: 0, w: 3, h: 3.9 };
export const page: Draw = (pen) => {
  const { w, h } = PAGE_BOX;
  pen.shape(rect(0, 0, w, h), PAPER, 3);
  for (const y of [1.62, 2.4, 3.18]) {
    for (let i = 0; i < 5; i++) pen.mark([[0.25, y + i * 0.1], [w - 0.25, y + i * 0.1]], 0.01, INK);
    for (let i = 0; i < 6; i++) {
      const [x, cy] = [0.55 + i * 0.38, y + 0.05 + pen.rnd() * 0.3];
      pen.shape(oval(x, cy, 0.07, 0.05, 12), INK, 3, false);
      pen.mark([[x + 0.06, cy], [x + 0.06, cy - 0.27]], 0.01, INK);
    }
  }
};
