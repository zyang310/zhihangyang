import { oval, project, smooth, type P2, type P3 } from './paint';
import type { Draw, Pen } from './pen';
import { CREAM, blossom } from './room';

// Outside the room: the bit of grass where Zhi Hang waits for a visitor, and the stones that lead inside.

/** The middle of the grass, on the floor's grid. The room ends at x = 11.6. */
export const YARD: P2 = [20.25, 5.3];

/** An uneven round shape lying flat, `r` across from its middle. */
function patch([x, y]: P2, r: number, z: number, wobble: number[]): P3[] {
  const round = wobble.map((k, i): P2 => {
    const a = (i / wobble.length) * Math.PI * 2;
    return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k];
  });
  return smooth(round, 5).map(([a, b]): P3 => [a, b, z]);
}

/** Something flat with a thickness: its near side, then its top. */
function clod(pen: Pen, at: P2, r: number, deep: number, wobble: number[], top: string, side: string) {
  const upper = patch(at, r, 0, wobble).map((p) => project(...p));
  // The near side hangs from the leftmost point round to the rightmost
  const n = upper.length;
  const far = (better: (a: number, b: number) => boolean) => upper.reduce((best, p, i) => (better(p[0], upper[best][0]) ? i : best), 0);
  const [left, right] = [far((a, b) => a < b), far((a, b) => a > b)];
  const rim: P2[] = [];
  for (let i = right; ; i = (i + 1) % n) {
    rim.push(upper[i]);
    if (i === left) break;
  }
  const low = rim.map(([x, y], i): P2 => [x + (i / (rim.length - 1) - 0.5) * 0.12, y + deep * (0.72 + 0.28 * Math.sin((i / (rim.length - 1)) * Math.PI))]);
  pen.shape([...rim, ...low.reverse()], side, 1);
  pen.shape(upper, top, 0);
}

/** A few blades of grass. */
function tuft(pen: Pen, [x, y]: P2, k = 1) {
  const [px, py] = project(x, y);
  for (const [lean, tall] of [[-0.1, 0.15], [-0.02, 0.22], [0.08, 0.17]]) pen.mark([[px + lean * 0.3 * k, py], [px + lean * k, py - tall * k]], 0.024 * k, '#5f8656');
}

export const lawn: Draw = (pen) => {
  const [x, y] = YARD;
  clod(pen, YARD, 1.6, 0.4, [1, 0.95, 1.03, 0.97, 1.02, 1.05, 0.96, 1, 1.04, 0.96], '#b3cb82', '#b98562');
  const top = pen.top(x, y);
  for (const [u, v, r, color] of [[-0.95, 0.75, 0.13, CREAM], [0.95, 0.85, 0.14, CREAM], [0.05, 1.2, 0.11, '#f2b3a6'], [1.2, -0.35, 0.12, '#f2b3a6'], [0.35, -1.15, 0.11, CREAM]] as const) blossom(top, u, v, r, color);
  for (const [u, v, k] of [[-1.25, 0.2, 1], [-0.45, 1.2, 1.1], [0.55, 1.1, 1.1], [1.2, 0.35, 1], [0.95, -0.95, 0.9], [-0.35, -1.2, 0.85]]) tuft(pen, [x + u, y + v], k);
};

export const stones: Draw = (pen) => {
  // The furthest ones first
  for (const [x, y, r, turn] of [[12.75, 5.1, 0.5, 0], [14.05, 5.35, 0.56, 2], [15.4, 5.05, 0.52, 5], [16.75, 5.3, 0.56, 3], [18.05, 5.05, 0.54, 1]]) {
    const wobble = [1, 0.92, 1.05, 0.96, 1.03, 0.9, 1.04];
    clod(pen, [x, y], r, 0.17, [...wobble.slice(turn), ...wobble.slice(0, turn)], '#e4dcca', '#a7a59f');
  }
};

/** A low red sun behind them. */
export const dawn: Draw = (pen) => {
  const [x, y] = project(...YARD);
  pen.shape(oval(x + 0.25, y - 2.1, 1.5, 1.5, 48), '#e2705a', 3, false);
};
