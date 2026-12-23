// The books on Zhi Hang's shelf. The bookcase in the room and the one up close both read this list.

export interface Shelved {
  /** Written down the spine when you're up close. */
  title?: string;
  color: string;
  /** A whole shelf is 3.7 wide. */
  thick: number;
  /** 1 reaches the shelf above. */
  tall: number;
}

/** Plain books in a set. Each is a little different, so they don't look copied. */
const set = (count: number, thick: number, tall: number, ...colors: string[]): Shelved[] =>
  Array.from({ length: count }, (_, i) => ({ color: colors[i % colors.length], thick: thick * (1 + 0.14 * Math.sin(i * 2.4 + count)), tall: tall - 0.03 * ((i * 7) % 3) }));

// TODO(zhi): stand-ins until your own books go here, for example
//   { title: 'Book', color: '#4a6a9a', thick: 0.2, tall: 0.85 },
/** From the top shelf down. `from` is how far along the shelf the first book stands. */
export const SHELVES: { from: number; books: Shelved[] }[] = [
  { from: 0.06, books: [...set(6, 0.2, 0.9, '#4a6a9a', '#54759f'), ...set(5, 0.19, 0.82, '#8fb4cc', '#a2c3d6')] },
  // The book Zhi Hang is reading stands at the start of this one
  { from: 1.05, books: [...set(5, 0.2, 0.88, '#c4604c', '#cd7059'), ...set(4, 0.18, 0.8, '#f0c878')] },
  { from: 1.7, books: set(8, 0.19, 0.86, '#8d7aa3', '#a08fb4') },
  // and the Old Well at the start of this one
  { from: 1.45, books: [...set(6, 0.2, 0.88, '#5d9484', '#6aa192'), ...set(4, 0.18, 0.8, '#a9c9a4')] },
  { from: 0.06, books: [...set(5, 0.21, 0.84, '#dd9a5b', '#e5ab70'), ...set(4, 0.2, 0.9, '#f1e2bf')] },
  { from: 0.06, books: [...set(6, 0.23, 0.9, '#8f5a3a', '#9b6746'), ...set(5, 0.2, 0.82, '#c9785a')] },
];
