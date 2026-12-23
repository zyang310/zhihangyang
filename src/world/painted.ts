import { paint, type Draw, type Picture } from './pen';

// Finished drawings, each painted once and kept by name.

const done = new Map<string, Picture>();
export const isPainted = (name: string) => done.has(name);
export const forget = (name: string) => done.delete(name);

export function painted(name: string, draw: Draw, detail: number): Picture {
  const picture = done.get(name) ?? paint(draw, 11, 0, detail);
  done.set(name, picture);
  return picture;
}

// Some drawings have words on them, so the first one waits for the lettering.
let queue: Promise<unknown> = document.fonts.load('700 20px "Barlow Condensed"').catch(() => {});
/** Does one thing at a time with a breath between, so windows and the camera keep moving. */
export const later = (job: () => void) => {
  queue = queue.then(() => new Promise<void>((next) => setTimeout(() => (job(), next()))));
};
