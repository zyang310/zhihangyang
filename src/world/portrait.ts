import type { Box } from './closeup';
import { oval, smooth, smoothLine, type P2 } from './paint';
import type { Draw, Pen } from './pen';
import { FRAMES, HAIR, HEAD, LOOKS, SEAM, SKIN } from './person';

// Talking to Zhi Hang: their portrait, and the paper their words are on. Talk.tsx puts them together.

// ─── The portrait ───────────────────────────────────────────────────────────
const PAPER = '#fffdf6';
/** How big the head is, next to the one in the room. */
const K = 2.5;
/** They look to the right, where the words are. */
const at = (pts: P2[]): P2[] => pts.map(([x, y]) => [-x * K, y * K]);
const line = (pen: Pen, pts: P2[], w: number, color: string) => pen.mark(at(smoothLine(pts)), w, color);

/** From the waist up. It's cut off along the bottom by the edge of the screen. */
export const PORTRAIT: Box = { x: -1.5, y: -2.2, w: 3, h: 3.55 };

/** Frame 1 is saying something, and frame 2 has their eyes closed. */
export const portrait: Draw = (pen) => {
  const shade = '#d99a76';
  // Hair behind the neck, then the neck
  pen.shape(at(smooth(HEAD.back, 6)), HAIR, 3);
  pen.shape(at(smooth([[-0.13, -0.08], [-0.135, 0.09], [-0.2, 0.17], [-0.16, 0.3], [0, 0.34], [0.14, 0.28], [0.17, 0.14], [0.11, 0.08], [0.105, -0.08]], 5)), SKIN, 3);
  pen.shape(at(smooth([[-0.12, 0.02], [0.1, 0.02], [0.1, 0.07], [-0.02, 0.13], [-0.12, 0.09]], 4)), shade, 3, false);
  // Sweater, with the collar of a shirt over its neckline
  const { top, knit } = LOOKS.now;
  pen.shape(at([...smoothLine([[-0.17, 0.12], [-0.3, 0.17], [-0.455, 0.25], [-0.53, 0.38], [-0.565, 0.7]], 5), ...smoothLine([[0.545, 0.7], [0.51, 0.38], [0.425, 0.24], [0.27, 0.16], [0.14, 0.11]], 5), ...smoothLine([[0.12, 0.2], [-0.02, 0.27], [-0.15, 0.21]], 4)]), knit, 3);
  line(pen, [[-0.215, 0.165], [-0.15, 0.265], [-0.02, 0.32], [0.12, 0.26], [0.19, 0.15]], 0.02, SEAM);
  pen.shape(at([[-0.15, 0.05], [-0.235, 0.12], [-0.205, 0.285], [-0.04, 0.225], [-0.12, 0.16]]), top, 3);
  pen.shape(at([[0.12, 0.045], [0.2, 0.11], [0.165, 0.275], [-0.01, 0.225], [0.09, 0.15]]), top, 3);
  line(pen, [[-0.41, 0.4], [-0.425, 0.5], [-0.42, 0.62]], 0.02, SEAM);
  line(pen, [[0.39, 0.4], [0.405, 0.5], [0.4, 0.62]], 0.02, SEAM);

  // Ear, face
  pen.shape(at(oval(0.325, -0.26, 0.062, 0.088, 18)), SKIN, 2);
  line(pen, [[0.345, -0.3], [0.31, -0.28], [0.335, -0.23]], 0.02, shade);
  pen.shape(at(smooth(HEAD.face, 6)), SKIN, 3);
  // Under the fringe
  line(pen, [[-0.3, -0.385], [-0.19, -0.42], [-0.1, -0.5], [-0.03, -0.62]], 0.07, '#e3ad86');
  line(pen, [[0.28, -0.39], [0.17, -0.43], [0.07, -0.51], [0, -0.62]], 0.07, '#e3ad86');
  for (const x of [-0.245, 0.155]) pen.shape(at(oval(x, -0.095, 0.062, 0.036, 18)), '#ee8f86', 3, false);
  line(pen, [[-0.075, -0.2], [-0.095, -0.155], [-0.065, -0.145]], 0.024, '#c97f62');

  // Hair, lock by lock, with a bit of light on it
  for (const [shape, ends, side] of [[HEAD.left, [[-0.35, -0.29], [-0.34, -0.36], [-0.3, -0.39], [-0.25, -0.42], [-0.2, -0.45], [-0.15, -0.495], [-0.1, -0.555]], -1], [HEAD.right, [[0.365, -0.33], [0.35, -0.37], [0.3, -0.39], [0.24, -0.42], [0.19, -0.45], [0.13, -0.49], [0.06, -0.56]], 1]] as [P2[], P2[], number][]) {
    pen.shape(at(smooth(shape, 6)), HAIR, 3);
    ends.forEach(([x, y], i) => pen.mark(at(smoothLine([[side < 0 ? -0.07 : -0.01, -0.81 + i * 0.013], [x * 0.82, -0.755 + i * 0.028], [x + side * 0.012, (y - 0.64) / 2 - 0.02], [x, y]], 8)), 0.125, HAIR));
    pen.mark(at(smoothLine([[side < 0 ? -0.06 : -0.03, -0.8], [side < 0 ? -0.065 : 0, -0.7], [side < 0 ? -0.075 : 0.03, -0.6]], 8)), 0.1, HAIR);
    for (const [a, b] of [[0.45, 0.5], [0.62, 0.62], [0.8, 0.7]]) line(pen, [[side * (a * 0.3 + 0.03), -0.775 + a * 0.06], [side * (a * 0.36 + 0.03), -0.7 + a * 0.09], [side * (a * 0.375 + 0.03), -0.72 + b * 0.24]], 0.022, '#8f93a3');
  }
  line(pen, [[-0.02, -0.66], [0.02, -0.55], [0.012, -0.43]], 0.03, HAIR);
  line(pen, [[-0.05, -0.84], [-0.02, -0.89], [0.05, -0.91]], 0.03, HAIR);

  // Eyebrows, eyes
  line(pen, [[-0.255, -0.385], [-0.19, -0.408], [-0.125, -0.39]], 0.045, HAIR);
  line(pen, [[0.02, -0.39], [0.085, -0.41], [0.15, -0.385]], 0.045, HAIR);
  for (const x of [-0.18, 0.07]) {
    if (pen.frame === 2) {
      line(pen, [[x - 0.05, -0.225], [x, -0.255], [x + 0.05, -0.225]], 0.04, HAIR);
      continue;
    }
    pen.shape(at(oval(x, -0.238, 0.037, 0.056, 20)), HAIR, 3, false);
    pen.shape(at(oval(x, -0.238, 0.03, 0.048, 20)), HAIR, 3, false);
    pen.shape(at(oval(x - 0.012, -0.262, 0.013, 0.016, 12)), '#fffdf6', 3, false);
  }
  // Glasses, heavier along the top
  for (const [x, inner] of [[-0.185, 1], [0.085, -1]]) {
    const rim = (dx: number, y: number): P2 => [x + dx * inner, y];
    line(pen, [rim(-0.117, -0.345), rim(-0.112, -0.21), rim(-0.05, -0.148), rim(0.05, -0.148), rim(0.107, -0.21), rim(0.117, -0.345)], 0.032, FRAMES);
    line(pen, [rim(-0.125, -0.345), rim(-0.05, -0.362), rim(0.05, -0.362), rim(0.122, -0.345)], 0.055, FRAMES);
  }
  line(pen, [[-0.075, -0.3], [-0.05, -0.315], [-0.025, -0.3]], 0.036, FRAMES);
  line(pen, [[0.2, -0.325], [0.31, -0.3]], 0.045, FRAMES);

  if (pen.frame === 1) {
    pen.shape(at(smooth([[-0.125, -0.092], [-0.05, -0.083], [0.03, -0.09], [0.005, -0.035], [-0.05, -0.015], [-0.105, -0.04]], 5)), '#8e3b36', 3);
    pen.shape(at(oval(-0.05, -0.036, 0.032, 0.014, 14)), '#ee8f86', 3, false);
  } else line(pen, [[-0.135, -0.09], [-0.1, -0.062], [-0.05, -0.052], [0, -0.062], [0.035, -0.092]], 0.04, '#a24a3c');
};

// ─── The paper ──────────────────────────────────────────────────────────────
// Both stretch a little, to fit what's being said.

const UNDER = '#d8503f';

/** Beside the portrait, with a tail towards it. */
export const WIDE: Box = { x: 0, y: 0, w: 9, h: 2.1 };
export const wide: Draw = (pen) => {
  pen.shape([[0.5, 0.5], [9.32, 0.12], [9.1, 2.3], [0.35, 2.36]], UNDER, 3);
  pen.shape([[0.1, 0.16], [9.12, -0.16], [8.93, 2.05], [0.22, 2.16], [0.16, 1.52], [-0.28, 1.6], [-0.1, 1.24], [-0.95, 1.06], [0.13, 0.78]], PAPER, 3);
};

/** Under the portrait. */
export const TALL: Box = { x: 0, y: 0, w: 4.4, h: 2 };
export const tall: Draw = (pen) => {
  pen.shape([[0.12, 0.3], [4.54, 0.2], [4.46, 2.17], [0.16, 2.2]], UNDER, 3);
  pen.shape([[-0.02, 0.1], [1.72, 0.04], [1.62, -0.42], [1.98, -0.12], [2.06, 0.02], [4.44, -0.08], [4.36, 1.98], [0.04, 2.05]], PAPER, 3);
};

/** Behind their name. */
export const TAG: Box = { x: 0, y: 0, w: 2.2, h: 0.55 };
export const tag: Draw = (pen) => {
  pen.shape([[0.06, 0.02], [2.3, -0.06], [2.14, 0.53], [-0.08, 0.6]], HAIR, 3);
  // A wash alone dries grey
  for (const y of [0.09, 0.2, 0.31, 0.42, 0.5]) pen.mark([[0.09 - y * 0.12, y + 0.02], [1.1, y], [2.24 - y * 0.24, y - 0.05]], 0.16, HAIR);
};
