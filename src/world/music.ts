// What's on Zhi Hang's piano. Add to these lists; the newest goes first.

export interface Song {
  title: string;
  artist: string;
  /** A link to hear it: Spotify, YouTube, Apple Music... */
  link?: string;
}

export interface Sheet {
  title: string;
  composer: string;
  /** How it's going, like "second movement" or "left hand still slow". */
  note?: string;
  link?: string;
}

// TODO(zhi): the music you're enjoying right now, for example
//   { title: 'Song', artist: 'Artist', link: 'https://open.spotify.com/track/...' },
export const LISTENING: Song[] = [];

// TODO(zhi): the pieces you're working on, for example
//   { title: 'Piece', composer: 'Composer', note: 'Learning the left hand' },
export const SHEETS: Sheet[] = [];
