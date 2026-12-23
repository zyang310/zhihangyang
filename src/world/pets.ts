import { capsule, oval, project, smooth, type P2 } from './paint';
import type { Draw } from './pen';

// The animals, drawn from their photos. Each faces left, standing on x, y. Frame 1 swishes the tail,
// and frames 2 and 3 are the two halves of a step.

const LINE = '#3a3034';
const BLUSH = '#ee8f86';

/** How far the legs swing in this frame: one front and one back leg forward, the others back. */
const swing = (frame: number) => (frame === 2 ? 1 : frame === 3 ? -1 : 0);

/** A curly outline: every stretch of the shape puffs outwards. */
function curly(pts: P2[], puff: number, every: number): P2[] {
  const line = smooth(pts, 8);
  const area = line.reduce((sum, [x, y], i) => sum + x * line[(i + 1) % line.length][1] - line[(i + 1) % line.length][0] * y, 0);
  const out: P2[] = [];
  let start = line[0];
  let run = 0;
  for (let i = 1; i <= line.length; i++) {
    const p = line[i % line.length];
    run += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]);
    if (run < every && i < line.length) continue;
    const [dx, dy] = [p[0] - start[0], p[1] - start[1]];
    const len = Math.hypot(dx, dy) || 1;
    const [nx, ny] = area > 0 ? [dy / len, -dx / len] : [-dy / len, dx / len];
    for (const [t, k] of [[0, 0], [0.2, 0.7], [0.5, 1], [0.8, 0.7]]) out.push([start[0] + dx * t + nx * puff * k, start[1] + dy * t + ny * puff * k]);
    start = p;
    run = 0;
  }
  return out;
}

/** Strawberry, the dog: golden curls, a cream beard, long ears and a red collar. */
export const strawberry = (x: number, y: number): Draw => (pen) => {
  const [ox, oy] = project(x, y);
  const S = 1.22;
  const at = (pts: P2[]): P2[] => pts.map(([a, b]) => [ox + a * S, oy + b * S]);
  const fur = '#e8b26f';
  const cream = '#fcf0d6';
  const ear = '#bb7a4c';
  const pale = '#f7dfb8';
  const curl = '#c98a4c';
  const step = swing(pen.frame) * 0.085;
  // A feathery tail
  pen.shape(at(curly(pen.frame % 2 ? [[0.56, -0.72], [0.8, -0.84], [1.02, -0.8], [1.16, -0.62], [1.04, -0.56], [0.86, -0.62], [0.62, -0.56]] : [[0.56, -0.74], [0.8, -0.72], [0.98, -0.54], [1.04, -0.28], [0.92, -0.26], [0.8, -0.44], [0.6, -0.56]], 0.03, 0.13)), fur, 3);
  /** A leg from the hip at `lx`, its paw swung forward (left) or back. The paw going forward is off the floor. */
  const leg = (lx: number, back: boolean, go: number) => {
    const px = lx - go;
    const up = go > 0 ? -0.045 : 0;
    pen.shape(at(capsule(lx, -0.42, px - 0.01, -0.12 + up, 0.25, 0.22)), fur, back ? 2 : 3);
    pen.shape(at(curly([[px - 0.11, -0.22 + up], [px + 0.09, -0.22 + up], [px + 0.12, -0.05 + up], [px, 0.01 + up], [px - 0.16, -0.01 + up], [px - 0.15, -0.1 + up]], 0.018, 0.09)), cream, back ? 2 : 3);
  };
  leg(-0.1, true, -step);
  leg(0.6, true, step);
  pen.shape(at(curly([[-0.4, -0.36], [-0.42, -0.66], [-0.12, -0.8], [0.3, -0.8], [0.62, -0.74], [0.72, -0.5], [0.6, -0.32], [0.14, -0.28], [-0.24, -0.27]], 0.035, 0.15)), fur, 3);
  for (const [cx, cy] of [[0.12, -0.64], [0.34, -0.56], [0.52, -0.64], [0.2, -0.44], [0.46, -0.42]]) pen.mark(at([[cx - 0.05, cy], [cx - 0.01, cy + 0.035], [cx + 0.04, cy + 0.015], [cx + 0.03, cy - 0.025]]), 0.02, curl);
  leg(-0.3, false, step);
  leg(0.42, false, -step);
  // Cream chest, then the collar
  pen.shape(at(curly([[-0.6, -0.62], [-0.3, -0.6], [-0.24, -0.44], [-0.36, -0.34], [-0.5, -0.44]], 0.02, 0.1)), cream, 3, false);

  const h = (pts: P2[]) => at(pts.map(([a, b]) => [a - 0.46, b - 1.02]));
  pen.mark(h([[-0.24, 0.34], [0, 0.42], [0.25, 0.34]]), 0.085, '#c9463c');
  for (const [a, b] of [[-0.14, 0.38], [0, 0.415], [0.14, 0.38]]) pen.shape(h(oval(a, b, 0.018, 0.018, 8)), '#fdf3d6', 3, false);
  pen.shape(h(curly([[-0.3, -0.14], [-0.3, -0.36], [0, -0.46], [0.3, -0.36], [0.32, -0.12], [0.36, 0.1], [0.24, 0.32], [0, 0.38], [-0.24, 0.32], [-0.36, 0.1]], 0.03, 0.13)), fur, 3);
  // The beard
  pen.shape(h(curly([[-0.06, -0.2], [0.06, -0.2], [0.11, -0.06], [0.28, 0.04], [0.31, 0.2], [0.17, 0.35], [0, 0.4], [-0.17, 0.35], [-0.31, 0.2], [-0.28, 0.04], [-0.11, -0.06]], 0.022, 0.1)), cream, 3, false);
  // Long ears, over the sides of the face
  for (const s of [-1, 1]) {
    pen.shape(h(curly([[s * 0.25, -0.34], [s * 0.4, -0.26], [s * 0.5, 0.02], [s * 0.48, 0.24], [s * 0.38, 0.27], [s * 0.32, 0.06], [s * 0.27, -0.14]], 0.022, 0.12)), ear, 3);
    pen.mark(h([[s * 0.39, -0.1], [s * 0.425, 0.04], [s * 0.41, 0.15]]), 0.018, '#a5673a');
    pen.shape(h(oval(s * 0.165, -0.08, 0.05, 0.062, 12)), LINE, 3, false);
    pen.shape(h(oval(s * 0.165 - 0.015, -0.105, 0.017, 0.019, 8)), '#ffffff', 3, false);
    pen.shape(h(oval(s * 0.225, 0.07, 0.06, 0.038, 12)), BLUSH, 3, false);
  }
  // A shaggy mop over the brow
  pen.shape(h(curly([[-0.27, -0.24], [-0.24, -0.42], [0, -0.52], [0.24, -0.42], [0.27, -0.24], [0.14, -0.17], [0.05, -0.22], [-0.05, -0.2], [-0.15, -0.16]], 0.035, 0.12)), pale, 3);
  for (const [a, c] of [[-0.13, -0.36], [0.02, -0.41], [0.15, -0.34]]) pen.mark(h([[a - 0.03, c - 0.03], [a, c + 0.04], [a - 0.02, c + 0.1]]), 0.018, curl);
  pen.shape(h(smooth([[-0.06, 0.18], [0.06, 0.18], [0.05, 0.3], [-0.05, 0.3]], 4)), '#ee7f84', 3, false);
  pen.mark(h([[-0.13, 0.15], [-0.065, 0.2], [0, 0.14], [0.065, 0.2], [0.13, 0.15]]), 0.024, LINE);
  pen.shape(h(smooth([[-0.09, 0.03], [0, 0], [0.09, 0.03], [0.06, 0.1], [0, 0.14], [-0.06, 0.1]], 4)), '#5a4448', 3, false);
};

interface Coat {
  fur: string;
  /** Ears and tail, and the outline of the tail's rings. */
  points: string;
  ring: string;
  eye: string;
  size: number;
  /** How much rounder than a slim cat. */
  round: number;
  patches?: boolean;
  /** A grey mask with stripes, white chest and socks. */
  mask?: string;
}

/** White and round, with a black patch over one ear, black spots and a ringed tail. */
const PATCHES: Coat = { fur: '#fffdf6', points: '#45424c', ring: '#a7a59f', eye: '#d6b04e', size: 1.12, round: 1.22, patches: true };
/** Cream, with grey ears and tail, a striped forehead, white socks and blue eyes. */
const BLUE_EYES: Coat = { fur: '#ecdcc0', points: '#8f8078', ring: '#6d6260', eye: '#86b7d8', size: 0.98, round: 0.96, mask: '#b5a596' };

const cat = (coat: Coat) => (x: number, y: number): Draw => (pen) => {
  const [ox, oy] = project(x, y);
  const { fur, points, ring, eye, size, round, patches, mask } = coat;
  const at = (pts: P2[]): P2[] => pts.map(([a, b]) => [ox + a * size, oy + b * size]);
  const white = '#fffdf6';
  const sock = mask ? white : fur;
  const step = swing(pen.frame) * 0.07;

  const tail: P2[] = pen.frame % 2 ? [[0.4, -0.34], [0.56, -0.4], [0.66, -0.54], [0.7, -0.7], [0.66, -0.8]] : [[0.4, -0.34], [0.54, -0.42], [0.58, -0.58], [0.52, -0.74], [0.42, -0.78]];
  pen.mark(at(tail), 0.15, LINE);
  pen.mark(at(tail), 0.105, points);
  tail.slice(1, -1).forEach(([a, b], i) => {
    const [nx, ny] = [tail[i + 2][0] - tail[i][0], tail[i + 2][1] - tail[i][1]];
    const k = 0.04 / Math.hypot(nx, ny);
    pen.mark(at([[a - ny * k, b + nx * k], [a + ny * k, b - nx * k]]), 0.04, ring);
  });

  const leg = (lx: number, tone: 2 | 3, go: number) => {
    const px = lx - go;
    const up = go > 0 ? -0.035 : 0;
    pen.shape(at(capsule(lx, -0.22, px, -0.05 + up, 0.13)), fur, tone);
    pen.shape(at(oval(px - 0.015, -0.035 + up, 0.08, 0.05, 12)), sock, tone, !!mask);
  };
  leg(-0.06, 2, -step);
  leg(0.34, 2, step);
  const b = (v: number) => -0.31 + (v + 0.31) * round;
  pen.shape(at(smooth([[-0.28, b(-0.2)], [-0.28, b(-0.42)], [-0.06, b(-0.5)], [0.22, b(-0.51)], [0.43, b(-0.42)], [0.47, b(-0.24)], [0.32, b(-0.14)], [-0.12, b(-0.13)]], 5)), fur, 3);
  if (patches) {
    pen.shape(at(smooth([[0.2, b(-0.505)], [0.36, b(-0.475)], [0.4, b(-0.38)], [0.3, b(-0.34)], [0.2, b(-0.4)]], 4)), points, 3, false);
    pen.shape(at(smooth([[0, b(-0.5)], [0.08, b(-0.5)], [0.1, b(-0.38)], [0.06, b(-0.3)], [0.01, b(-0.38)]], 4)), points, 3, false);
  }
  if (mask) {
    pen.shape(at(smooth([[-0.27, -0.42], [-0.1, -0.44], [-0.06, -0.26], [-0.16, -0.16], [-0.27, -0.22]], 4)), white, 3, false);
    for (const sx of [0.08, 0.2, 0.32]) pen.mark(at([[sx, -0.48], [sx + 0.03, -0.39]]), 0.028, mask);
  }
  leg(-0.2, 3, step);
  leg(0.22, 3, -step);

  const h = (pts: P2[]) => at(pts.map(([a, c]) => [a - 0.27, c - 0.62]));
  const tall = mask ? 0.42 : 0.36;
  for (const s of [-1, 1]) {
    pen.shape(h([[s * 0.25, -0.04], [s * 0.27, -tall], [s * 0.04, -0.2]]), mask || s === 1 ? points : fur, 3);
    pen.shape(h([[s * 0.21, -0.15], [s * 0.23, -tall + 0.09], [s * 0.12, -0.2]]), '#f4b9ae', 3, false);
  }
  pen.shape(h(oval(0, 0, 0.29, 0.24, 24)), fur, 3);
  if (patches) pen.shape(h(smooth([[-0.03, -0.23], [0.1, -0.225], [0.22, -0.16], [0.265, -0.05], [0.17, -0.085], [0.05, -0.13]], 4)), points, 3, false);
  if (mask) {
    for (const s of [-1, 1]) pen.shape(h(smooth([[s * 0.05, -0.12], [s * 0.18, -0.13], [s * 0.26, -0.02], [s * 0.2, 0.07], [s * 0.08, 0.05]], 4)), mask, 3, false);
    for (const sx of [-0.1, -0.05, 0.05, 0.1]) pen.mark(h([[sx, -0.215], [sx * 0.95, -0.125]]), 0.024, points);
    pen.shape(h(smooth([[-0.03, -0.12], [0.03, -0.12], [0.06, 0.04], [0.18, 0.1], [0.12, 0.2], [0, 0.225], [-0.12, 0.2], [-0.18, 0.1], [-0.06, 0.04]], 4)), white, 3, false);
  }
  for (const s of [-1, 1]) {
    pen.shape(h(oval(s * 0.13, -0.005, 0.06, 0.064, 14)), LINE, 3, false);
    pen.shape(h(oval(s * 0.13, -0.005, 0.048, 0.052, 14)), eye, 3, false);
    pen.shape(h(oval(s * 0.13, -0.002, 0.027, 0.044, 10)), LINE, 3, false);
    pen.shape(h(oval(s * 0.13 - 0.012, -0.025, 0.011, 0.012, 8)), '#ffffff', 3, false);
    pen.shape(h(oval(s * 0.205, 0.085, 0.045, 0.027, 10)), BLUSH, 3, false);
    for (const k of [0, 1]) pen.mark(h([[s * 0.21, 0.055 + k * 0.05], [s * 0.37, 0.03 + k * 0.085]]), 0.012, '#8f8078');
  }
  pen.shape(h([[-0.03, 0.06], [0.03, 0.06], [0, 0.095]]), '#e0707a', 3, false);
  pen.mark(h([[-0.06, 0.11], [-0.03, 0.135], [0, 0.105], [0.03, 0.135], [0.06, 0.11]]), 0.018, LINE);
};

/** Sesame is the white cat with black patches, Sunshine the cream one with blue eyes. */
export const sesame = cat(PATCHES);
export const sunshine = cat(BLUE_EYES);
