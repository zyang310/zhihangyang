import { capsule, oval, project, smooth, smoothLine, type P2 } from './paint';
import type { Pen } from './pen';

export interface Look {
  top: string;
  /** Bare arms, and a wide neck. */
  tank?: boolean;
  pants: string;
  /** They end above the knee. */
  shorts?: boolean;
  shoes: string;
  /** Overall size; grown-up is 1. */
  size: number;
  /** Head size against the body. Kids have bigger heads. */
  head: number;
  /** Parted down the middle, or straight across. */
  hair: 'curtains' | 'bowl';
  glasses?: boolean;
}

const SKIN = '#f3c9a2';
const HAIR = '#1d1a22';
const FRAMES = '#26232b';

/** Zhi Hang now, and as a kid. */
export const LOOKS = {
  now: { top: '#989273', tank: true, pants: '#d3d4d9', shorts: true, shoes: '#33313a', size: 1, head: 1, hair: 'curtains', glasses: true },
  kid: { top: '#e2a62e', pants: '#3f6a9a', shoes: '#d8402f', size: 0.72, head: 1.22, hair: 'bowl' },
} satisfies Record<string, Look>;

export type View = 'front' | 'back';
/** Standing, or one of two steps. */
export type Pose = 0 | 1 | 2;

/** Black hair: a wash alone dries grey, so locks of ink go over it. Each runs from the first point to the last. */
function hair(pen: Pen, shape: P2[], locks: P2[][], w: number) {
  pen.shape(shape, HAIR, 3);
  for (const lock of locks) pen.mark(lock, w, HAIR);
}

/** A person standing at a floor position, seen from the front-left or from behind. */
export function person(pen: Pen, x: number, y: number, z: number, look: Look, view: View = 'front', pose: Pose = 0) {
  const [ax, ay] = project(x, y, z);
  const S = look.size * 0.95;
  const at = (pts: P2[]): P2[] => pts.map(([px, py]) => [ax + px * S, ay + py * S]);
  const swing = pose === 0 ? 0 : pose === 1 ? 1 : -1;
  const back = view === 'back';

  // Legs, the one behind first
  const leg = (side: -1 | 1) => {
    const step = swing * side;
    const fx = side * 0.12 + (back ? 0.05 : -0.06) * step;
    const fy = -0.07 + 0.055 * step;
    const tone = side === 1 ? 2 : 1;
    const hip: P2 = [side * 0.115, -0.64];
    if (look.shorts) {
      const down = (t: number): P2 => [hip[0] + (fx - hip[0]) * t, hip[1] + (fy - 0.05 - hip[1]) * t];
      pen.shape(at(capsule(...down(0.35), fx, fy - 0.05, 0.17, 0.14)), SKIN, tone);
      const [kx, ky] = down(0.46);
      pen.shape(at([[hip[0] - 0.125, hip[1]], [hip[0] + 0.125, hip[1]], [kx + 0.135, ky + 0.01], [kx - 0.135, ky + 0.01]]), look.pants, tone);
    } else pen.shape(at(capsule(...hip, fx, fy - 0.05, 0.22, 0.19)), look.pants, tone);
    pen.shape(at(oval(fx - (back ? 0 : 0.03), fy, 0.13, 0.075, 14)), look.shoes, 3);
  };
  if (swing > 0) {
    leg(-1);
    leg(1);
  } else {
    leg(1);
    leg(-1);
  }

  const arm = (side: -1 | 1) => {
    const reach = -swing * side * 0.1;
    const hx = side * (look.tank ? 0.37 : 0.35) + (back ? -1 : 1) * reach * 0.5;
    const hy = -0.72 + Math.abs(reach) * 0.3;
    const tone = side === 1 ? 2 : 1;
    if (look.tank) return pen.shape(at(capsule(side * 0.245, -1.1, hx, hy, 0.21, 0.14)), SKIN, tone);
    pen.shape(at(oval(hx, hy, 0.07, 0.075, 12)), SKIN, 3);
    pen.shape(at(capsule(side * 0.25, -1.1, hx, hy - 0.07, 0.19, 0.16)), look.top, tone);
  };
  if (look.tank) {
    // Both arms hang from the shoulders, outside the straps
    arm(1);
    arm(-1);
    pen.shape(at(smooth([[-0.25, -0.6], [-0.255, -0.84], [-0.235, -1.0], [-0.21, -1.17], [-0.12, -1.24], [0.12, -1.24], [0.21, -1.17], [0.235, -1.0], [0.255, -0.84], [0.25, -0.6], [0, -0.56]], 3)), look.top, 3);
    if (!back) pen.shape(at(smooth([[-0.14, -1.25], [-0.11, -1.13], [-0.02, -1.07], [0.07, -1.13], [0.11, -1.25]], 3)), SKIN, 2);
  } else {
    arm(1);
    pen.shape(at(smooth([[-0.25, -0.6], [-0.28, -0.9], [-0.27, -1.12], [-0.13, -1.23], [0.13, -1.23], [0.27, -1.12], [0.28, -0.9], [0.25, -0.6], [0, -0.57]], 3)), look.top, 3);
    arm(-1);
  }

  // Head
  const H = look.head * 1.16;
  const top = -1.22; // chin rests just above the shoulders
  const hd = (pts: P2[]): P2[] => at(pts.map(([px, py]) => [px * H, top + py * H]));
  const lock = 0.075 * H * S;
  if (back) {
    // Short at the neck, with a crown the locks fall from
    if (look.hair === 'curtains') pen.shape(hd(smooth([[-0.15, -0.16], [0.15, -0.16], [0.14, 0.02], [-0.14, 0.02]], 3)), SKIN, 2);
    pen.shape(hd(oval(-0.33, -0.27, 0.06, 0.08, 12)), SKIN, 3);
    pen.shape(hd(oval(0.33, -0.27, 0.06, 0.08, 12)), SKIN, 3);
    const low = look.hair === 'curtains' ? -0.09 : 0;
    hair(
      pen,
      hd(smooth([[-0.19, low], [-0.33, low - 0.18], [-0.37, -0.45], [-0.25, -0.71], [0, -0.8], [0.25, -0.71], [0.37, -0.45], [0.33, low - 0.18], [0.19, low], [0, low + 0.03]], 4)),
      [-0.3, -0.22, -0.13, -0.04, 0.05, 0.14, 0.23, 0.3].map((to) => hd(smoothLine([[0.02 + to * 0.35, -0.72], [to * 1.02, -0.5], [to * 0.98, low - 0.2], [to * 0.66, low - 0.02]]))),
      lock,
    );
    return;
  }
  pen.shape(hd(smooth([[0.12, -0.12], [0.31, -0.2], [0.39, -0.45], [0.27, -0.71], [0.02, -0.8], [-0.24, -0.72], [-0.36, -0.48], [-0.3, -0.25]], 4)), HAIR, 3);
  pen.shape(hd(oval(0.32, -0.26, 0.065, 0.085, 12)), SKIN, 2);
  if (look.hair === 'bowl') {
    pen.shape(hd(smooth([[-0.04, 0.05], [-0.21, -0.03], [-0.31, -0.2], [-0.32, -0.42], [-0.2, -0.6], [0.05, -0.63], [0.25, -0.52], [0.29, -0.28], [0.2, -0.05]], 4)), SKIN, 3);
    hair(
      pen,
      hd([[-0.36, -0.36], [-0.37, -0.55], [-0.22, -0.74], [0.03, -0.81], [0.28, -0.72], [0.39, -0.48], [0.35, -0.24], [0.27, -0.26], [0.27, -0.41], [0.08, -0.42], [-0.15, -0.41], [-0.3, -0.38]]),
      [-0.32, -0.24, -0.15, -0.06, 0.03, 0.12, 0.21, 0.29].map((to) => hd(smoothLine([[0.02 + to * 0.45, -0.75], [to * 0.95, -0.6], [to, -0.43]]))),
      lock,
    );
  } else {
    // A fuller jaw
    pen.shape(hd(smooth([[-0.04, 0.05], [-0.2, 0.0], [-0.305, -0.14], [-0.33, -0.36], [-0.25, -0.57], [0.03, -0.66], [0.25, -0.55], [0.3, -0.32], [0.24, -0.1], [0.12, 0.02]], 4)), SKIN, 3);
    // From the parting, each side falls over the forehead and out to the temple
    hair(
      pen,
      hd(smooth([[-0.04, -0.85], [-0.2, -0.82], [-0.32, -0.71], [-0.385, -0.53], [-0.375, -0.34], [-0.345, -0.25], [-0.315, -0.36], [-0.2, -0.43], [-0.1, -0.53], [-0.05, -0.67]], 4)),
      [[-0.35, -0.31], [-0.325, -0.385], [-0.26, -0.415], [-0.18, -0.46], [-0.11, -0.54]].map(([tx, ty], i) => hd(smoothLine([[-0.08, -0.8 + i * 0.015], [tx * 0.8 - 0.02, -0.73 + i * 0.025], [tx - 0.01, (ty - 0.64) / 2 - 0.02], [tx, ty]]))),
      lock,
    );
    hair(
      pen,
      hd(smooth([[-0.06, -0.85], [0.12, -0.83], [0.27, -0.75], [0.375, -0.59], [0.395, -0.38], [0.36, -0.3], [0.3, -0.37], [0.18, -0.44], [0.05, -0.54], [-0.02, -0.67]], 4)),
      [[0.365, -0.35], [0.33, -0.385], [0.25, -0.415], [0.16, -0.465], [0.07, -0.55]].map(([tx, ty], i) => hd(smoothLine([[0, -0.8 + i * 0.015], [tx * 0.8 + 0.04, -0.74 + i * 0.025], [tx + 0.015, (ty - 0.64) / 2 - 0.02], [tx, ty]]))),
      lock,
    );
    // A few strands that never stay put
    pen.mark(hd(smoothLine([[-0.02, -0.66], [0.015, -0.54], [0.015, -0.42]])), 0.012, HAIR);
  }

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
