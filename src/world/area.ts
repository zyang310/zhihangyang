import { FINER, SEA, drawAtlas } from './atlas';
import type { Box } from './closeup';
import type { P2 } from './paint';
import { paint, toBlob, type Draw } from './pen';

// A part of the world map, painted with finer coasts. painter.ts runs this on another thread.

/** Cuts a shape off at the edges of a box. */
function crop(pts: P2[], w: number, h: number): P2[] {
  const sides: [axis: 0 | 1, limit: number, keep: 1 | -1][] = [[0, -0.1, 1], [0, w + 0.1, -1], [1, -0.1, 1], [1, h + 0.1, -1]];
  return sides.reduce<P2[]>((shape, [axis, limit, keep]) => {
    const inside = (p: P2) => (p[axis] - limit) * keep >= 0;
    return shape.flatMap((p, i) => {
      const from = shape[(i + shape.length - 1) % shape.length];
      if (inside(p) === inside(from)) return inside(p) ? [p] : [];
      const t = (limit - from[axis]) / (p[axis] - from[axis]);
      const cut: P2 = [from[0] + (p[0] - from[0]) * t, from[1] + (p[1] - from[1]) * t];
      return inside(p) ? [cut, p] : [cut];
    });
  }, pts);
}

const drawArea = (area: Box, w: number, h: number): Draw => {
  const at = ([x, y]: P2): P2 => [((x - area.x) / area.w) * w, ((y - area.y) / area.h) * h];
  return (pen) => {
    pen.shape([[-0.1, -0.1], [w + 0.1, -0.1], [w + 0.1, h + 0.1], [-0.1, h + 0.1]], SEA, 3, false);
    drawAtlas(
      {
        fill: (pts, color) => {
          const shape = crop(pts.map(at), w, h);
          if (shape.length > 2) pen.shape(shape, color, 3, false);
        },
        line: (pts, thick, color, closed) => {
          const shape = closed ? crop(pts.map(at), w, h) : pts.map(at).map(([x, y]): P2 => [Math.max(-0.1, Math.min(w + 0.1, x)), y]);
          if (shape.length > 2 || (shape.length === 2 && shape[0][1] > 0 && shape[0][1] < h)) pen.mark(shape, 0.028 * thick, color, closed);
        },
        pin: () => {},
      },
      FINER,
    );
  };
};

export interface Job {
  name: string;
  /** The part of the world map, in shares of its width and height, and how many units that is. */
  area: Box;
  box: Box;
  detail: number;
}

export async function paintArea({ area, box, detail }: Job) {
  const { canvas, x, y, w, h } = paint(drawArea(area, box.w, box.h), 11, 0, detail, true);
  const blob = await toBlob(canvas);
  // Phones have little room for canvases, and are slow to give it back
  canvas.width = canvas.height = 0;
  return { blob, x, y, w, h };
}
