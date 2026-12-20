// The kinds of lessons. Every lesson has at least 4 items (a quiz question has 4 answers).

/** A word or a short sentence: English, Hebrew, a picture (emoji), and optionally what to say instead of `en`. */
export type Word = { en: string; he: string; pic: string; say?: string };

/** A letter: shown as "Aa", what the voice says for it ("the letter A"), and an example word. */
export type Letter = { upper: string; name: string; word: Word; notFirst?: boolean };

/** A question and its answer in a conversation. */
export type DialogLine = { q: string; qHe: string; a: string; aHe: string; pic: string };

/** A comprehension question on a story: exactly 4 options, `answer` = the index of the right one. */
export type StoryQuestion = { q: string; qHe: string; options: [string, string, string, string]; answer: number };

/** A line of a song, with an optional Hebrew translation. */
export type SongLine = { en: string; he?: string };

type Base = { id: string; title: string; pic: string };

export type Lesson =
  | (Base & { kind: "letters"; letters: Letter[] })
  | (Base & { kind: "words"; words: Word[] })
  | (Base & { kind: "order"; sentences: Word[] })
  | (Base & { kind: "dialog"; lines: DialogLine[] })
  | (Base & { kind: "story"; lines: { en: string; he: string }[]; questions: StoryQuestion[] })
  | (Base & { kind: "song"; youtube?: string; lines: SongLine[]; words: { en: string; he: string }[] });

export type Level = { id: string; title: string; subtitle: string; color: string; lessons: Lesson[] };
