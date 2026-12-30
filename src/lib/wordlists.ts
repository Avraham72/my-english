// The family's own word lists: kept in localStorage on this phone only, shared by all the children on it.
// What each child already knows is kept per child (a word is "known" after two right answers; a mistake starts it over).
import { newId } from "./profiles";
import { shuffle } from "./quiz";

export type ListWord = { en: string; he: string };
export type WordList = { id: string; name: string; words: ListWord[] };

/** word (lowercase) -> right answers in a row (up to 2), or -1 = the last answer was wrong. */
export type Known = Record<string, number>;

const LISTS = "my-english-wordlists";
const PICKED = "my-english-wordlists-picked";
const knownKey = (profileId: string) => `my-english-w-${profileId}`;

function read<T>(key: string, empty: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T | null) ?? empty;
  } catch {
    return empty;
  }
}

export const loadLists = () => read<WordList[]>(LISTS, []);
export const saveLists = (l: WordList[]) => localStorage.setItem(LISTS, JSON.stringify(l));
/** The lists marked for practice (their ids). */
export const loadPicked = () => read<string[]>(PICKED, []);
export const savePicked = (ids: string[]) => localStorage.setItem(PICKED, JSON.stringify(ids));
export const loadKnown = (profileId: string) => read<Known>(knownKey(profileId), {});
export const deleteKnown = (profileId: string) => localStorage.removeItem(knownKey(profileId));
export const newListId = () => "wl-" + newId();

export const wordKey = (en: string) => en.trim().toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, " ");
export const isKnown = (k: Known, en: string) => (k[wordKey(en)] ?? 0) >= 2;

export function saveAnswer(profileId: string, known: Known, en: string, ok: boolean): Known {
  const key = wordKey(en);
  const next = { ...known, [key]: ok ? Math.min(2, Math.max(0, known[key] ?? 0) + 1) : -1 };
  localStorage.setItem(knownKey(profileId), JSON.stringify(next));
  return next;
}

/** All the words of some lists, each word once (with a translation if any list has one). */
export function mergeWords(lists: { words: ListWord[] }[]): ListWord[] {
  const all = new Map<string, ListWord>();
  for (const w of lists.flatMap((l) => l.words)) {
    const key = wordKey(w.en);
    const had = all.get(key);
    if (!had) all.set(key, w);
    else if (!had.he && w.he) all.set(key, { ...had, he: w.he });
  }
  return [...all.values()];
}

/** The words of one round: mistakes first, then what isn't known yet, then the known ones. */
export function pickRound(words: ListWord[], known: Known, size = 10): ListWord[] {
  const rank = (w: ListWord) => { const n = known[wordKey(w.en)] ?? 0; return n < 0 ? 0 : n < 2 ? 1 : 2; };
  return shuffle(words).sort((a, b) => rank(a) - rank(b)).slice(0, size);
}
