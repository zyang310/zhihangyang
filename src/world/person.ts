import { capsule, oval, project, smooth, type P2 } from './paint';
import type { Pen } from './pen';

export interface Look {
  top: string;
  collar?: string;
  pants: string;
  shoes: string;
  /** Overall size; grown-up is 1. */
  size: number;
  /** Head size against the body. Kids have bigger heads. */
  head: number;
  hair: 'swept' | 'bowl';
}

const SKIN = '#f3c9a2';
const HAIR = '#1d1a22';

/** Zhi Hang now, and as a kid. */
export const LOOKS = {
  now: { top: '#4470b8', collar: '#dfe6ee', pants: '#5d6272', shoes: '#f1ece2', size: 1, head: 1, hair: 'swept' },
  kid: { top: '#e2a62e', pants: '#3f6a9a', shoes: '#d8402f', size: 0.72, head: 1.22, hair: 'bowl' },
} satisfies Record<string, Look>;

export type View = 'front' | 'back';
/** Standing, or one of two steps. */
export type Pose = 0 | 1 | 2;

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
    pen.shape(at(capsule(side * 0.115, -0.64, fx, fy - 0.05, 0.22, 0.19)), look.pants, side === 1 ? 2 : 1);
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
    const hx = side * 0.35 + (back ? -1 : 1) * reach * 0.5;
    const hy = -0.72 + Math.abs(reach) * 0.3;
    pen.shape(at(oval(hx, hy, 0.07, 0.075, 12)), SKIN, 3);
    pen.shape(at(capsule(side * 0.25, -1.1, hx, hy - 0.07, 0.19, 0.16)), look.top, side === 1 ? 2 : 1);
  };
  arm(1);
  pen.shape(at(smooth([[-0.25, -0.6], [-0.28, -0.9], [-0.27, -1.12], [-0.13, -1.23], [0.13, -1.23], [0.27, -1.12], [0.28, -0.9], [0.25, -0.6], [0, -0.57]], 3)), look.top, 3);
  if (look.collar && !back) pen.shape(at([[-0.15, -1.22], [-0.03, -1.1], [0.1, -1.22]]), look.collar, 3);
  arm(-1);

  // Head
  const H = look.head * 1.16;
  const top = -1.22; // chin rests just above the shoulders
  const hd = (pts: P2[]): P2[] => at(pts.map(([px, py]) => [px * H, top + (py + 0.0) * H]));
  if (back) {
    pen.shape(hd(oval(-0.33, -0.27, 0.06, 0.08, 12)), SKIN, 3);
    pen.shape(hd(oval(0.33, -0.27, 0.06, 0.08, 12)), SKIN, 3);
    pen.shape(hd(smooth([[-0.2, 0.0], [-0.34, -0.2], [-0.37, -0.45], [-0.25, -0.7], [0, -0.79], [0.25, -0.7], [0.37, -0.45], [0.34, -0.2], [0.2, 0.0], [0, 0.03]], 4)), HAIR, 3);
    pen.mark(hd([[-0.12, -0.66], [0.02, -0.7], [0.16, -0.63]]), 0.025, '#5d5a72');
    return;
  }
  pen.shape(hd(smooth([[0.1, -0.08], [0.33, -0.2], [0.39, -0.45], [0.27, -0.71], [0.02, -0.8], [-0.24, -0.72], [-0.36, -0.48], [-0.3, -0.25]], 4)), HAIR, 3);
  pen.shape(hd(oval(0.31, -0.29, 0.065, 0.085, 12)), SKIN, 2);
  pen.shape(hd(smooth([[-0.04, 0.05], [-0.21, -0.03], [-0.31, -0.2], [-0.32, -0.42], [-0.2, -0.6], [0.05, -0.63], [0.25, -0.52], [0.29, -0.28], [0.2, -0.05]], 4)), SKIN, 3);
  const fringe: P2[] =
    look.hair === 'bowl'
      ? [[-0.36, -0.36], [-0.37, -0.55], [-0.22, -0.74], [0.03, -0.81], [0.28, -0.72], [0.39, -0.48], [0.35, -0.24], [0.27, -0.26], [0.27, -0.41], [0.08, -0.42], [-0.15, -0.41], [-0.3, -0.38]]
      : [[-0.36, -0.3], [-0.38, -0.54], [-0.25, -0.75], [0.02, -0.84], [0.28, -0.75], [0.4, -0.5], [0.36, -0.22], [0.27, -0.25], [0.26, -0.46], [0.12, -0.6], [0.0, -0.48], [-0.13, -0.42], [-0.27, -0.44], [-0.31, -0.36]];
  pen.shape(hd(fringe), HAIR, 3);
  pen.mark(hd([[-0.14, -0.7], [0.03, -0.75], [0.2, -0.69]]), 0.025, '#5d5a72');
  for (const cx of [-0.245, 0.145]) pen.shape(hd(oval(cx, -0.17, 0.07, 0.045, 12)), '#ee8f86', 3, false);
  for (const ex of [-0.18, 0.07]) pen.shape(hd(oval(ex, -0.25, 0.036, 0.052, 10)), HAIR, 3, false);
  pen.mark(hd([[-0.13, -0.11], [-0.06, -0.09], [0.02, -0.115]]), 0.022, '#a24a3c');
}
