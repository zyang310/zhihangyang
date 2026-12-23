import type { Box } from './closeup';
import { lineUp, pictureOf } from './pictures';

interface Props {
  name: string;
  /** The part of the drawing that lines up with this element. Without it, the whole drawing fits inside. */
  box?: Box;
  className?: string;
}

/** One of the drawings, outside the room. */
export function Drawing({ name, box, className = '' }: Props) {
  const picture = pictureOf(name);
  return (
    <span className={`drawing ${className}`} style={box && { aspectRatio: `${box.w} / ${box.h}` }} aria-hidden="true">
      <img src={picture.src} alt="" draggable={false} style={box && lineUp(picture, box)} />
    </span>
  );
}
