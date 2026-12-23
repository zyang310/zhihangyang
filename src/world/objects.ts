import { capsule, oval, project, smooth, type P2, type P3 } from './paint';
import type { Draw, Plane } from './pen';

// Zhi Hang's things, each drawn around a floor position of its own. bedroom.ts puts them in the room,
// and art.ts makes them icons.

// ─── From the family restaurant ──────────────────────────────────────────────

/** The lucky cat. Frame 1 has its paw down. */
export const cat: Draw = (pen) => {
  const [x, y] = project(6.75, 2.28, 1.09);
  const at = (pts: P2[]): P2[] => pts.map(([a, b]) => [x + a, y + b]);
  const gold = '#f7c948';
  pen.shape(at(smooth([[-0.2, 0.02], [-0.24, -0.2], [-0.14, -0.36], [0.14, -0.36], [0.24, -0.2], [0.2, 0.02], [0, 0.06]], 4)), gold, 3);
  pen.shape(at([[-0.2, -0.56], [-0.19, -0.78], [-0.05, -0.68]]), gold, 3);
  pen.shape(at([[0.2, -0.56], [0.19, -0.78], [0.05, -0.68]]), gold, 3);
  pen.shape(at(oval(0, -0.5, 0.23, 0.2)), gold, 3);
  pen.mark(at([[-0.13, -0.33], [0, -0.3], [0.13, -0.33]]), 0.045, '#d8402f');
  pen.shape(at(oval(0, -0.27, 0.035, 0.035, 10)), '#2f8f5a', 3, false);
  for (const s of [-1, 1]) pen.mark(at([[s * 0.12, -0.51], [s * 0.085, -0.54], [s * 0.05, -0.51]]), 0.022, '#1d1a22');
  pen.mark(at([[-0.03, -0.45], [0, -0.43], [0.03, -0.45]]), 0.02, '#d8402f');
  for (const s of [-0.16, 0.16]) pen.shape(at(oval(s, -0.45, 0.04, 0.028, 10)), '#ee8f86', 3, false);
  pen.shape(at(oval(0.02, -0.12, 0.1, 0.13)), '#fff3c4', 3);
  const paw = pen.frame ? capsule(-0.2, -0.3, -0.32, -0.44, 0.13) : capsule(-0.2, -0.3, -0.29, -0.68, 0.13);
  pen.shape(at(paw), gold, 3);
};

/** A takeout box, asleep. */
export const takeout = (x: number, y: number, z = 0): Draw => (pen) => {
  const a = 0.17;
  const b = 0.25;
  const h = 0.44;
  const q = (s: number, zz: number): P3[] => [[x - s, y - s, z + zz], [x + s, y - s, z + zz], [x + s, y + s, z + zz], [x - s, y + s, z + zz]];
  const lo = q(a, 0);
  const hi = q(b, h);
  pen.face([lo[3], lo[2], hi[2], hi[3]], '#fffdf6', 1);
  pen.face([lo[2], lo[1], hi[1], hi[2]], '#fffdf6', 2);
  const lid = q(b * 0.62, h + 0.13);
  pen.face([hi[3], hi[2], lid[2], lid[3]], '#fffdf6', 1);
  pen.face([hi[2], hi[1], lid[1], lid[2]], '#fffdf6', 2);
  pen.face(lid, '#fffdf6', 0);
  // Asleep, under a wire handle
  const s = pen.front(x - 0.2, y + 0.215, z);
  for (const u of [0.1, 0.3]) s.line([[u - 0.045, 0.25], [u, 0.215], [u + 0.045, 0.25]], 0.026, '#3a3034');
  for (const u of [0.05, 0.35]) s.circle(u, 0.17, 0.038, '#f2a096', false, 3);
  s.line([[0.17, 0.18], [0.2, 0.16], [0.23, 0.18]], 0.02, '#c4483a');
  const [hx, hy] = project(x, y, z + h * 0.92);
  pen.mark(Array.from({ length: 11 }, (_, i) => {
    const t = Math.PI + (i / 10) * Math.PI;
    return [hx + Math.cos(t) * 0.36, hy + Math.sin(t) * 0.4] as P2;
  }), 0.022, '#6e6a72');
};

// ─── Copenhagen ──────────────────────────────────────────────────────────────

export const boat: Draw = (pen) => {
  const z = -0.12;
  const hull: P3[] = [[10.3, 3.72, z], [11.75, 3.72, z], [12.2, 3.5, z + 0.34], [11.85, 3.86, z + 0.32], [10.12, 3.86, z + 0.32]];
  pen.face([[10.12, 3.86, z + 0.32], [11.85, 3.86, z + 0.32], [12.2, 3.5, z + 0.34], [11.85, 3.2, z + 0.32], [10.12, 3.2, z + 0.32]], '#d9a860', 0);
  pen.face([hull[4], hull[0], hull[1], hull[2], hull[3]], '#fffaf0', 1);
  pen.line([[10.16, 3.86, z + 0.24], [11.85, 3.86, z + 0.24], [12.15, 3.55, z + 0.27]], 0.04, '#2b5fae');
  pen.line([[11.05, 3.5, z + 0.3], [11.05, 3.5, z + 1.95]], 0.055, '#7a4a2a');
  pen.face([[11.12, 3.5, z + 0.5], [11.95, 3.5, z + 0.5], [11.12, 3.5, z + 1.85]], '#fffaf0', 1);
  pen.face([[10.98, 3.5, z + 0.5], [10.4, 3.5, z + 0.5], [10.98, 3.5, z + 1.6]], '#f3c9a2', 1);
};

// ─── Chapel Hill ─────────────────────────────────────────────────────────────
/** The Old Well. */
export const oldWell: Draw = (pen) => {
  const x = 10.3;
  const y = 6;
  pen.cyl(x, y, 0, 1.3, 0.12, '#c98f74', { top: '#dba68a' });
  pen.cyl(x, y, 0.12, 1.08, 0.12, '#e9e4d8');
  const r = 0.86;
  const h = 1.3;
  const column = (k: number) => {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = x + Math.cos(a) * r;
    const cy = y + Math.sin(a) * r;
    pen.cyl(cx, cy, 0.24, 0.085, h, '#fbfaf6');
    pen.cyl(cx, cy, 0.24 + h - 0.08, 0.12, 0.08, '#fbfaf6');
  };
  const depth = (k: number) => {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    return Math.cos(a) + Math.sin(a);
  };
  const order = [0, 1, 2, 3, 4, 5, 6, 7].sort((a, b) => depth(a) - depth(b));
  order.slice(0, 4).forEach(column);
  pen.cyl(x, y, 0.24, 0.3, 0.1, '#d8d3c6');
  pen.cyl(x, y, 0.34, 0.13, 0.42, '#e9e4d8');
  pen.cyl(x, y, 0.76, 0.18, 0.1, '#e9e4d8', { r2: 0.3, top: '#7bafd4' });
  order.slice(4).forEach(column);
  pen.cyl(x, y, 0.24 + h, 1.02, 0.17, '#fbfaf6');
  const [cx, cy] = project(x, y, 0.41 + h);
  const R = 0.94 * Math.SQRT2;
  const dome: P2[] = [];
  for (let i = 0; i <= 20; i++) {
    const a = Math.PI + (i / 20) * Math.PI;
    dome.push([cx + Math.cos(a) * R, cy + Math.sin(a) * 0.98]);
  }
  for (let i = 1; i < 12; i++) {
    const a = (i / 12) * Math.PI;
    dome.push([cx + Math.cos(a) * R, cy + (Math.sin(a) * R) / 2]);
  }
  pen.shape(dome, '#7bafd4', 3);
  for (const k of [-0.78, -0.36, 0.1, 0.52]) {
    pen.mark(Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      const lean = Math.sin((t * Math.PI) / 2);
      return [cx + k * R * lean, cy - 0.97 * Math.cos((t * Math.PI) / 2) + 0.5 * R * Math.sqrt(1 - k * k) * lean * 0.96] as P2;
    }), 0.02, '#4a7fa6');
  }
  pen.shape(oval(cx, cy - 1.02, 0.09, 0.1, 12), '#fbfaf6', 3);
};

/** An oyster with its pearl, for Pearl Hacks. */
export const oyster: Draw = (pen) => {
  const [x, y] = project(12.05, 7.2);
  const at = (pts: P2[]): P2[] => pts.map(([a, b]) => [x + a, y + b]);
  const shell = (cy: number, k: number, flip: 1 | -1): P2[] =>
    Array.from({ length: 25 }, (_, i) => {
      const t = Math.PI + (i / 24) * Math.PI;
      const ripple = 1 + 0.055 * Math.cos(i * 1.6);
      return [Math.cos(t) * 0.66 * ripple, cy + flip * Math.sin(t) * k * ripple] as P2;
    });
  pen.shape(at([...shell(-0.36, 0.72, 1)]), '#b79ac8', 1);
  pen.shape(at(shell(-0.38, 0.6, 1).map(([a, b]) => [a * 0.86, b] as P2)), '#fbe3ee', 3);
  for (const k of [-0.42, -0.2, 0, 0.2, 0.42]) pen.mark(at([[k * 0.35, -0.44], [k * 1.05, -0.86 + Math.abs(k) * 0.35]]), 0.02, '#d5a8c4');
  pen.shape(at(shell(-0.36, 0.42, -1)), '#a588ba', 2);
  pen.shape(at(oval(0, -0.36, 0.6, 0.15)), '#f7d3e2', 3);
  const [px, py] = [x, y - 0.5];
  pen.shape(oval(px, py, 0.17, 0.17), '#fdfbff', 3);
  pen.shape(oval(px - 0.05, py - 0.06, 0.05, 0.045, 10), '#ffffff', 3, false);
  for (const s of [-0.06, 0.06]) pen.shape(oval(px + s, py, 0.018, 0.025, 8), '#3a3034', 3, false);
  for (const s of [-0.1, 0.1]) pen.shape(oval(px + s, py + 0.05, 0.026, 0.018, 8), '#f2a096', 3, false);
};

// ─── Music ───────────────────────────────────────────────────────────────────
export const piano: Draw = (pen) => {
  const x = 4.75;
  const y = 6.35;
  const wood = '#b9643f';
  pen.box(x, y, 0, 2.1, 0.5, 1.32, wood);
  const f = pen.front(x, y + 0.5);
  f.rect(0.12, 0.88, 1.86, 0.34, '#d58a5c', true);
  f.rect(0.7, 0.86, 0.7, 0.4, '#fffaf0', true, 3);
  for (const v of [0.96, 1.06, 1.16]) f.line([[0.76, v], [1.34, v]], 0.012, '#5a5a72');
  for (const [u, v] of [[0.86, 0.99], [1.02, 1.08], [1.2, 1.02]]) f.circle(u, v, 0.035, '#2b2b33', false, 3);
  pen.box(x + 0.02, y + 0.5, 0.62, 0.12, 0.34, 0.12, wood);
  pen.box(x + 1.96, y + 0.5, 0.62, 0.12, 0.34, 0.12, wood);
  pen.box(x + 0.02, y + 0.5, 0, 0.1, 0.1, 0.62, wood);
  pen.box(x + 0.14, y + 0.5, 0.56, 1.82, 0.32, 0.12, '#fffdf4', { left: wood });
  const keys = pen.top(x + 0.14, y + 0.5, 0.68);
  for (let i = 1; i < 14; i++) keys.line([[i * 0.13, 0], [i * 0.13, 0.32]], 0.012, '#6a6472');
  for (let i = 0; i < 13; i++) if (![2, 6, 9, 13].includes(i)) keys.rect(0.09 + i * 0.13, 0, 0.075, 0.19, '#23222a', false, 3);
  pen.box(x + 1.98, y + 0.74, 0, 0.1, 0.1, 0.62, wood);
  // Books on top
  pen.box(x + 0.15, y + 0.08, 1.32, 0.5, 0.34, 0.09, '#3f7fa8');
  pen.box(x + 0.2, y + 0.1, 1.41, 0.44, 0.3, 0.08, '#e9a93c');
  pen.cyl(x + 1.7, y + 0.26, 1.32, 0.1, 0.2, '#6cae4c', { r2: 0.12, top: '#3a6b34' });
  const [nx, ny] = project(x + 1.7, y + 0.26, 1.5);
  for (const [a, b, c] of [[-0.14, -0.3, '#e8556a'], [0.02, -0.42, '#f6b13c'], [0.17, -0.28, '#e8556a']] as [number, number, string][]) {
    pen.mark([[nx, ny], [nx + a, ny + b]], 0.022, '#3a6b34');
    pen.shape(oval(nx + a, ny + b, 0.075, 0.07, 10), c, 3);
  }
};

export const bench: Draw = (pen) => {
  for (const [a, b] of [[0.05, 0.05], [0.85, 0.05], [0.05, 0.31], [0.85, 0.31]]) pen.box(5.35 + a, 7.5 + b, 0, 0.08, 0.08, 0.36, '#8a4a34');
  pen.box(5.35, 7.5, 0.36, 0.98, 0.44, 0.1, '#d8402f');
};

// ─── Project Hub and COMP 311 ────────────────────────────────────────────────
export const board: Draw = (pen) => {
  const x = 4.4;
  const y = 9.45;
  pen.box(x + 0.12, y, 0, 0.08, 0.1, 0.5, '#cfd6de');
  pen.box(x + 1.9, y, 0, 0.08, 0.1, 0.5, '#cfd6de');
  pen.box(x, y, 0.45, 2.1, 0.1, 1.35, '#e8edf2');
  const f = pen.front(x, y + 0.1, 0.45);
  const cards = [3, 2, 3];
  const tint = ['#e9a93c', '#4f9a80', '#c94f36'];
  cards.forEach((n, i) => {
    const u = 0.1 + i * 0.65;
    f.rect(u, 0.1, 0.6, 0.94, '#c4ced8', true, 3);
    f.line([[u + 0.05, 1.16], [u + 0.42, 1.16]], 0.04, '#3a4652');
    for (let k = 0; k < n; k++) {
      f.rect(u + 0.06, 0.78 - k * 0.3, 0.48, 0.22, '#ffffff', true, 3);
      f.rect(u + 0.06, 0.78 - k * 0.3, 0.07, 0.22, tint[(i + k) % 3], false, 3);
      f.line([[u + 0.19, 0.92 - k * 0.3], [u + 0.46, 0.92 - k * 0.3]], 0.02, '#5e7280');
      f.line([[u + 0.19, 0.84 - k * 0.3], [u + 0.36, 0.84 - k * 0.3]], 0.02, '#9fb0bc');
    }
  });
};

export const chip: Draw = (pen) => {
  const x = 5.95;
  const y = 10.35;
  const s = 1.3;
  for (let i = 0; i < 6; i++) {
    const k = 0.13 + i * 0.2;
    pen.box(x + k, y - 0.17, 0, 0.09, 0.2, 0.08, '#d9dde2', { bare: true });
    pen.box(x - 0.17, y + k, 0, 0.2, 0.09, 0.08, '#d9dde2', { bare: true });
  }
  pen.box(x, y, 0.05, s, s, 0.24, '#343a46');
  for (let i = 0; i < 6; i++) {
    const k = 0.13 + i * 0.2;
    pen.box(x + k, y + s, 0, 0.09, 0.17, 0.08, '#d9dde2');
    pen.box(x + s, y + k, 0, 0.17, 0.09, 0.08, '#d9dde2');
  }
  const t = pen.top(x, y, 0.29);
  t.rect(0.16, 0.16, s - 0.32, s - 0.32, '#566072', true);
  t.circle(0.27, s - 0.28, 0.05, '#d9dde2', false);
  t.text(s / 2, 0.68, 'COMP', 0.3, '#ffffff');
  t.text(s / 2, 1.0, '311', 0.42, '#ffffff');
};

// ─── Bittle ──────────────────────────────────────────────────────────────────
/** Bittle on a phone: one big, one small, paired. */
export const phone: Draw = (pen) => {
  const x = 12.95;
  const y = 10.6;
  pen.box(x, y, 0, 0.85, 0.14, 1.28, '#2e2440');
  bittle(pen.front(x, y + 0.14, -0.08));
};

// ─── Bittle ──────────────────────────────────────────────────────────────────
/** Bittle on a phone 0.85 wide and 1.28 tall: mentors and mentees, paired up. */
export function bittle(f: Plane) {
  f.rect(0.07, 0.17, 0.71, 1.1, '#fbd884', true, 3);
  f.rect(0.07, 1.1, 0.71, 0.17, '#ec6a4a', false, 3);
  const face = (u: number, v: number, r: number, c: string) => {
    f.poly([[u - r, v - r * 1.5], [u + r, v - r * 1.5], [u + r * 0.7, v - r * 0.5], [u - r * 0.7, v - r * 0.5]], c, false, 3);
    f.circle(u, v, r * 0.72, '#f6c79a', false, 3);
  };
  face(0.27, 0.8, 0.17, '#2f68b0');
  face(0.59, 0.74, 0.12, '#2f7a4e');
  f.rect(0.17, 0.24, 0.51, 0.18, '#ec6a4a', true, 3);
  f.line([[0.27, 0.33], [0.36, 0.28], [0.56, 0.38]], 0.05, '#f7f3ea');
}

// ─── Mogi, Clover Patch and SysTFT ───────────────────────────────────────────
/** Mogi's logo: a brushed ring around an m, with a dot in the gap. */
export const mogi: Draw = (pen) => {
  const ink = '#2f2d28';
  const k = 0.2;
  const corner = (x: number, y: number, from: number): P2[] => Array.from({ length: 6 }, (_, i) => [x + Math.cos(from + (i / 5) * (Math.PI / 2)) * k, y + Math.sin(from + (i / 5) * (Math.PI / 2)) * k]);
  const e = 0.85 - k;
  pen.shape([...corner(-e, -e, Math.PI), ...corner(e, -e, -Math.PI / 2), ...corner(e, e, 0), ...corner(-e, e, Math.PI / 2)], '#f7f0e4', 3);
  // The ring gets thinner on its way round from the top right
  const n = 44;
  const ring = (side: 1 | -1): P2[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const a = -1.02 - t * (Math.PI * 2 - 0.9);
      const r = 0.62 + side * (0.075 * (1 - t) + 0.012);
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
  pen.shape([...ring(1), ...ring(-1).reverse()], ink, 3, false);
  pen.shape(oval(0.53, -0.36, 0.085, 0.085, 14), '#f07a24', 3, false);
  pen.mark([[-0.29, 0.29], [-0.29, -0.12], [0.29, -0.12], [0.29, 0.29]], 0.11, ink);
  pen.mark([[0, -0.12], [0, 0.29]], 0.11, ink);
};

/** A four-leaf clover, for Clover Patch. */
export const clover: Draw = (pen) => {
  pen.mark([[0, 0], [0.06, 0.26], [0.16, 0.5], [0.3, 0.71], [0.46, 0.86]], 0.085, '#5c8f3f');
  for (let i = 0; i < 4; i++) {
    const a = 0.16 + (i / 4) * Math.PI * 2;
    // Each leaf is a heart with its point in the middle
    const turn = (pts: P2[]): P2[] => pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
    pen.shape(turn(smooth([[0, -0.04], [0.3, -0.27], [0.43, -0.55], [0.27, -0.76], [0, -0.66], [-0.27, -0.76], [-0.43, -0.55], [-0.3, -0.27]], 5)), i % 2 ? '#7db35a' : '#6da54e', 3);
    pen.mark(turn([[-0.25, -0.44], [0, -0.33], [0.25, -0.44]]), 0.045, '#b9d99a');
    pen.mark(turn([[0, -0.1], [0, -0.56]]), 0.02, '#4f8038');
  }
};

/** Hexes from a Teamfight Tactics board, with a star on the middle one. */
export const hexes: Draw = (pen) => {
  const r = 0.42;
  const flat = 0.72;
  const hex = (x: number, y: number, k = r): P2[] => Array.from({ length: 6 }, (_, i) => [x + Math.sin((i / 6) * Math.PI * 2) * k, y + Math.cos((i / 6) * Math.PI * 2) * k * flat]);
  const dx = r * Math.sqrt(3) + 0.05;
  const dy = (r * 1.5 + 0.05) * flat;
  const tiles: [number, number, string][] = [
    [-dx / 2, -dy, '#7f6fb5'], [dx / 2, -dy, '#5fa3b8'],
    [-dx, 0, '#5fa3b8'], [0, 0, '#f0c04e'], [dx, 0, '#7f6fb5'],
    [-dx / 2, dy, '#7f6fb5'], [dx / 2, dy, '#5fa3b8'],
  ];
  for (const [x, y, color] of tiles) {
    pen.shape(hex(x, y + 0.13), color, 2);
    pen.shape(hex(x, y), color, 0);
  }
  const star = Array.from({ length: 10 }, (_, i): P2 => [Math.sin((i / 10) * Math.PI * 2) * (i % 2 ? 0.11 : 0.26), -Math.cos((i / 10) * Math.PI * 2) * (i % 2 ? 0.11 : 0.26) * 0.85]);
  pen.shape(star, '#fffdf6', 3);
};
