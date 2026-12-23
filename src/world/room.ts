import { SEA, SHAPE, drawAtlas } from './atlas';
import { SHELVES } from './books';
import { RISE, oval, project, smooth, type P2, type P3 } from './paint';
import type { Draw, Pen, Plane } from './pen';

// Zhi Hang's bedroom, from their sketch.

/** How far the floor runs along x (the map wall) and y (the bookshelf wall), and the wall height. */
export const ROOM = { w: 11.6, d: 9, h: 4.2 };

const WALL = '#cfe2c8';
export const TRIM = '#b98452';
export const WOOD = '#c98f58';
export const DARK_WOOD = '#8f5a3a';
export const CREAM = '#fffaf0';

/** A five-petalled plum blossom on a flat side. */
export function blossom(p: Plane, u: number, v: number, r: number, color: string, heart = '#f2c65a') {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + u;
    p.circle(u + Math.cos(a) * r * 0.62, v + Math.sin(a) * r * 0.62, r * 0.46, color, false, 3);
  }
  p.circle(u, v, r * 0.3, heart, false, 3);
}

// ─── The room ───────────────────────────────────────────────────────────────
export const walls: Draw = (pen) => {
  const { w, d, h } = ROOM;
  const left = pen.side(0, d);
  left.rect(0, 0, d, h, WALL, true);
  left.rect(0, 0, d, 0.2, TRIM, true);
  const right = pen.front(0, 0);
  right.rect(0, 0, w, h, WALL, true);
  right.rect(0, 0, w, 0.2, TRIM, true);
  const t = 0.18;
  pen.face([[-t, -t, h], [w, -t, h], [w, 0, h], [0, 0, h], [0, d, h], [-t, d, h]], '#f4eedd', 0);
  pen.face([[-t, d, 0], [0, d, 0], [0, d, h], [-t, d, h]], '#e9e0cb', 1);
  pen.face([[w, 0, 0], [w, -t, 0], [w, -t, h], [w, 0, h]], '#e9e0cb', 2);
};

/** Floorboards. */
export const boards: Draw = (pen) => {
  const top = pen.top(0, 0);
  for (let v = 0.6, i = 0; v < ROOM.d; v += 0.6, i++) {
    top.line([[0.06, v], [ROOM.w - 0.06, v]], 0.02, '#c08a55');
    for (let u = i % 2 ? 1.7 : 3.4; u < ROOM.w; u += 3.6) top.line([[u, v - 0.6], [u, v]], 0.02, '#c08a55');
  }
};

export const rug: Draw = (pen) => {
  const [cx, cy, a, b] = [6.1, 5.15, 2.75, 1.75];
  const round = (k: number): P2[] => {
    const [w, h, r] = [a - k, b - k, 0.75 - k * 0.6];
    const out: P2[] = [];
    for (const [sx, sy, from] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      for (let i = 0; i <= 6; i++) {
        const t = ((from + i / 6) * Math.PI) / 2;
        out.push([sx * (w - r) + Math.cos(t) * r, sy * (h - r) + Math.sin(t) * r]);
      }
    }
    return out;
  };
  const top = pen.top(cx, cy);
  top.poly(round(0), '#6fa9a0', true);
  top.poly(round(0.2), '#fbf0da', false);
  top.poly(round(0.3), '#8fc2b4', false);
  for (const [u, v, r] of [[-1.7, 0.7, 0.32], [1.75, -0.75, 0.34], [1.5, 0.85, 0.24], [-1.5, -0.8, 0.24], [0, 0.05, 0.4], [-2.15, -0.1, 0.18], [2.15, 0.2, 0.18]]) blossom(top, u, v, r, CREAM, '#e58a78');
};

// ─── The world map ──────────────────────────────────────────────────────────
const MAP = { u: 0.95, v: 1.58, w: 5.6, h: 2.42 };

export const worldMap: Draw = (pen) => {
  const f = pen.front(0, 0);
  const { u, v, w, h } = MAP;
  const at = ([x, y]: P2): P2 => [u + x * w, v + (1 - y) * h];
  f.rect(u - 0.08, v - 0.08, w + 0.16, h + 0.16, DARK_WOOD, true);
  f.rect(u, v, w, h, SEA, false, 3);
  drawAtlas({
    fill: (pts, color) => f.poly(pts.map(at), color, false, 3),
    line: (pts, thick, color, closed) => f.line(pts.map(at), 0.012 * thick, color, closed),
    pin: (p, lean) => {
      const [a, b] = at(p);
      f.circle(a + lean * 0.02, b + 0.05, 0.036, PIN, false, 3);
    },
  });
};

/** A pin stuck in at `at`, leaning over to one side. */
export const PIN = '#2f4d7a';
/** From the tip of a pin to the middle of its head. */
export const pinHead = (lean: number, k: number): P2 => [lean * 0.15 * k, -0.33 * k];
export function pin(pen: Pen, [x, y]: P2, lean: number, k: number) {
  const [hx, hy] = pinHead(lean, k);
  pen.mark([[x, y], [x + hx, y + hy]], 0.034 * k, '#3a3034');
  pen.shape(oval(x + hx, y + hy, 0.125 * k, 0.125 * k, 18), PIN, 3, k > 0.7);
  pen.shape(oval(x + hx - 0.04 * k, y + hy - 0.045 * k, 0.035 * k, 0.035 * k, 10), '#fffdf6', 3, false);
}

/** The same map taken off the wall, 13 units wide. */
export const BIG_MAP = { w: 13, h: 13 / SHAPE };
export const bigMap: Draw = (pen) => {
  const { w, h } = BIG_MAP;
  const at = ([x, y]: P2): P2 => [x * w, y * h];
  const sheet = (k: number): P2[] => [[-k, -k], [w + k, -k], [w + k, h + k], [-k, h + k]];
  pen.shape(sheet(0.16), DARK_WOOD, 3);
  pen.shape(sheet(0), SEA, 3);
  drawAtlas({
    fill: (pts, color) => pen.shape(pts.map(at), color, 3, false),
    line: (pts, thick, color, closed) => pen.mark(pts.map(at), 0.02 * thick, color, closed),
    pin: (p, lean) => pin(pen, at(p), lean, 0.38),
  });
};

// ─── The bed ────────────────────────────────────────────────────────────────
const SAS_BLUE = '#0a5fb4';
export const BED = { x: 0.08, y: 0.12, w: 4.5, d: 2.8 };

export const bed: Draw = (pen) => {
  const { x, y, w, d } = BED;
  // Headboard: slats between two rails
  pen.box(x, y - 0.04, 0, 0.16, d + 0.08, 1.5, WOOD);
  const s = pen.side(x + 0.16, y + d);
  for (let u = 0.16; u < d - 0.1; u += 0.29) s.rect(u, 0.72, 0.14, 0.62, DARK_WOOD, false);
  pen.box(x + 0.16, y, 0.1, w - 0.16, d, 0.34, WOOD);
  pen.box(x + 0.18, y + 0.05, 0.44, w - 0.24, d - 0.1, 0.32, CREAM);
  const pillow = (py: number) => {
    const blob = (z: number, k = 0): P3[] => [[0.34, py, z], [0.72, py + 0.05, z], [1.12, py, z], [1.08, py + 0.55, z], [1.12, py + 1.1, z], [0.72, py + 1.05, z], [0.34, py + 1.1, z], [0.38, py + 0.55, z]].map(([a, b, c]) => [a + k, b, c] as P3);
    pen.shape(smooth([...blob(0.8, 0.06)].map((p) => project(...p)), 5), '#dfe6ee', 2);
    pen.shape(smooth(blob(0.96).map((p) => project(...p)), 5), '#fffdf6', 0);
    pen.line([[0.5, py + 0.24, 0.98], [0.62, py + 0.42, 0.98]], 0.02, '#c9cfd6');
  };
  pillow(y + 0.22);
  pillow(y + 1.5);
  // The sheet, folded back over the top of the quilt. The quilt goes on after it and covers its far
  // side, so only the thickness of the fold shows above it.
  const [fold, foot] = [x + 1.42, x + w + 0.04];
  const quilt = fold + 0.46;
  const [y0, y1] = [y - 0.03, y + d + 0.04];
  pen.box(fold, y0, 0.3, quilt - fold, y1 - y0, 0.57, '#f7efe0');
  pen.box(quilt, y0, 0.3, foot - quilt, y1 - y0, 0.5, '#6fa3c8');
  const top = pen.top(quilt, y0, 0.8);
  for (const [u, v, r] of [[0.55, 0.55, 0.19], [0.6, 2.2, 0.19], [2.05, 0.55, 0.2], [2, 2.25, 0.2], [1.3, 1.4, 0.21]]) blossom(top, u, v, r, CREAM);
  const near = pen.front(quilt, y1, 0.3);
  for (const u of [0.55, 1.35, 2.15]) blossom(near, u, 0.25, 0.13, CREAM);
  const end = pen.side(foot, y1, 0.3);
  for (const u of [0.55, 1.45, 2.35]) blossom(end, u, 0.25, 0.13, CREAM);
  // Dropped diagonally across the quilt. With no turn, its collar would point straight at the pillows.
  const [k, turn] = [0.68, 0.62];
  const [c, n] = [Math.cos(turn) * k, Math.sin(turn) * k];
  shirt(pen, (a, b, up) => [quilt + 1.32 + a * n - b * c, y + d / 2 - a * c - b * n, 0.8 + up * k]);
};

/**
 * The T-shirt from Zhi Hang's internship at SAS. `place` says where a point on it goes: how far it is from the middle
 * to the right, towards the collar, and off whatever the shirt lies on.
 */
function shirt(pen: Pen, place: (a: number, b: number, up: number) => P3) {
  const at = ([a, b]: P2, up = 0.04) => place(a, b, up);
  const half: P2[] = [[0.24, 0.8], [0.52, 0.72], [1.04, 0.3], [0.78, 0.02], [0.55, 0.2], [0.57, -0.84]];
  const mirrored = half.map(([a, b]): P2 => [-a, b]).reverse();
  const neck: P2[] = [[-0.13, 0.66], [0, 0.61], [0.13, 0.66]];
  const cut = [...half, ...mirrored, ...neck];
  pen.face(cut.map((p) => at([p[0], p[1] - 0.05], 0)), '#4d7fa6', 0, false);
  pen.face(cut.map((p) => at(p)), '#fffdf6', 0);
  // The collar, the sleeve hems and a few creases
  const collar: P2[] = [[-0.29, 0.77], [-0.16, 0.59], [0, 0.53], [0.16, 0.59], [0.29, 0.77]];
  pen.line(collar.map((p) => at(p)), 0.03, SAS_BLUE);
  for (const s of [-1, 1]) {
    pen.line([at([s * 0.97, 0.36]), at([s * 0.71, 0.08])], 0.03, SAS_BLUE);
    pen.line([at([s * 0.5, 0.12]), at([s * 0.44, -0.12])], 0.02, '#c9cfd6');
  }
  pen.line([at([-0.3, -0.62]), at([-0.12, -0.55])], 0.02, '#c9cfd6');
  pen.line([at([0.22, -0.66]), at([0.36, -0.52])], 0.02, '#c9cfd6');
  pen.text(at([0, -0.18]), at([1, -0.18]), at([0, 0.82]), 'SAS', 0.68, SAS_BLUE, '700 1px "Barlow Condensed"', 'center');
}

/** The same shirt held up to look at. */
export const sasShirt: Draw = (pen) => shirt(pen, (a, b, up) => [a / 2, -a / 2, (b + up) / RISE]);

// ─── The bookshelf ──────────────────────────────────────────────────────────
export const SHELF = { x: 0.06, y: 3.55, w: 0.8, d: 3.9, h: 3.5 };
const COUNT = SHELVES.length;
const BASE = 0.33;
const ROW = (SHELF.h - 0.1 - BASE) / COUNT;
const OPEN = ROW - 0.08;
/** The height of a shelf's top side, counting from the top one. */
export const onShelf = (row: number) => BASE + (COUNT - 1 - row) * ROW;
/** The opening in front of a shelf. Draw things `through` it and they can't poke out of the bookcase. */
export const opening = (row: number): P3[] => {
  const { x, y, w, d } = SHELF;
  const [y0, y1, z] = [y + 0.09, y + d - 0.09, onShelf(row)];
  return [[x + w, y1, z], [x + w, y0, z], [x + w, y0, z + OPEN], [x + w, y1, z + OPEN]];
};

export const bookshelf: Draw = (pen) => {
  const { x, y, w, d, h } = SHELF;
  const X = x + w;
  const Y = y + d;
  const y0 = y + 0.09;
  const y1 = Y - 0.09;
  pen.box(x, y, 0, w, d, h, WOOD);
  const deep = w - 0.14;
  SHELVES.forEach(({ from, books }, r) => {
    const z = onShelf(r);
    // Looking in from above: the back, the far end, and the shelf's own top
    pen.face(opening(r), '#a56e45', 2);
    pen.face([[X, y0, z], [X - deep, y0, z], [X - deep, y0, z + OPEN - deep / 1.2], [X, y0, z + OPEN]], '#b98052', 1, false);
    pen.face([[X, y1, z], [X, y0, z], [X - deep, y0, z], [X - deep, y1 - deep, z]], '#dca873', 0, false);
    let at = from;
    const row = books.map(({ thick, tall, color }) => ({ at: (at += thick) - thick, thick, tall: tall * OPEN, color }));
    pen.through(opening(r), () => {
      for (const { at, thick, tall, color } of row.reverse()) {
        const by = y1 - at - thick;
        pen.box(X - 0.5, by, z, 0.4, thick, tall, color, { top: '#fbf4e2' });
        const spine = pen.side(X - 0.1, by + thick, z);
        for (const v of [0.14, 0.8]) spine.line([[thick * 0.16, tall * v], [thick * 0.84, tall * v]], 0.016, '#fdf3d6');
      }
    });
  });
  // The near end and the shelf edges
  pen.box(x, Y - 0.09, 0, w, 0.09, h, WOOD);
  pen.box(X - 0.05, y, 0, 0.06, d, BASE - 0.08, WOOD);
  for (let r = COUNT - 1; r >= 0; r--) pen.box(X - 0.05, y, onShelf(r) - 0.08, 0.06, d, 0.08, WOOD);
  pen.box(X - 0.05, y, h - 0.1, 0.06, d, 0.1, WOOD);
  pen.box(X - 0.05, y, 0, 0.06, 0.09, h, WOOD);
};

/** The cover of the book Zhi Hang is reading, 0.52 wide and 0.62 tall. */
export const readingCover = (cover: Plane) => {
  cover.circle(0.17, 0.45, 0.075, '#e2705a', false, 3);
  cover.circle(0.35, 0.53, 0.05, '#f0b95a', false, 3);
  cover.circle(0.4, 0.38, 0.032, '#fbe3b0', false, 3);
  cover.poly([[0.05, 0.05], [0.26, 0.3], [0.47, 0.05]], '#c9b48e', false, 3);
  cover.poly([[0.26, 0.3], [0.47, 0.05], [0.32, 0.05]], '#8f7c62', false, 3);
};
/** That book, cover out. */
export const reading = (x: number, y: number, z: number): Draw => (pen) => {
  const [w, h] = [0.52, 0.62];
  pen.box(x, y, z, 0.1, w, h, '#2f3a5c', { top: '#fbf4e2' });
  readingCover(pen.side(x + 0.1, y + w, z));
};

// ─── The desk ───────────────────────────────────────────────────────────────
export const DESK = { x: 5.45, y: 0.3, w: 3.25, d: 1.45, z: 1.02 };

/** The keyboard's colours. */
export const KEYS = { case: '#48657e', cap: '#fffdf6', side: '#a9cbd6', esc: '#dd6a4f', enter: '#f2cd74', arrow: '#8fc2a4' };

export const desk: Draw = (pen) => {
  const { x, y, w, d, z } = DESK;
  pen.box(x + 0.08, y + 0.08, 0, 0.14, d - 0.16, z - 0.12, WOOD);
  pen.box(x + w - 0.98, y + 0.08, 0, 0.9, d - 0.16, z - 0.12, WOOD);
  const f = pen.front(x + w - 0.98, y + d - 0.08);
  for (const v of [0.08, 0.35, 0.62]) {
    f.rect(0.08, v, 0.74, 0.22, '#e2b07a', true);
    f.circle(0.45, v + 0.11, 0.035, DARK_WOOD, false, 3);
  }
  pen.box(x, y, z - 0.12, w, d, 0.12, '#dfa468');
  // A mechanical keyboard: a deep case and tall keycaps
  const kx = x + 0.84;
  const ky = y + 0.82;
  pen.box(kx, ky, z, 1.36, 0.52, 0.09, KEYS.case);
  for (let r = 0; r < 4; r++) {
    // The bottom row is mostly space bar
    const row = r === 3 ? [1, 1, 5, 1, 1, 1] : Array.from({ length: 10 }, () => 1);
    let c = 0;
    row.forEach((wide, i) => {
      const cap = r === 0 && i === 0 ? KEYS.esc : r === 2 && i === 9 ? KEYS.enter : wide === 1 && (r === 3 || i === 0 || i === 9) ? KEYS.side : KEYS.cap;
      pen.box(kx + 0.05 + c * 0.127, ky + 0.045 + r * 0.112, z + 0.09, wide * 0.127 - 0.028, 0.084, 0.06, cap, { bare: true });
      c += wide;
    });
  }
  // Mouse, on its cable
  const mx = x + 2.5;
  const my = y + 1.06;
  const cable: P3[] = [[mx, my - 0.1, z], [mx + 0.04, my - 0.34, z], [mx + 0.2, my - 0.5, z], [mx + 0.16, my - 0.74, z], [mx - 0.12, y + 0.06, z]];
  pen.line(cable, 0.024, '#565560');
  const [px, py] = project(mx, my, z + 0.03);
  pen.shape(oval(px, py, 0.13, 0.09, 16), '#f4ead2', 3);
  pen.mark([[px + 0.02, py - 0.08], [px - 0.03, py - 0.01]], 0.014, '#565560');
};

/** A wooden chair with a cushion, tucked in at the desk. */
export const CHAIR = { x: 6.45, y: 2.02, w: 0.82, d: 0.78 };
export const chair: Draw = (pen) => {
  const { x, y, w, d } = CHAIR;
  const leg = 0.09;
  for (const [lx, ly] of [[x, y], [x + w - leg, y], [x, y + d - leg], [x + w - leg, y + d - leg]]) pen.box(lx, ly, 0, leg, leg, 0.5, DARK_WOOD);
  pen.box(x - 0.02, y - 0.02, 0.5, w + 0.04, d + 0.04, 0.08, WOOD);
  pen.box(x + 0.05, y + 0.02, 0.58, w - 0.1, d - 0.16, 0.09, '#f0b95a');
  for (const lx of [x, x + w - leg]) pen.box(lx, y + d - leg, 0.58, leg, leg, 0.82, DARK_WOOD);
  for (const z of [0.78, 1.02]) pen.box(x + leg, y + d - 0.075, z, w - leg * 2, 0.06, 0.1, WOOD);
  pen.box(x - 0.02, y + d - 0.1, 1.26, w + 0.04, 0.11, 0.22, WOOD);
};

/** The monitor, with Zhi Hang's desktop on it. The cursor moves between frames. */
export const monitor: Draw = (pen) => {
  const { x, y, z } = DESK;
  const mx = x + 0.68;
  const my = y + 0.4;
  pen.box(mx + 0.5, my - 0.16, z, 0.8, 0.42, 0.05, '#7d7c86');
  pen.box(mx + 0.8, my, z + 0.05, 0.2, 0.08, 0.3, '#7d7c86');
  pen.box(mx, my, z + 0.3, 1.8, 0.1, 1.06, '#565560');
  const s = pen.front(mx, my + 0.1, z + 0.3);
  s.rect(0.07, 0.08, 1.66, 0.91, '#cfe3dc', false, 3);
  s.poly([[0.07, 0.3], [0.3, 0.62], [0.52, 0.34], [0.9, 0.42], [1.35, 0.7], [1.73, 0.36], [1.73, 0.08], [0.07, 0.08]], '#9cc3b8', false, 3);
  s.poly([[0.07, 0.2], [0.6, 0.27], [1.2, 0.2], [1.73, 0.26], [1.73, 0.08], [0.07, 0.08]], '#7fb07c', false, 3);
  s.rect(0.07, 0.91, 1.66, 0.08, CREAM, false, 3);
  ['#dd6a4f', '#f0b95a', '#6fa3c8', '#8d6aa0'].forEach((color, i) => {
    s.rect(0.13, 0.76 - i * 0.15, 0.1, 0.1, color, false, 3);
    s.rect(1.57, 0.76 - i * 0.15, 0.1, 0.1, color, false, 3);
  });
  s.rect(0.4, 0.2, 0.98, 0.62, CREAM, false, 3);
  s.rect(0.4, 0.74, 0.98, 0.08, '#5f9484', false, 3);
  s.circle(0.58, 0.58, 0.075, '#f3c9a2', false, 3);
  for (const [v, to] of [[0.62, 1.2], [0.54, 1.05], [0.42, 1.28], [0.35, 1.22], [0.28, 0.9]]) s.line([[v > 0.5 ? 0.74 : 0.5, v], [to, v]], 0.026, '#7d8c96');
  const [cu, cv] = pen.frame ? [0.98, 0.36] : [1.36, 0.56];
  s.poly([[cu, cv], [cu + 0.03, cv - 0.13], [cu + 0.06, cv - 0.08], [cu + 0.12, cv - 0.09]], '#3a3034', false, 3);
};

/** What floats up when an animal gets petted. */
export const heart: Draw = (pen) => {
  pen.shape(smooth([[0, 0.17], [-0.2, -0.02], [-0.17, -0.17], [-0.05, -0.16], [0, -0.08], [0.05, -0.16], [0.17, -0.17], [0.2, -0.02]], 5), '#e2705a', 3);
};
