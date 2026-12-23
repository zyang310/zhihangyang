import { fill, finish, ink, stroke, type Env, type Tone } from './brush';
import { capsule, oval, seeded, smooth, trace, type P2, type P3, type Rnd } from './paint';

/** Canvas pixels per floor unit: enough to stay sharp a little zoomed in. */
const RES = window.devicePixelRatio >= 1.5 ? 100 : 80;
/** How tall one unit up looks next to one unit along the floor. */
const RISE = 1.2;

/** Floor position (and height) to picture position, both in units. x runs down-right, y down-left. */
export const project = (x: number, y: number, z = 0): P2 => [x - y, (x + y) / 2 - z * RISE];

export interface Faces {
  top?: string;
  left?: string;
  right?: string;
  /** Leave the outline off. */
  bare?: boolean;
}

/** A flat side to draw on: u runs left to right on screen, v runs up (or, on a top, away along y). */
export class Plane {
  constructor(private pen: Pen, private at: (u: number, v: number) => P3, private tone: Tone) {}

  poly(pts: P2[], color: string, edge = false, tone = this.tone) {
    this.pen.face(pts.map(([u, v]) => this.at(u, v)), color, tone, edge);
  }
  rect(u: number, v: number, w: number, h: number, color: string, edge = false, tone = this.tone) {
    this.poly([[u, v], [u + w, v], [u + w, v + h], [u, v + h]], color, edge, tone);
  }
  circle(u: number, v: number, r: number, color: string, edge = false, tone = this.tone) {
    this.poly(oval(u, v, r, r), color, edge, tone);
  }
  line(pts: P2[], w: number, color: string, closed = false) {
    this.pen.line(pts.map(([u, v]) => this.at(u, v)), w, color, closed);
  }
  /** Text with its baseline starting (or centred) on u, v. `size` is in units. */
  text(u: number, v: number, text: string, size: number, color: string, font = '700 1px "Barlow Condensed"', align: CanvasTextAlign = 'center') {
    // "Up" for text on a top is back along y.
    this.pen.text(this.at(u, v), this.at(u + 1, v), this.at(u, this.tone === 0 ? v - 1 : v + 1), text, size, color, font, align);
  }
  /** Text running down, like on the spine of a book. It starts at the top, centred on u. */
  down(u: number, v: number, text: string, size: number, color: string) {
    this.pen.text(this.at(u - size * 0.35, v), this.at(u - size * 0.35, v - 1), this.at(u - size * 0.35 + 1, v), text, size, color, '600 1px "Barlow Condensed"', 'left');
  }
}

/**
 * Draws solids and flat shapes in floor units. Without a canvas it only
 * measures, so a sprite can be drawn once to find its size and again to paint it.
 */
export class Pen {
  x0 = Infinity;
  y0 = Infinity;
  x1 = -Infinity;
  y1 = -Infinity;
  /** For an object's own randomness: the same when measuring and painting. */
  rnd: Rnd;

  /** Pixels per unit at full size, and how the current miniature is scaled and moved. */
  private full: number;
  private k = 1;
  private tx = 0;
  private ty = 0;

  constructor(seed: number, readonly frame: number, private env?: Env, private ox = 0, private oy = 0) {
    this.rnd = seeded(seed);
    this.full = env?.u ?? 1;
  }

  private grow(pts: P2[], by = 0) {
    by *= this.k;
    for (const [px, py] of pts) {
      const x = px * this.k + this.tx;
      const y = py * this.k + this.ty;
      this.x0 = Math.min(this.x0, x - by);
      this.y0 = Math.min(this.y0, y - by);
      this.x1 = Math.max(this.x1, x + by);
      this.y1 = Math.max(this.y1, y + by);
    }
  }
  private px = ([x, y]: P2): P2 => [(x * this.k + this.tx + this.ox) * this.full, (y * this.k + this.ty + this.oy) * this.full];

  /** Draws something at another size, moving the floor position `from` to `to`. Its lines shrink with it. */
  mini(from: P3, to: P3, k: number, draw: Draw) {
    const was = { k: this.k, tx: this.tx, ty: this.ty, env: this.env };
    const [fx, fy] = project(...from);
    const [gx, gy] = project(...to);
    this.k = was.k * k;
    this.tx = was.tx + was.k * (gx - fx * k);
    this.ty = was.ty + was.k * (gy - fy * k);
    this.env = was.env && { ...was.env, u: this.full * this.k };
    draw(this);
    Object.assign(this, was);
  }

  /** Draws something seen through an opening: whatever falls outside its corners stays hidden. */
  through(corners: P3[], draw: Draw) {
    if (!this.env) return draw(this);
    const { ctx } = this.env;
    ctx.save();
    trace(ctx, corners.map((p) => this.px(project(...p))));
    ctx.clip();
    draw(this);
    ctx.restore();
  }

  // ── In picture units, for things that aren't boxes: people, leaves ──
  shape(pts: P2[], color: string, tone: Tone = 3, edge = true) {
    if (!this.env) return this.grow(pts);
    const at = pts.map(this.px);
    fill(this.env, at, color, tone);
    if (edge) stroke(this.env, at, 0.03, color, 'edge', true);
  }
  mark(pts: P2[], w: number, color: string, closed = false) {
    if (!this.env) return this.grow(pts, w);
    stroke(this.env, pts.map(this.px), w, color, 'line', closed);
  }
  outline(pts: P2[], color: string, closed = true) {
    if (!this.env) return this.grow(pts);
    stroke(this.env, pts.map(this.px), 0.03, color, 'edge', closed);
  }

  // ── In floor units ──
  face(pts: P3[], color: string, tone: Tone, edge = true) {
    this.shape(pts.map((p) => project(...p)), color, tone, edge);
  }
  line(pts: P3[], w: number, color: string, closed = false) {
    this.mark(pts.map((p) => project(...p)), w, color, closed);
  }

  box(x: number, y: number, z: number, w: number, d: number, h: number, color: string, { top = color, left = color, right = color, bare = false }: Faces = {}) {
    const X = x + w;
    const Y = y + d;
    const Z = z + h;
    this.face([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], left, 1, false);
    this.face([[X, Y, z], [X, y, z], [X, y, Z], [X, Y, Z]], right, 2, false);
    this.face([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], top, 0, false);
    if (!bare) {
      this.outline([[x, Y, z], [X, Y, z], [X, y, z], [X, y, Z], [x, y, Z], [x, Y, Z]].map((p) => project(...(p as P3))), color);
      this.outline([project(x, Y, Z), project(X, Y, Z), project(X, y, Z)], color, false);
      this.outline([project(X, Y, Z), project(X, Y, z)], color, false);
    }
  }

  private rim(x: number, y: number, z: number, r: number, from = 0, to = Math.PI * 2, n = 22): P2[] {
    const [cx, cy] = project(x, y, z);
    return Array.from({ length: n + 1 }, (_, i) => {
      const a = from + ((to - from) * i) / n;
      return [cx + Math.cos(a) * r * Math.SQRT2, cy + (Math.sin(a) * r * Math.SQRT2) / 2] as P2;
    });
  }
  disc(x: number, y: number, z: number, r: number, color: string, tone: Tone = 0, edge = true) {
    this.shape(this.rim(x, y, z, r).slice(0, -1), color, tone, edge);
  }
  /** A cylinder, or a cone cut off at `r2`. */
  cyl(x: number, y: number, z: number, r: number, h: number, color: string, { r2 = r, top = color, edge = true }: { r2?: number; top?: string; edge?: boolean } = {}) {
    const split = Math.PI * 0.42;
    const low = this.rim(x, y, z, r, 0, Math.PI);
    const high = this.rim(x, y, z + h, r2, 0, Math.PI);
    this.shape([...low, ...high.slice().reverse()], color, 1, false);
    this.shape([...this.rim(x, y, z, r, 0, split, 8), ...this.rim(x, y, z + h, r2, 0, split, 8).reverse()], color, 2, false);
    if (edge) this.outline([...low, ...high.slice().reverse()], color);
    this.disc(x, y, z + h, r2, top, 0, edge);
  }
  ball(x: number, y: number, z: number, r: number, color: string, edge = true) {
    const [cx, cy] = project(x, y, z);
    this.shape(oval(cx, cy, r, r, 26), color, 0, false);
    const crescent: P2[] = [];
    for (let i = 0; i <= 12; i++) {
      const a = -0.75 + (i / 12) * Math.PI;
      crescent.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    for (let i = 12; i >= 0; i--) {
      const a = -0.75 + (i / 12) * Math.PI;
      crescent.push([cx - r * 0.24 + Math.cos(a) * r * 0.86, cy - r * 0.2 + Math.sin(a) * r * 0.86]);
    }
    this.shape(crescent, color, 2, false);
    if (edge) this.outline(oval(cx, cy, r, r, 26), color);
  }

  /** The side facing down-left (a wall along x). */
  front(x: number, y: number, z = 0): Plane {
    return new Plane(this, (u, v) => [x + u, y, z + v], 1);
  }
  /** The side facing down-right (a wall along y). Starts at the nearest corner. */
  side(x: number, y: number, z = 0): Plane {
    return new Plane(this, (u, v) => [x, y - u, z + v], 2);
  }
  /** A side that faces you straight on, with its lower left corner at a place in the picture. */
  facing(x: number, y: number): Plane {
    return new Plane(this, (u, v) => [(x + u) / 2, -(x + u) / 2, (v - y) / RISE], 3);
  }
  /** A top. */
  top(x: number, y: number, z = 0): Plane {
    return new Plane(this, (u, v) => [x + u, y + v, z], 0);
  }

  text(o: P3, u: P3, v: P3, text: string, size: number, color: string, font: string, align: CanvasTextAlign) {
    if (!this.env) return;
    const [ox, oy] = this.px(project(...o));
    const [ux, uy] = this.px(project(...u));
    const [vx, vy] = this.px(project(...v));
    const { ctx, u: res } = this.env;
    ctx.save();
    ctx.setTransform((ux - ox) / res, (uy - oy) / res, (ox - vx) / res, (oy - vy) / res, ox, oy);
    ctx.font = font.replace('1px', `${size * res}px`);
    ctx.textAlign = align;
    ctx.fillStyle = ink(color);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
}

export type Draw = (pen: Pen) => void;

export interface Picture {
  canvas: HTMLCanvasElement;
  /** Where it goes, in picture units. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Is there paint at this point (picture units)? */
  hit(x: number, y: number): boolean;
}

const PAD = 0.2;

export function paint(draw: Draw, seed = 1, frame = 0, detail = 1): Picture {
  const size = new Pen(seed, frame);
  draw(size);
  const u = RES * detail;
  const x = Math.floor((size.x0 - PAD) * u) / u;
  const y = Math.floor((size.y0 - PAD) * u) / u;
  const w = Math.ceil((size.x1 + PAD - x) * u);
  const h = Math.ceil((size.y1 + PAD - y) * u);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const env: Env = { ctx, u, rnd: seeded(seed * 31 + frame * 977 + 5) };
  draw(new Pen(seed, frame, env, -x, -y));
  finish(env, w, h);

  // A small copy of where the paint is, for clicks.
  const cell = Math.max(1, Math.round(u / 20));
  const mw = Math.ceil(w / cell);
  const data = ctx.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(mw * Math.ceil(h / cell));
  for (let j = 0, my = 0; j < h; j += cell, my++) for (let i = 0, mx = 0; i < w; i += cell, mx++) mask[my * mw + mx] = data[(j * w + i) * 4 + 3] > 40 ? 1 : 0;

  return {
    canvas,
    x,
    y,
    w: w / u,
    h: h / u,
    hit(px, py) {
      const i = Math.floor(((px - x) * u) / cell);
      const j = Math.floor(((py - y) * u) / cell);
      return i >= 0 && i < mw && j >= 0 && mask[j * mw + i] === 1;
    },
  };
}

export { capsule, oval, smooth };
