import { BEDROOM } from './bedroom';
import type { P2 } from './paint';
import type { Rect } from './place';

/** The scene on the site. */
export const PLACE = BEDROOM;

// ─── Walking ────────────────────────────────────────────────────────────────
const CELL = 0.25;
const COLS = Math.ceil(PLACE.size[0] / CELL);
const ROWS = Math.ceil(PLACE.size[1] / CELL);
const BODY = 0.16;

const inside = (x: number, y: number, [x0, y0, x1, y1]: Rect, pad = 0) => x > x0 - pad && x < x1 + pad && y > y0 - pad && y < y1 + pad;

export const tileAt = (x: number, y: number) => PLACE.tiles.find((t) => inside(x, y, t.at, 0.001));

const solid = PLACE.tiles.flatMap((t) => [...t.sprites.filter((s) => !s.back && !s.pet).map((s) => s.at)]);
const grids = new Map<number, boolean[]>();
/** The cells somebody of this size fits in. */
function grid(body: number) {
  let open = grids.get(body);
  if (!open) {
    open = Array.from({ length: COLS * ROWS }, (_, i) => {
      const [x, y] = centre(i);
      const floor = [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => tileAt(x + a * body, y + b * body));
      return floor && !solid.some((r) => inside(x, y, r, body));
    });
    grids.set(body, open);
  }
  return open;
}

const cellOf = ([x, y]: P2) => Math.max(0, Math.min(ROWS - 1, Math.floor(y / CELL))) * COLS + Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL)));
const centre = (i: number): P2 => [((i % COLS) + 0.5) * CELL, (Math.floor(i / COLS) + 0.5) * CELL];

function nearestOpen(p: P2, open: boolean[]): number {
  let best = cellOf(p);
  if (open[best]) return best;
  let d = Infinity;
  open.forEach((ok, i) => {
    if (!ok) return;
    const [x, y] = centre(i);
    const e = Math.hypot(x - p[0], y - p[1]);
    if (e < d) {
      d = e;
      best = i;
    }
  });
  return best;
}

/** A walk from one place to another around the furniture, and around whoever else is on the floor. */
export function route(from: P2, to: P2, body = BODY, others: Rect[] = []): P2[] {
  const open = grid(body).map((ok, i) => ok && !others.some((r) => inside(...centre(i), r, body)));
  const a = nearestOpen(from, open);
  const b = nearestOpen(to, open);
  const cost = new Float32Array(open.length).fill(Infinity);
  const prev = new Int32Array(open.length).fill(-1);
  const [bx, by] = centre(b);
  const guess = (i: number) => {
    const [x, y] = centre(i);
    return Math.hypot(x - bx, y - by) / CELL;
  };
  cost[a] = 0;
  const queue = new Set([a]);
  while (queue.size) {
    let i = -1;
    let least = Infinity;
    for (const k of queue) {
      const f = cost[k] + guess(k);
      if (f < least) {
        least = f;
        i = k;
      }
    }
    if (i === b) break;
    queue.delete(i);
    const cx = i % COLS;
    const cy = Math.floor(i / COLS);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx;
        const ny = cy + dy;
        if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const n = ny * COLS + nx;
        if (!open[n] || (dx && dy && (!open[cy * COLS + nx] || !open[ny * COLS + cx]))) continue;
        const c = cost[i] + (dx && dy ? Math.SQRT2 : 1);
        if (c < cost[n]) {
          cost[n] = c;
          prev[n] = i;
          queue.add(n);
        }
      }
    }
  }
  if (cost[b] === Infinity) return [];
  const cells = [b];
  while (prev[cells[0]] >= 0) cells.unshift(prev[cells[0]]);
  // Cut corners wherever the straight line is clear.
  const clear = (p: P2, q: P2) => {
    const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (CELL / 3));
    for (let k = 0; k <= n; k++) if (!open[cellOf([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n])]) return false;
    return true;
  };
  const points = cells.map(centre);
  const path: P2[] = [];
  let at = 0;
  while (at < points.length - 1) {
    let next = points.length - 1;
    while (next > at + 1 && !clear(points[at], points[next])) next--;
    path.push(points[next]);
    at = next;
  }
  return path;
}
