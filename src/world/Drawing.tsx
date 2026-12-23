import { useEffect, useRef } from 'react';
import { isPainted, later, painted } from './painted';
import type { Draw } from './pen';

interface Props {
  /** Told apart by name, so each is only painted once. */
  name: string;
  draw: Draw;
  detail?: number;
  /** The part of the drawing (in units) that lines up with this element; the rest hangs over the edges. */
  box?: { x: number; y: number; w: number; h: number };
  className?: string;
}

/** One of the scene's drawings, outside the scene. */
export function Drawing({ name, draw, detail = 1, box, className = '' }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [bx, by, bw, bh] = box ? [box.x, box.y, box.w, box.h] : [];

  useEffect(() => {
    let live = true;
    const show = () => {
      const el = ref.current;
      if (!live || !el) return;
      const picture = painted(name, draw, detail);
      // Icons are shown far smaller than they're painted, so shrink them properly first.
      const { width, height } = picture.canvas;
      const k = bw ? 1 : Math.min(1, (Math.max(el.clientWidth, el.clientHeight) * 2) / Math.max(width, height));
      const copy = document.createElement('canvas');
      copy.width = Math.round(width * k);
      copy.height = Math.round(height * k);
      const ctx = copy.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(picture.canvas, 0, 0, copy.width, copy.height);
      if (bx !== undefined && by !== undefined && bw && bh) {
        copy.style.cssText = `left:${((picture.x - bx) / bw) * 100}%;top:${((picture.y - by) / bh) * 100}%;width:${(picture.w / bw) * 100}%;height:${(picture.h / bh) * 100}%`;
      }
      el.replaceChildren(copy);
    };
    if (isPainted(name)) show();
    else later(show);
    return () => {
      live = false;
    };
  }, [name, draw, detail, bx, by, bw, bh]);

  return <span ref={ref} className={`drawing ${className}`} style={box && { aspectRatio: `${box.w} / ${box.h}` }} aria-hidden="true" />;
}
