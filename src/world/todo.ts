import type { Zone } from './content';

// Small things to do in the room. They're on a note on the floor, and ticked off as the visitor does them.

export type QuestId = 'desk' | 'piano' | 'map' | 'shelf' | 'dog' | 'me';

export interface Quest {
  id: QuestId;
  words: string;
  /** Where clicking it leads, or whose head it pats. */
  opens?: Zone;
  pets?: string;
}

export const QUESTS: Quest[] = [
  { id: 'desk', words: 'Open the computer', opens: 'desk' },
  { id: 'piano', words: 'Play the piano', opens: 'piano' },
  { id: 'map', words: 'Check the map', opens: 'map' },
  { id: 'shelf', words: 'Look on the shelf', opens: 'shelf' },
  { id: 'dog', words: 'Pet the dog', pets: 'Strawberry' },
  { id: 'me', words: 'Say hi to me', opens: 'about' },
];

/** What Zhi Hang says once they're all done. */
export const THANKS = "That's everything. Thanks for visiting!";

const PICKED = 'note';
/** Whether the note they're on was picked up, now or on an earlier visit. Until then it's lying in the room. */
export function hasNote() {
  try {
    return !!localStorage.getItem(PICKED);
  } catch {
    return false;
  }
}
export function keepNote() {
  try {
    localStorage.setItem(PICKED, 'yes');
  } catch {
    /* It'll be back on the floor next time */
  }
}

const KEY = 'quests';
/** The ones done so far, from this visit or an earlier one. */
export function doneBefore(): QuestId[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(kept) ? QUESTS.map(({ id }) => id).filter((id) => kept.includes(id)) : [];
  } catch {
    return [];
  }
}
export function keepDone(done: QuestId[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(done));
  } catch {
    /* Some browsers refuse to store anything. They start over next time. */
  }
}
