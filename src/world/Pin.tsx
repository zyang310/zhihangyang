import { Drawing } from './Drawing';

const BOX = { x: -0.32, y: -0.5, w: 0.64, h: 0.56 };

/** A pin on a map, leaning one way. */
export const Pin = ({ lean }: { lean: 'left' | 'right' }) => <Drawing name={`pin-${lean}`} box={BOX} className="pin" />;
