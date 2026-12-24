import { onNote } from './bedroom';
import type { Box } from './closeup';
import { oval, smooth, type P2, type P3 } from './paint';
import type { Draw } from './pen';

// The note with the quests on it: lying in the room, and in the visitor's hand. bedroom.ts says where it lies.

const PAPER = '#fffdf6';
const FOLD = '#e9dcbd';
const INK = '#4a4652';
const RED = '#c4301f';

/** On the floor. The same page as below, only small. */
export const lying: Draw = (pen) => {
  const at = (u: number, v: number, z = 0): P3 => [...onNote(u, v), z];
  const line = (pts: P2[], w: number, color: string) => pen.line(pts.map(([u, v]) => at(u, v)), w, color);
  pen.face([at(0.03, 0.05), at(1.08, 0.04), at(1.09, 0.95), at(0.95, 1.1), at(0.04, 1.09)], '#c08d57', 3, false);
  // Two corners have curled up
  pen.face([at(0, 0, 0.05), at(0.5, 0.01), at(1, 0, 0.07), at(1, 0.84), at(0.83, 1), at(0.4, 1), at(0, 1)], PAPER, 3);
  pen.face([at(0.83, 1), at(1, 0.84), at(0.84, 0.85, 0.05)], FOLD, 3);
  pen.text(at(0.09, 0.2), at(1.09, 0.2), at(0.09, -0.8), 'Quests', 0.23, '#22302b', '700 1px "Barlow Condensed"', 'left');
  line([[0.09, 0.26], [0.3, 0.245], [0.56, 0.262]], 0.035, RED);
  [0.62, 0.52, 0.58, 0.66, 0.46, 0.5].forEach((long, i) => {
    const v = 0.36 + i * 0.105;
    pen.line([at(0.1, v - 0.03), at(0.165, v - 0.03), at(0.165, v + 0.03), at(0.1, v + 0.03)], 0.018, INK, true);
    line([[0.24, v], [0.24 + long * 0.5, v - 0.008], [0.24 + long, v + 0.004]], 0.032, '#8d8a93');
  });
};

/** Held up. It stretches a little, to fit what's on it. */
export const SHEET: Box = { x: 0, y: 0, w: 4.4, h: 5.1 };
export const sheet: Draw = (pen) => {
  pen.shape([[0.14, 0.12], [4.52, 0.1], [4.5, 4.5], [3.8, 5.24], [0.12, 5.26]], '#cdb692', 3, false);
  pen.shape([[0.02, 0.04], [2.2, -0.03], [4.38, 0.03], [4.42, 2.5], [4.36, 4.36], [3.62, 5.1], [2, 5.05], [0.03, 5.12], [-0.03, 2.6]], PAPER, 3);
  // It was folded in four once
  pen.mark([[0.06, 2.62], [2.2, 2.57], [4.34, 2.6]], 0.03, '#eee4cd');
  pen.mark([[2.21, 0.04], [2.18, 2.5], [2.2, 5]], 0.03, '#eee4cd');
  // Somebody walked over it
  for (const [x, y, k] of [[2.72, 4.72, 1], [3.3, 4.42, 0.9]]) {
    pen.shape(smooth([[x - 0.12 * k, y + 0.08 * k], [x, y - 0.06 * k], [x + 0.12 * k, y + 0.08 * k], [x, y + 0.12 * k]], 5), '#e3b9a2', 3, false);
    for (const [dx, dy] of [[-0.17, -0.06], [-0.06, -0.16], [0.07, -0.16], [0.18, -0.05]]) pen.shape(oval(x + dx * k, y + dy * k, 0.045 * k, 0.06 * k, 12), '#e3b9a2', 3, false);
  }
  pen.shape([[3.62, 5.1], [4.36, 4.36], [3.7, 4.42]], FOLD, 3);
};

/** Bobs above it, so nobody misses it. */
export const mark: Draw = (pen) => {
  for (const [color, by] of [['#fffdf6', 0.075], [RED, 0]] as const) {
    const out = (pts: P2[], [cx, cy]: P2) => pts.map(([x, y]): P2 => [x + Math.sign(x - cx) * by, y + Math.sign(y - cy) * by]);
    pen.shape(smooth(out([[-0.17, -1.15], [0.04, -1.2], [0.2, -1.13], [0.1, -0.46], [-0.07, -0.45]], [0.01, -0.8]), 4), color, 3);
    pen.shape(oval(0.01, -0.19, 0.125 + by, 0.12 + by, 20), color, 3);
  }
};
