// What's on Zhi Hang's piano. Add to these lists; the newest goes first.

export interface Song {
  title: string;
  artist: string;
  /** A link to hear it: Spotify, YouTube, Apple Music... */
  link?: string;
}

export interface Sheet {
  title: string;
  /** Or whose version it is. */
  composer: string;
  /** How it's going, like "second movement" or "left hand still slow". */
  note?: string;
  link?: string;
  /** Its own drawing for the music stand, by its name in drawings.ts. Without one it gets a plain page with its title. */
  picture?: string;
}

// TODO(zhi): the music you're enjoying right now, for example
//   { title: 'Song', artist: 'Artist', link: 'https://open.spotify.com/track/...' },
export const LISTENING: Song[] = [];

/** What Zhi Hang is learning now. It's open on the piano's music stand. */
export const SHEETS: Sheet[] = [{ title: 'Canon in D', composer: 'Johann Pachelbel', note: 'Learning it now', picture: 'piano-canon' }];

/** The pieces Zhi Hang has learned. They're books in a stand on top of the piano. There's room for about seven; with more than that, they all get a little smaller. */
export const LEARNED: Sheet[] = [
  { title: 'Kiss the Rain', composer: 'Yiruma' },
  { title: 'River Flows in You', composer: 'Yiruma' },
  { title: '红豆', composer: '方大同' },
];

/** For the lang attribute, so that Chinese names get the right characters. */
export const langOf = (text: string) => (/\p{Script=Han}/u.test(text) ? 'zh-Hans' : undefined);
