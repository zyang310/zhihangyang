import painted from '../assets/painted/pictures.json';
import type { Box } from './closeup';

// The finished drawings. drawings.ts says what they look like, and `npm run paint` makes them.

/** A picture, and where it goes in picture units. */
export interface Picture {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const files = import.meta.glob<string>('../assets/painted/*.webp', { eager: true, query: '?url', import: 'default' });
const places = painted.pictures as Record<string, number[]>;

export function pictureOf(name: string): Picture {
  const [x, y, w, h] = places[name];
  return { src: files[`../assets/painted/${name}.webp`], x, y, w, h };
}

/** Lines up a part of the picture (in units) with the element around it. The rest hangs over the edges. */
export const lineUp = (at: Omit<Picture, 'src'>, box: Box) => ({
  left: `${((at.x - box.x) / box.w) * 100}%`,
  top: `${((at.y - box.y) / box.h) * 100}%`,
  width: `${(at.w / box.w) * 100}%`,
  height: `${(at.h / box.h) * 100}%`,
});

const first = (name: string) => (name.startsWith('note') ? 0 : name.startsWith('talk') ? 1 : 2);
/** Pictures that aren't in the room, for fetching ahead of time. */
export const ELSEWHERE = Object.keys(places)
  .filter((name) => /^(note|talk|screen|icon|desk|wall|map|pin|shelf|piano)/.test(name))
  // The first clicks are often on the note and on Zhi Hang
  .sort((a, b) => first(a) - first(b));

/** How finely clicks are told apart, in spots per unit. */
const FINE = 20;

/** One of the pictures in the room. */
export class Shown {
  readonly img = new Image();
  readonly at: Picture;
  private loaded?: Promise<unknown>;
  private paint?: Uint8ClampedArray;

  constructor(name: string) {
    this.at = pictureOf(name);
    this.img.alt = '';
    this.img.draggable = false;
    // It only goes on the page once it's ready, and then all at once
    this.img.decoding = 'sync';
  }

  /** Fetches it. Always comes back, with or without the picture. */
  load() {
    const { img, at } = this;
    const fetch = () => {
      img.src = at.src;
      return img.decode();
    };
    const again = () => new Promise((done) => setTimeout(done, 1000)).then(fetch);
    return (this.loaded ??= fetch()
      .catch(again)
      .catch(() => {}));
  }

  /** Is there paint at this point (picture units)? */
  hit(px: number, py: number) {
    const { x, y, w, h } = this.at;
    const [i, j] = [Math.floor((px - x) * FINE), Math.floor((py - y) * FINE)];
    const [cols, rows] = [Math.ceil(w * FINE), Math.ceil(h * FINE)];
    if (i < 0 || j < 0 || i >= cols || j >= rows || !this.img.naturalWidth) return false;
    if (!this.paint) {
      const canvas = document.createElement('canvas');
      canvas.width = cols;
      canvas.height = rows;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(this.img, 0, 0, w * FINE, h * FINE);
      this.paint = ctx.getImageData(0, 0, cols, rows).data;
    }
    return this.paint[(j * cols + i) * 4 + 3] > 40;
  }
}
