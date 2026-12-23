import { Drawing } from './Drawing';
import type { Draw } from './pen';
import { pin } from './room';

const BOX = { x: -0.32, y: -0.5, w: 0.64, h: 0.56 };
const DRAW: Record<'left' | 'right', Draw> = { left: (pen) => pin(pen, [0, 0], -1, 1), right: (pen) => pin(pen, [0, 0], 1, 1) };

/** A pin on a map, leaning one way. */
export const Pin = ({ lean }: { lean: 'left' | 'right' }) => <Drawing name={`pin-${lean}`} draw={DRAW[lean]} detail={1.2} box={BOX} className="pin" />;
