import { box2, css, grain, lum, mix, rgb, shade, trace, vnoise, type P2, type RGB, type Rnd } from './paint';

// Chinese painting: brush lines and mineral colours, fading into the paper. Objects only say "a face
// of this colour, on this side" and "a line here"; this decides what that looks like.

/** Which way a face points: up, front-left, front-right, or no shading at all. */
export type Tone = 0 | 1 | 2 | 3;

export interface Env {
  ctx: CanvasRenderingContext2D;
  /** Pixels per floor unit. */
  u: number;
  rnd: Rnd;
  /** Painted in the visitor's browser, rather than ahead of time by `npm run paint`. */
  live?: boolean;
}

// Rice paper is also the page colour, so washes can fade away into it.
const XUAN: RGB = [247, 240, 224];
const PIGMENTS: RGB[] = [
  '#8fc2a4', // malachite, light
  '#5f9f86', // malachite
  '#d3e6c3', // celadon
  '#b3cb82', // grass green
  '#84a866', // leaf green
  '#5f8656', // pine
  '#6fa3bd', // azurite
  '#a9cbd6', // azurite, light
  '#48657e', // indigo
  '#3c4a6b', // night
  '#dd6a4f', // cinnabar
  '#f2b3a6', // rouge, light
  '#fde0c4', // powder
  '#cf6f7c', // rouge
  '#f2cd74', // gamboge
  '#e8b27a', // ochre, light
  '#b98562', // ochre
  '#7f6455', // burnt ochre
  '#b7a3c6', // wisteria
  '#8d7ba6', // wisteria, deep
  '#fffdf6', // shell white
  '#e4dcca', // tea
  '#a7a59f', // pale ink
  '#7d7c86', // thin ink
  '#45424c', // ink
].map(rgb);
// Zhi Hang's olive shirt is mixed specially: on the dish, it would pull other colours toward it
const mixed = new Map<string, RGB>([['#989273', rgb('#989273')]]);
/** The nearest colour on a painter's dish, with a little of the original left in. */
function pigment(color: string): RGB {
  let c = mixed.get(color);
  if (!c) {
    const o = rgb(color);
    let best = Infinity;
    let pick = PIGMENTS[0];
    for (const p of PIGMENTS) {
      // Hue counts for more than lightness
      const dl = (lum(p) - lum(o)) * 255;
      const d = dl * dl * 0.45 + p.reduce((sum, v, i) => sum + (v - o[i] - dl) ** 2, 0);
      if (d < best) {
        best = d;
        pick = p;
      }
    }
    c = mix(o, pick, 0.78);
    mixed.set(color, c);
  }
  return c;
}

/** Rounds off the corners of a simple shape, the way a brush turns. */
function turn(pts: P2[], r: number, closed: boolean): P2[] {
  if (pts.length > 9 || pts.length < 3) return pts;
  const out: P2[] = [];
  pts.forEach((p, i) => {
    if (!closed && (i === 0 || i === pts.length - 1)) return void out.push(p);
    const a = pts[(i + pts.length - 1) % pts.length];
    const b = pts[(i + 1) % pts.length];
    const near = (q: P2): P2 => {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const t = Math.min(r, len * 0.3) / len;
      return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    };
    const s = near(a);
    const e = near(b);
    for (const t of [0, 0.33, 0.67, 1]) {
      const k = 1 - t;
      out.push([k * k * s[0] + 2 * k * t * p[0] + t * t * e[0], k * k * s[1] + 2 * k * t * p[1] + t * t * e[1]]);
    }
  });
  return out;
}

/** Dabs to a shape when painting live. As one shape, a coast takes Safari 15 seconds, and then it drops whatever is drawn next. */
const FEW = 60;

/** One loaded stroke: swells and thins, and never breaks. */
function softBrush(e: Env, pts: P2[], width: number, color: string, closed: boolean) {
  const { ctx, u, rnd, live } = e;
  const line = closed ? [...pts, pts[0]] : pts;
  const seed = rnd() * 200;
  let total = 0;
  for (let i = 0; i + 1 < line.length; i++) total += Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]);
  let at = 0;
  let dabs = 0;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, ay] = line[i];
    const [bx, by] = line[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const step = Math.max(0.6, width * 0.22);
    for (let t = 0; t < len; t += step) {
      const press = vnoise((at + t) / (0.3 * u) + seed, seed);
      const ends = closed ? 1 : Math.min(1, 0.4 + Math.min(at + t, total - at - t) / (0.12 * u));
      const r = width * (0.3 + 0.42 * press) * ends;
      const x = ax + ((bx - ax) * t) / len;
      const y = ay + ((by - ay) * t) / len;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, 7);
      if (live && ++dabs % FEW === 0) {
        ctx.fill();
        ctx.beginPath();
      }
    }
    at += len;
  }
  ctx.fill();
}

export function fill({ ctx, u, rnd }: Env, pts: P2[], color: string, tone: Tone) {
  const b = box2(pts);
  const large = Math.max(b.w, b.h) > 0.6 * u;
  let c = mix(pigment(color), [84, 92, 120], [0, 0.04, 0.16, 0][tone]);
  if (large && lum(c) < 0.5) c = mix(c, XUAN, 0.2); // big dark shapes take more water
  trace(ctx, pts);
  ctx.fillStyle = css(XUAN);
  ctx.fill();
  // Loaded at the top, then drawn out with water
  const k = [0.62, 0.86, 0.95, 0.95][tone];
  const wash = ctx.createLinearGradient(b.cx - b.w * 0.12, b.y0, b.cx + b.w * 0.12, b.y1);
  wash.addColorStop(0, css(c, k));
  wash.addColorStop(0.45, css(c, k * 0.84));
  wash.addColorStop(1, css(c, k * (large ? 0.4 : 0.7)));
  ctx.fillStyle = wash;
  ctx.fill();
  if (!large) return;
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 3; i++) {
    const x = b.x0 + rnd() * b.w;
    const y = b.y0 + rnd() * b.h;
    const r = (0.25 + rnd() * 0.3) * Math.max(b.w, b.h);
    const drop = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tint = i ? c : XUAN;
    drop.addColorStop(0, css(tint, 0.3));
    drop.addColorStop(1, css(tint, 0));
    ctx.fillStyle = drop;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Colour gathers along the line
  trace(ctx, pts);
  for (const [w, a] of [[0.24, 0.1], [0.11, 0.14]]) {
    ctx.lineWidth = w * u;
    ctx.strokeStyle = css(shade(c, 0.8), a);
    ctx.stroke();
  }
  ctx.restore();
}

/** 'edge' outlines a solid; 'line' is a drawn detail. */
export function stroke(e: Env, pts: P2[], width: number, color: string, kind: 'edge' | 'line', closed: boolean) {
  const c = pigment(color);
  const { u } = e;
  if (kind === 'edge') softBrush(e, turn(pts, 0.075 * u, closed), 0.042 * u, css(mix(shade(c, 0.42), [58, 50, 58], 0.55), 0.88), closed);
  else softBrush(e, turn(pts, 0.05 * u, closed), Math.max(0.026, width * 1.25) * u, css(lum(c) > 0.86 ? [255, 253, 246] : shade(c, 0.86), 0.92), closed);
}

/** The colour text is set in. */
export const ink = (color: string) => css(pigment(color));

/** Lets the finished picture soak into the paper. */
export function finish({ ctx, u }: Env, w: number, h: number) {
  const src = ctx.getImageData(0, 0, w, h).data;
  const image = ctx.createImageData(w, h);
  const o = image.data;
  const f = 1 / (0.34 * u);
  const g = 1 / (0.5 * u);
  const amp = 0.05 * u;
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i += 4) {
      // A hand never draws quite straight
      const sx = Math.round(x + (vnoise(x * f, y * f) - 0.5) * amp);
      const sy = Math.round(y + (vnoise(x * f + 40, y * f + 9) - 0.5) * amp);
      if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
      const j = (sy * w + sx) << 2;
      if (!src[j + 3]) continue;
      const pool = vnoise(x * g, y * g) * 0.65 + vnoise(x * g * 3.7, y * g * 3.7) * 0.35;
      const k = 0.8 + pool * 0.42 + (grain(x >> 1, y >> 1) - 0.5) * 0.07;
      for (let n = 0; n < 3; n++) o[i + n] = XUAN[n] - (XUAN[n] - src[j + n]) * k;
      o[i + 3] = src[j + 3];
    }
  }
  ctx.putImageData(image, 0, 0);
}
