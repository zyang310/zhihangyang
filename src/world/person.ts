import { capsule, oval, project, smooth, smoothLine, type P2 } from './paint';
import type { Pen } from './pen';

export interface Look {
  top: string;
  /** A sweater over it, in this colour. Only the collar of the top shows. */
  knit?: string;
  /** A schoolbag on their back, in this colour. Only drawn from the front. */
  bag?: string;
  pants: string;
  shoes: string;
  /** Overall size; grown-up is 1. */
  size: number;
  /** Head size against the body. Kids have bigger heads. */
  head: number;
  glasses?: boolean;
}

export const SKIN = '#f3c9a2';
export const HAIR = '#1d1a22';
export const FRAMES = '#26232b';

/** Zhi Hang's head from the front. The chin is around 0,0. */
export const HEAD = {
  back: [[0.12, -0.12], [0.31, -0.2], [0.39, -0.45], [0.27, -0.71], [0.02, -0.8], [-0.24, -0.72], [-0.36, -0.48], [-0.3, -0.25]],
  face: [[-0.04, 0.05], [-0.2, 0.0], [-0.305, -0.14], [-0.33, -0.36], [-0.25, -0.57], [0.03, -0.66], [0.25, -0.55], [0.3, -0.32], [0.24, -0.1], [0.12, 0.02]],
  /** The hair on either side of the parting. */
  left: [[-0.04, -0.85], [-0.2, -0.82], [-0.32, -0.71], [-0.385, -0.53], [-0.375, -0.34], [-0.345, -0.25], [-0.315, -0.36], [-0.2, -0.43], [-0.1, -0.53], [-0.05, -0.67]],
  right: [[-0.06, -0.85], [0.12, -0.83], [0.27, -0.75], [0.375, -0.59], [0.395, -0.38], [0.36, -0.3], [0.3, -0.37], [0.18, -0.44], [0.05, -0.54], [-0.02, -0.67]],
} satisfies Record<string, P2[]>;

/** Zhi Hang now, and as a kid. */
export const LOOKS = {
  now: { top: '#fffdf6', knit: '#ece6d2', pants: '#34436a', shoes: '#5a3f33', size: 1, head: 1, glasses: true },
  kid: { top: '#fffdf6', knit: '#e2a62e', bag: '#c8432f', pants: '#34436a', shoes: '#5a3f33', size: 0.72, head: 1.6, glasses: true },
} satisfies Record<string, Look>;

export type View = 'front' | 'back';
/** Standing, or one of two steps. */
export type Pose = 0 | 1 | 2;

/** Black hair: a wash alone dries grey, so locks of ink go over it. Each runs from the first point to the last. */
function hair(pen: Pen, shape: P2[], locks: P2[][], w: number) {
  pen.shape(shape, HAIR, 3);
  for (const lock of locks) pen.mark(lock, w, HAIR);
}

/** Thin lines on clothes, like the edge of a collar. */
export const SEAM = '#2b2a33';
/** The ribbing of a sweater. */
export const RIB = '#8b7f69';

/**
 * A person standing at a floor position. From the front they face left, and from the back they face right, so either way
 * the arm and leg on the right (side 1) are the ones nearer to us.
 */
export function person(pen: Pen, x: number, y: number, z: number, look: Look, view: View = 'front', pose: Pose = 0) {
  const [ax, ay] = project(x, y, z);
  const S = look.size * 0.95;
  const at = (pts: P2[]): P2[] => pts.map(([px, py]) => [ax + px * S, ay + py * S]);
  const swing = pose === 0 ? 0 : pose === 1 ? 1 : -1;
  const back = view === 'back';

  // Legs, the far one first. The foot lower down is the one in front, or the one behind when seen from the back.
  const leg = (side: -1 | 1) => {
    const step = swing * side;
    const fx = side * 0.12 - (back ? 0.05 : 0.06) * step;
    const fy = -0.07 + 0.055 * step;
    const tone = side === 1 ? 1 : 2;
    const hip: P2 = [side * 0.115, -0.64];
    pen.shape(at(capsule(...hip, fx, fy - 0.05, 0.22, 0.19)), look.pants, tone);
    pen.shape(at(oval(fx - (back ? 0 : 0.03), fy, 0.13, 0.075, 14)), look.shoes, 3);
  };
  leg(-1);
  leg(1);

  const arm = (side: -1 | 1) => {
    // It swings against the leg on its side
    const hx = side * 0.35 + swing * side * 0.05;
    const hy = -0.72 + Math.abs(swing) * 0.03;
    const tone = side === 1 ? 1 : 2;
    pen.shape(at(oval(hx, hy, 0.07, 0.075, 12)), SKIN, 3);
    pen.shape(at(capsule(side * 0.25, -1.1, hx, hy - 0.07, 0.19, 0.16)), look.knit ?? look.top, tone);
    if (look.knit) pen.mark(at([[hx - 0.075, hy - 0.085], [hx + 0.075, hy - 0.085]]), 0.016, RIB);
  };
  if (look.bag && !back) pen.shape(at(smooth([[-0.2, -0.66], [-0.36, -0.7], [-0.38, -1.0], [-0.3, -1.24], [0, -1.32], [0.36, -1.26], [0.47, -1.02], [0.46, -0.72], [0.3, -0.64]], 4)), look.bag, 3);
  arm(-1);
  pen.shape(at(smooth([[-0.25, -0.6], [-0.28, -0.9], [-0.27, -1.12], [-0.13, -1.23], [0.13, -1.23], [0.27, -1.12], [0.28, -0.9], [0.25, -0.6], [0, -0.57]], 3)), look.knit ?? look.top, 3);
  if (look.knit) {
    // Ribbing along the bottom
    pen.mark(at(smoothLine([[-0.255, -0.665], [0, -0.635], [0.255, -0.665]])), 0.016, RIB);
    for (const x of [-0.17, -0.085, 0, 0.085, 0.17]) pen.mark(at([[x, -0.64 + Math.abs(x) * 0.08], [x, -0.59]]), 0.014, RIB);
  }
  if (look.bag && !back) {
    for (const [from, to] of [[-0.19, -0.215], [0.14, 0.17]]) {
      const strap = at(smoothLine([[from, -1.2], [from * 1.02, -1.02], [to, -0.84]]));
      pen.mark(strap, 0.085 * S, SEAM);
      pen.mark(strap, 0.05 * S, look.bag);
    }
  }
  arm(1);
  if (look.knit && !back) {
    // The collar, on either side of the chin
    for (const side of [-1, 1]) {
      const [cx, w] = [-0.035, side * 0.15];
      pen.shape(at([[cx, -1.2], [cx + w, -1.21], [cx + w * 0.86, -1.045], [cx + w * 0.12, -1.1]]), look.top, 3, false);
      pen.mark(at([[cx + w, -1.21], [cx + w * 0.86, -1.045], [cx + w * 0.12, -1.1]]), 0.018, SEAM);
    }
  }

  // Head
  const H = look.head * 1.16;
  const top = -1.22; // chin rests just above the shoulders
  const hd = (pts: P2[]): P2[] => at(pts.map(([px, py]) => [px * H, top + py * H]));
  const lock = 0.075 * H * S;
  if (back) {
    // Short at the neck, with a crown the locks fall from
    pen.shape(hd(smooth([[-0.15, -0.16], [0.15, -0.16], [0.14, 0.02], [-0.14, 0.02]], 3)), SKIN, 2);
    pen.shape(hd(oval(-0.33, -0.27, 0.06, 0.08, 12)), SKIN, 3);
    pen.shape(hd(oval(0.33, -0.27, 0.06, 0.08, 12)), SKIN, 3);
    const low = -0.09;
    hair(
      pen,
      hd(smooth([[-0.19, low], [-0.33, low - 0.18], [-0.37, -0.45], [-0.25, -0.71], [0, -0.8], [0.25, -0.71], [0.37, -0.45], [0.33, low - 0.18], [0.19, low], [0, low + 0.03]], 4)),
      [-0.3, -0.22, -0.13, -0.04, 0.05, 0.14, 0.23, 0.3].map((to) => hd(smoothLine([[0.02 + to * 0.35, -0.72], [to * 1.02, -0.5], [to * 0.98, low - 0.2], [to * 0.66, low - 0.02]]))),
      lock,
    );
    return;
  }
  pen.shape(hd(smooth(HEAD.back, 4)), HAIR, 3);
  pen.shape(hd(oval(0.32, -0.26, 0.065, 0.085, 12)), SKIN, 2);
  // The face, with a full jaw
  pen.shape(hd(smooth(HEAD.face, 4)), SKIN, 3);
  // From the parting, each side falls over the forehead and out to the temple
  hair(
    pen,
    hd(smooth(HEAD.left, 4)),
    [[-0.35, -0.31], [-0.325, -0.385], [-0.26, -0.415], [-0.18, -0.46], [-0.11, -0.54]].map(([tx, ty], i) => hd(smoothLine([[-0.08, -0.8 + i * 0.015], [tx * 0.8 - 0.02, -0.73 + i * 0.025], [tx - 0.01, (ty - 0.64) / 2 - 0.02], [tx, ty]]))),
    lock,
  );
  hair(
    pen,
    hd(smooth(HEAD.right, 4)),
    [[0.365, -0.35], [0.33, -0.385], [0.25, -0.415], [0.16, -0.465], [0.07, -0.55]].map(([tx, ty], i) => hd(smoothLine([[0, -0.8 + i * 0.015], [tx * 0.8 + 0.04, -0.74 + i * 0.025], [tx + 0.015, (ty - 0.64) / 2 - 0.02], [tx, ty]]))),
    lock,
  );
  // A few strands that never stay put
  pen.mark(hd(smoothLine([[-0.02, -0.66], [0.015, -0.54], [0.015, -0.42]])), 0.012, HAIR);

  for (const cx of look.glasses ? [-0.25, 0.155] : [-0.245, 0.145]) pen.shape(hd(oval(cx, look.glasses ? -0.105 : -0.17, 0.06, 0.038, 12)), '#ee8f86', 3, false);
  for (const ex of [-0.18, 0.07]) pen.shape(hd(oval(ex, look.glasses ? -0.235 : -0.25, 0.036, 0.052, 10)), HAIR, 3, false);
  if (look.glasses) {
    // Heavier along the top
    for (const [cx, inner] of [[-0.185, 1], [0.085, -1]]) {
      const rim = (dx: number, dy: number): P2 => [cx + dx * inner, dy];
      pen.mark(hd(smoothLine([rim(-0.115, -0.345), rim(-0.11, -0.21), rim(-0.05, -0.15), rim(0.05, -0.15), rim(0.105, -0.21), rim(0.115, -0.345)])), 0.012, FRAMES);
      pen.mark(hd(smoothLine([rim(-0.125, -0.345), rim(-0.05, -0.362), rim(0.05, -0.362), rim(0.12, -0.345)])), 0.022, FRAMES);
    }
    pen.mark(hd(smoothLine([[-0.08, -0.3], [-0.05, -0.315], [-0.02, -0.3]])), 0.014, FRAMES);
    pen.mark(hd([[0.2, -0.325], [0.31, -0.3]]), 0.018, FRAMES);
  }
  pen.mark(hd(smoothLine([[-0.14, -0.1], [-0.1, -0.075], [-0.02, -0.072], [0.03, -0.1]])), 0.02, '#a24a3c');
}
