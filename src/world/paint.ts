// Colour, noise and geometry helpers shared by the art styles.

export type P2 = [number, number];
export type P3 = [number, number, number];
export type RGB = [number, number, number];
export type Rnd = () => number;

/** How tall one unit up looks next to one unit along the floor. */
export const RISE = 1.2;

/** Floor position (and height) to picture position, both in units. x runs down-right, y down-left. */
export const project = (x: number, y: number, z = 0): P2 => [x - y, (x + y) / 2 - z * RISE];

export function seeded(seed: number): Rnd {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const parsed = new Map<string, RGB>();
export function rgb(hex: string): RGB {
  let c = parsed.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    parsed.set(hex, c);
  }
  return c;
}

export const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
export const css = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const lum = (c: RGB) => (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255;

/** Darkens and cools a colour for the side it's on. */
export function shade(c: RGB, k: number): RGB {
  return [clamp(c[0] * k, 0, 255), clamp(c[1] * (k + (1 - k) * 0.1), 0, 255), clamp(c[2] * (k + (1 - k) * 0.28), 0, 255)];
}

// ─── Noise ──────────────────────────────────────────────────────────────────
const N = 256;
const table = (() => {
  const rnd = seeded(7);
  return Float32Array.from({ length: N * N }, rnd);
})();

export const grain = (x: number, y: number) => table[((y & 255) << 8) | (x & 255)];

/** Smooth noise, 0–1. */
export function vnoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  let fx = x - xi;
  let fy = y - yi;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = grain(xi, yi);
  const b = grain(xi + 1, yi);
  const c = grain(xi, yi + 1);
  const d = grain(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
}

// ─── Paths ──────────────────────────────────────────────────────────────────
export function trace(ctx: CanvasRenderingContext2D, pts: P2[], closed = true) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (closed) ctx.closePath();
}

export function box2(pts: P2[]) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

/** A smooth closed curve through the points. */
export function smooth(pts: P2[], n = 6): P2[] {
  const out: P2[] = [];
  const L = pts.length;
  for (let i = 0; i < L; i++) {
    const p0 = pts[(i + L - 1) % L];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % L];
    const p3 = pts[(i + 2) % L];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const at = (j: 0 | 1) =>
        0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3);
      out.push([at(0), at(1)]);
    }
  }
  return out;
}

/** A smooth line through the points, from the first to the last. */
export function smoothLine(pts: P2[], n = 5): P2[] {
  const whole = smooth([pts[0], ...pts, pts[pts.length - 1]], n);
  return whole.slice(n, n * pts.length + 1);
}

export function oval(cx: number, cy: number, rx: number, ry: number, n = 20): P2[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as P2;
  });
}

/** A thick line with round ends. */
export function capsule(ax: number, ay: number, bx: number, by: number, w: number, w2 = w): P2[] {
  const ang = Math.atan2(by - ay, bx - ax);
  const out: P2[] = [];
  for (let i = 0; i <= 6; i++) {
    const a = ang + Math.PI / 2 + (i / 6) * Math.PI;
    out.push([ax + (Math.cos(a) * w) / 2, ay + (Math.sin(a) * w) / 2]);
  }
  for (let i = 0; i <= 6; i++) {
    const a = ang - Math.PI / 2 + (i / 6) * Math.PI;
    out.push([bx + (Math.cos(a) * w2) / 2, by + (Math.sin(a) * w2) / 2]);
  }
  return out;
}
