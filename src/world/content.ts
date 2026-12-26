import { BOOKS } from '../data/books';
import type { Book } from '../data/library';
import type { CountryId } from './atlas';
import { CITIES, slug } from './cities';
import { BEIJING, BRUNNBY, CHAPEL_HILL, COPENHAGEN, FREDERIKSBORG, FUZHOU, HELSINGOR, JONSTORP, KAMAKURA, KULLABERG, KYOTO, LUND, NARA, NEW_BERN, NEW_YORK, SHANGHAI, TAIYUAN, TOKYO, type Photo } from './photos';
import { STORIES, type Step } from './story';

// What's in the room, and where. The words come from src/data/books.ts (shared with the old
// bookshelf site), so edit them there. The timelines are in story.ts, and the songs and piano sheets
// are in music.ts.

/** Something with its own window on the computer. */
export interface Item {
  id: string;
  title: string;
  dates: string;
  body: string;
  facts: { label: string; value: string }[];
  links: { label: string; href: string }[];
  photos: Photo[];
  timeline?: Step[];
}

const books = new Map<string, Book>(BOOKS.map((book) => [book.id, book]));

const pick = (...ids: string[]): Item[] =>
  ids.flatMap((id) => {
    const book = books.get(id);
    if (!book) return [];
    const { title, dates, body, facts = [], links = [], gallery = [] } = book;
    return [{ id, title, dates, facts, links, photos: gallery, ...(STORIES[id] ?? { body }) }];
  });

// ─── The computer ───────────────────────────────────────────────────────────
export const PROJECTS = { title: 'Projects', items: pick('mogi', 'cloverpatch', 'systft', 'project-hub', 'bittle') };
export const projectById = (id: string) => PROJECTS.items.find((item) => item.id === id);
/** Keep the same window and its position when changing projects. */
export const windowFor = (id: string) => projectById(id) ? 'projects' : id;
export const FOLDERS = [
  PROJECTS,
  { title: 'Experience', items: pick('sas', 'restaurant', 'copenhagen', 'comp311-uta', 'pearl-hack') },
  { title: 'My story', items: pick('before-college', 'college') },
];
const items = new Map(FOLDERS.flatMap((folder) => folder.items).map((item) => [item.id, item]));
export const itemById = (id: string) => items.get(id);

// TODO(zhi): these two are placeholders; put them in your own words.
/** The first window on the computer. */
export const HELLO = `I study computer science at UNC Chapel Hill, and I grew up helping out at my family's [[restaurant|Chinese restaurant]] in New Bern, North Carolina.`;
/** What Zhi Hang says when you click them, one paragraph at a time. */
export const ABOUT = `Hi, I'm Zhi Hang, and this is my room.

My projects and experience are on the [[desk|computer]], the [[map|map]] shows where I've been, and the music I'm into is on the [[piano|piano]].

Strawberry is the dog. Sesame and Sunshine are the cats. All three like being petted.`;

// ─── The map ────────────────────────────────────────────────────────────────
const paragraphs = (id: string) => (books.get(id)?.body ?? '').split(/\n\s*\n/).map((p) => p.trim());
/** The paragraphs of a book that start with this label, without the label. */
const about = (id: string, label: string) =>
  paragraphs(id)
    .filter((p) => p.startsWith(label))
    .map((p) => p.slice(label.length).trim())
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join('\n\n');

export interface Country {
  id: CountryId;
  name: string;
  home?: boolean;
  /** Where its name goes on the map, as longitude and latitude. */
  at: [number, number];
  /** For a country its name would hide: the name sits above or below the spot. */
  beside?: 'above' | 'below';
  /** Hard to hit, so a click anywhere near it counts. */
  small?: boolean;
}

export const COUNTRY_NOTES: Country[] = [
  { id: 'china', name: 'China', at: [101, 36] },
  { id: 'denmark', name: 'Denmark', at: [9.6, 54.4], beside: 'below', small: true },
  { id: 'japan', name: 'Japan', at: [141.5, 45.6], beside: 'above', small: true },
  { id: 'sweden', name: 'Sweden', at: [19, 70.4], beside: 'above' },
  { id: 'usa', name: 'United States', home: true, at: [-102, 39.5] },
];

/** What's in the window a pin opens. */
export interface CityNote {
  when?: string;
  body?: string;
  photos?: Photo[];
  /** Small places close together that share the pin, each with a heading of its own. */
  spots?: { name: string; photos: Photo[] }[];
}

// A pin with nothing here is only a pin. China and Denmark come from the "travel" book in src/data/books.ts.
export const CITY_NOTES: Record<string, CityNote> = {
  tokyo: { when: 'March 2026', photos: TOKYO },
  kamakura: { when: 'March 2026', photos: KAMAKURA },
  kyoto: { when: 'March 2026', photos: KYOTO },
  nara: { when: 'March 2026', photos: NARA },
  fuzhou: { body: about('travel', 'China,'), photos: FUZHOU },
  shanghai: { when: '2024', body: about('travel', 'China, 2024:'), photos: SHANGHAI },
  beijing: { when: '2024', body: about('travel', 'China, 2024:'), photos: BEIJING },
  taiyuan: { when: 'Shanxi, July 2024', photos: TAIYUAN },
  copenhagen: { when: 'Summer 2025', body: about('travel', 'Denmark, 2025:'), photos: COPENHAGEN },
  helsingor: { when: 'Summer 2025', photos: HELSINGOR },
  'frederiksborg-castle': { when: 'Summer 2025', photos: FREDERIKSBORG },
  lund: { when: 'Summer 2025', photos: LUND },
  kullaberg: {
    when: 'Summer 2025',
    spots: [
      { name: 'Västra Kullaberg', photos: KULLABERG },
      { name: 'Brunnby, Höganäs', photos: BRUNNBY },
      { name: 'Jonstorp', photos: JONSTORP },
    ],
  },
  // TODO(zhi): put together from your "Before College" and "College" pages; change them if you like.
  'new-york': { body: 'I was born here in 2004, in a hospital in Brooklyn.', photos: NEW_YORK },
  'new-bern': { body: 'My family moved here to open a [[restaurant|Chinese restaurant]]. I started second grade here, and helped out at the restaurant after school.', photos: NEW_BERN },
  'chapel-hill': { when: '2023–Present', body: "I'm [[college|at college]] here, studying computer science at UNC.", photos: CHAPEL_HILL },
};
/** The city with this address, if its pin opens. */
export const cityOf = (country?: string, city?: string) => (city && CITY_NOTES[city] && CITIES[country as CountryId]?.find(({ name, pin }) => pin && slug(name) === city)) || undefined;

// ─── The shelf and the piano ────────────────────────────────────────────────
const three = books.get('reading-now');
export const READING = {
  title: three?.title ?? '',
  by: (three?.facts ?? []).map(({ label, value }) => (label === 'Author' ? value : `${label.toLowerCase()} ${value}`)).join(', '),
  cover: three?.image,
  note: about('hobbies', 'Reading:').replace(/ These days .*$/, ''),
};
export const PIANO_NOTE = about('hobbies', 'Music:');

// ─── Addresses ──────────────────────────────────────────────────────────────
export type Zone = 'shelf' | 'map' | 'desk' | 'piano' | 'about';
export interface Where {
  zone: Zone;
  sub?: string;
  city?: string;
}

/** Up close, these cover the whole room. */
export const COVERS = ['desk', 'map', 'shelf', 'piano'];

/** The places in the room, in the order the keyboard visits them. */
export const PLACES: { id: Zone; title: string }[] = [
  { id: 'desk', title: 'Computer' },
  { id: 'map', title: 'World map' },
  { id: 'shelf', title: 'Bookshelf' },
  { id: 'piano', title: 'Piano' },
];

const MOVED = new Map([
  ['travel', 'map'],
  ['hobbies', 'piano/music'],
  ['reading-now', 'shelf/three-body'],
]);
/** The address of a book from src/data/books.ts, or of a place in the room. */
export const pathTo = (id: string) => MOVED.get(id) ?? (items.has(id) ? `desk/${id}` : id);

/** Reads an address like #desk/bittle or #map/japan/kyoto. Links to the older site's #bittle still work. */
export function whereIs(hash: string): Where | null {
  let path: string;
  try {
    path = decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return null;
  }
  // Older links included the shelf name, e.g. #projects/mogi.
  const [shelf, id, extra] = path.split('/');
  if (id && extra === undefined && books.get(id)?.shelf === shelf) path = id;
  const [zone, sub, city] = pathTo(path).split('/');
  if (zone === 'desk') return { zone, sub: sub === 'home' || sub === 'projects' || items.has(sub) ? sub : undefined };
  if (zone === 'map') {
    const country = COUNTRY_NOTES.find((c) => c.id === sub)?.id;
    return { zone, sub: country, city: country && cityOf(country, city) && city };
  }
  if (zone === 'shelf') return { zone, sub: sub === 'three-body' ? sub : undefined };
  if (zone === 'piano') return { zone, sub: sub === 'music' ? sub : undefined };
  return zone === 'about' ? { zone } : null;
}

export const titleOf = ({ zone, sub, city }: Where) =>
  (zone === 'desk' && sub === 'projects' && PROJECTS.title) ||
  cityOf(sub, city)?.name ||
  (sub && (items.get(sub)?.title ?? COUNTRY_NOTES.find((c) => c.id === sub)?.name ?? (zone === 'shelf' ? READING.title : zone === 'piano' ? 'Music' : undefined))) || PLACES.find((p) => p.id === zone)?.title;
