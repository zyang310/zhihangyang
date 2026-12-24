import { oval, project, smooth, type P2 } from './paint';
import type { Draw, Pen, Plane } from './pen';
import { ROOM } from './room';

// Two small posters above the piano, for two albums Zhi Hang likes. The pictures are made up for this room; they aren't
// the albums' covers.

/** They're drawn this big, and shrunk to go on the wall. */
const SIDE = 4;
const SHEET: P2[] = [[0, 0], [SIDE, 0], [SIDE, SIDE], [0, SIDE]];
const PAPER = '#fffdf6';
const STEM = '#5f8656';
const NIGHT = '#3c4a6b';
const CAT = '#2b2a33';

type Art = (p: Plane, pen: Pen) => void;

const dot = (p: Plane, u: number, v: number, r: number, color: string) => p.poly(oval(u, v, r, r, r > 0.6 ? 60 : r > 0.2 ? 32 : 10), color, false, 3);
const words = (p: Plane, u: number, v: number, text: string, size: number, color: string) => p.text(u, v, text, size, color, '600 1px "Barlow Condensed"', 'left');

/** Nurture, by Porter Robinson: flowers coming up out of a piano. */
const nurture: Art = (p) => {
  p.rect(0, 0, SIDE, SIDE, '#cfe3ea', false, 3);
  const flowers: [u: number, v: number, r: number, color: string][] = [
    [0.55, 2.35, 0.13, '#f2b3a6'],
    [1, 3, 0.16, PAPER],
    [1.5, 2.45, 0.13, '#f2cd74'],
    [2, 3.35, 0.17, '#f2b3a6'],
    [2.5, 2.6, 0.14, '#b7a3c6'],
    [3, 3.05, 0.16, PAPER],
    [3.45, 2.3, 0.13, '#f2cd74'],
  ];
  flowers.forEach(([u, v, r, color], i) => {
    const side = i % 2 ? 1 : -1;
    p.line([[u, 1.3], [u + side * 0.08, (v + 1.3) / 2], [u, v]], 0.045, STEM);
    const [x, y] = [u + side * 0.056, 1.5 + (i % 3) * 0.14];
    p.poly(smooth([[x, y], [x + side * 0.176, y + 0.187], [x + side * 0.396, y + 0.242], [x + side * 0.264, y + 0.033]], 3), '#84a866', false, 3);
    for (let n = 0; n < 5; n++) dot(p, u + Math.cos(n * 1.257 + u) * r, v + Math.sin(n * 1.257 + u) * r, r * 0.74, color);
    dot(p, u, v, r * 0.46, color === '#f2cd74' ? '#dd6a4f' : '#f2cd74');
  });
  p.rect(0.05, 0.05, 3.9, 1.47, PAPER, true, 3);
  for (let i = 1; i < 8; i++) p.line([[i * 0.49 + 0.04, 0.08], [i * 0.49 + 0.04, 1.5]], 0.03, '#45424c');
  for (const i of [1, 2, 4, 5, 6]) p.rect(i * 0.49 - 0.1, 0.74, 0.28, 0.78, '#45424c', false, 3);
  dot(p, 2.95, 3.65, 0.045, PAPER);
  dot(p, 3.5, 3.3, 0.045, PAPER);
  words(p, 0.24, 3.6, 'nurture', 0.36, STEM);
  words(p, 0.24, 3.37, 'porter robinson', 0.21, STEM);
};

/** Moonlight, by Yorushika: a cat up on the roof. */
const moonlight: Art = (p, pen) => {
  p.rect(0, 0, SIDE, SIDE, NIGHT, false, 3);
  const [x, y, r] = [1.75, 2.62, 0.82];
  dot(p, x, y, r * 1.28, '#48657e');
  dot(p, x, y, r, '#f5e3a8');
  for (const [a, b, size] of [[-0.3, 0.3, 0.16], [0.32, -0.1, 0.21], [-0.2, -0.38, 0.11]]) dot(p, x + a * r, y + b * r, size * r, '#e8cf86');
  for (let i = 0; i < 26; i++) {
    const [u, v, size] = [0.08 + pen.rnd() * (SIDE - 0.16), 1.6 + pen.rnd() * 2.3, 0.016 + pen.rnd() * 0.022];
    // Not on the moon, nor behind the name
    if (Math.hypot(u - x, v - y) > r * 1.4 && (u < 3.1 || v < 2.3)) dot(p, u, v, size, PAPER);
  }
  p.rect(2.75, 1.1, 0.42, 1.05, '#5a4a72', false, 3);
  p.poly([[0, 0.84], [2, 1.72], [SIDE, 0.84], [SIDE, 0], [0, 0]], '#2f3a58', true, 3);
  for (let i = 1; i < 4; i++) p.line([[2 - i * 0.55, 1.6 - i * 0.243], [2, 1.6 - i * 0.24], [2 + i * 0.55, 1.6 - i * 0.243]], 0.025, '#48657e');
  p.poly(smooth([[1.62, 1.6], [2.2, 1.66], [2.16, 1.95], [1.98, 2.2], [1.76, 2.16], [1.64, 1.9]], 4), CAT, false, 3);
  dot(p, 1.86, 2.34, 0.19, CAT);
  for (const side of [-1, 1]) p.poly([[1.86 + side * 0.17, 2.36], [1.86 + side * 0.16, 2.64], [1.86 + side * 0.02, 2.5]], CAT, false, 3);
  p.line([[2.14, 1.72], [2.42, 1.62], [2.56, 1.76], [2.52, 1.95]], 0.075, CAT);
  [...'ヨルシカ'].forEach((letter, i) => p.text(3.6, 3.52 - i * 0.32, letter, 0.27, PAPER, '600 1px "Hiragino Mincho ProN"'));
  words(p, 0.24, 0.24, 'moonlight', 0.36, PAPER);
};

/** On the back wall: how far along, and how high. */
const hang = (art: Art, u: number, v: number): Draw => (pen) =>
  pen.mini([0, 0, 0], [u, 0, v], 0.205, () => {
    const p = pen.front(0, 0);
    p.poly(SHEET, PAPER, true, 3);
    art(p, pen);
    pen.outline(SHEET.map(([a, b]) => project(a, 0, b)), '#7f6455');
  });

export const posters: Draw = (pen) => {
  hang(nurture, ROOM.w - 2.5, 2.72)(pen);
  hang(moonlight, ROOM.w - 1.42, 2.78)(pen);
};
