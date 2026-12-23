import { oval, smooth, type P2 } from './paint';
import type { Draw, Pen } from './pen';

// Things painted around the scene. Positions are in picture units: 0,0 is the back corner
// of the floor, x to the right, y down.

export interface Piece {
  draw: Draw;
  /** Over the tiles' lower edges, instead of behind everything. */
  front?: boolean;
  still?: boolean;
  /** Fades into the page towards its foot. */
  fades?: boolean;
}

/** A curled cloud. Each puff is [x, height, radius]; its base sits on y. */
function cloud(pen: Pen, x: number, y: number, s: number, puffs: [number, number, number][], color: string) {
  const left = puffs[0];
  const right = puffs[puffs.length - 1];
  const x0 = left[0] - left[2];
  const x1 = right[0] + right[2];
  const top: P2[] = [];
  const n = 64;
  for (let i = 0; i <= n; i++) {
    const px = x0 + ((x1 - x0) * i) / n;
    let up = 0;
    for (const [cx, h, r] of puffs) if (Math.abs(px - cx) < r) up = Math.max(up, h + Math.sqrt(r * r - (px - cx) ** 2));
    top.push([x + px * s, y - up * s]);
  }
  const base: P2[] = [];
  for (let i = 1; i < 16; i++) base.push([x + (x1 - ((x1 - x0) * i) / 16) * s, y + Math.sin((i / 16) * Math.PI) * 0.13 * s]);
  pen.shape([...top, ...base], color, 3);
  for (const [cx, h, r] of puffs) {
    if (r < 0.3) continue;
    const curl: P2[] = [];
    for (let i = 0; i <= 22; i++) {
      const a = -Math.PI * 0.95 + (i / 22) * Math.PI * 2.5;
      const k = r * (0.7 - (i / 22) * 0.52);
      curl.push([x + (cx + Math.cos(a) * k) * s, y - (h - Math.sin(a) * k) * s]);
    }
    pen.mark(curl, 0.028, '#8fb9b4');
  }
}

const MIST = '#dcebe4';
export const cloudAt = (x: number, y: number, s: number, puffs: [number, number, number][], color = MIST): Draw => (pen) => cloud(pen, x, y, s, puffs, color);

export const LONG: [number, number, number][] = [[-1.35, 0.1, 0.22], [-0.85, 0.2, 0.42], [-0.1, 0.34, 0.55], [0.7, 0.2, 0.44], [1.25, 0.1, 0.24]];
export const ROUND: [number, number, number][] = [[-0.62, 0.12, 0.3], [0, 0.3, 0.46], [0.62, 0.12, 0.32]];

export const sunAt = (x: number, y: number): Draw => (pen) => {
  pen.shape(oval(x, y, 1.05, 1.05, 40), '#e2705a', 3, false);
};

/** A far-off range: each peak is [x, height, half-width]. */
export const hills = (foot: number, peaks: [number, number, number][], color: string): Draw => (pen) => {
  for (const [x, h, w] of peaks) {
    const slope: P2[] = [[-1, 0], [-0.72, 0.2], [-0.5, 0.55], [-0.3, 0.68], [-0.14, 0.95], [0.02, 1], [0.16, 0.86], [0.3, 0.8], [0.46, 0.5], [0.7, 0.3], [1, 0]];
    const line = smooth(slope.map(([a, b]) => [x + a * w, foot - b * h] as P2), 4);
    pen.shape(line, color, 3);
    // A few dry strokes down the near side
    for (const [a, b, len] of [[0.05, 0.86, 0.22], [0.2, 0.7, 0.24], [-0.16, 0.74, 0.2]]) pen.mark([[x + a * w, foot - b * h], [x + (a + 0.05) * w, foot - (b - len / 2) * h], [x + (a + 0.03) * w, foot - (b - len) * h]], 0.03, '#7d9c9c');
  }
};
