// Turns a lesson into quiz questions. Two engines: "choice" (4 answers) and "order" (put the words in order).
import type { Lesson, Word } from "../content/types";

/** An answer: text, or a picture with its Hebrew meaning under it (`sub`). */
export type Option = { label?: string; pic?: string; sub?: string };

export type Question =
  | {
      type: "choice";
      instruction: string; // Hebrew, spoken for young profiles
      audio?: string; // English, spoken when the question opens and from the 🔊 button
      pic?: string;
      text?: string; // English shown on top
      textHe?: string;
      options: Option[]; // always 4
      answer: number;
      after?: string; // English spoken after answering (the right answer)
      textOptions: boolean; // options are text (smaller tiles, one per row when long)
      ltrOptions?: boolean; // false = Hebrew options (right-to-left)
    }
  | { type: "order"; instruction: string; pic: string; textHe: string; sentence: string; pool: string[] };

export function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** The right item plus 3 others from the list, shuffled; returns the options and the right one's index. */
function withDistractors<T>(right: T, all: T[]): { items: T[]; answer: number } {
  const items = shuffle([right, ...shuffle(all.filter((x) => x !== right)).slice(0, 3)]);
  return { items, answer: items.indexOf(right) };
}

const isSentence = (w: Word) => w.en.includes(" ");

/** A word without the punctuation around it ("star," → "star"). */
export const bare = (w: string) => w.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "");

function orderQuestion(en: string, he: string, pic: string): Question {
  const words = en.split(/\s+/).map(bare).filter(Boolean);
  const sentence = words.join(" ");
  let pool = shuffle(words);
  for (let t = 0; t < 5 && pool.join(" ") === sentence; t++) pool = shuffle(words);
  return { type: "order", instruction: "מסדרים את המילים למשפט", pic, textHe: he, sentence, pool };
}

export function makeQuiz(lesson: Lesson, young: boolean): Question[] {
  switch (lesson.kind) {
    case "words":
      return shuffle(lesson.words).map((w, i) => {
        const { items, answer } = withDistractors(w, lesson.words);
        const say = w.say ?? w.en;
        if (young || i % 2 === 0)
          return {
            type: "choice", instruction: isSentence(w) ? "מה שמעתם? בוחרים את התמונה המתאימה" : "מה שמעתם? בוחרים את התמונה",
            audio: say, options: items.map((x) => ({ pic: x.pic, sub: x.he })), answer, after: say, textOptions: false,
          };
        return {
          type: "choice", instruction: "איך אומרים את זה באנגלית?", pic: w.pic, textHe: w.he,
          options: items.map((x) => ({ label: x.en })), answer, after: say, textOptions: true,
        };
      });

    case "letters": {
      const all = lesson.letters;
      return shuffle(all).map((l, i) => {
        const { items, answer } = withDistractors(l, all);
        const options = items.map((x) => ({ label: x.upper + x.upper.toLowerCase() }));
        if (i % 2 === 0 || l.notFirst)
          return { type: "choice", instruction: "איזו אות שמעתם?", audio: l.name, options, answer, after: l.name, textOptions: false };
        return {
          type: "choice", instruction: "באיזו אות מתחילה המילה?", audio: l.word.en, pic: l.word.pic, textHe: l.word.he,
          options, answer, after: `${l.name}. ${l.word.en}`, textOptions: false,
        };
      });
    }

    case "order":
      return shuffle(lesson.sentences).map((s) => orderQuestion(s.en, s.he, s.pic));

    case "dialog": {
      const answers = lesson.lines.map((l) => l.a);
      return shuffle(lesson.lines).map((l) => {
        const { items, answer } = withDistractors(l.a, answers);
        return {
          type: "choice", instruction: "מה עונים?", audio: l.q, text: l.q, textHe: l.qHe,
          options: items.map((label) => ({ label })), answer, after: l.a, textOptions: true,
        };
      });
    }

    case "story":
      return lesson.questions.map((q) => {
        const { items, answer } = withDistractors(q.options[q.answer], [...q.options]);
        return {
          type: "choice", instruction: "עונים על השאלה", audio: q.q, text: q.q, textHe: q.qHe,
          options: items.map((label) => ({ label })), answer, textOptions: true,
        };
      });

    case "song":
      return songQuiz(lesson);
  }
}

// ---------- songs: a missing word, a line in order, and what the song's words mean ----------
function songQuiz(lesson: Extract<Lesson, { kind: "song" }>): Question[] {
  const lines = lesson.lines.filter((l) => l.en.trim());
  // all the different words of the song, for wrong answers
  const pool = [...new Set(lines.flatMap((l) => l.en.split(/\s+/).map(bare).map((w) => w.toLowerCase())).filter((w) => w.length >= 3))];
  const taught = new Set(lesson.words.map((w) => w.en.toLowerCase()));
  const qs: Question[] = [];

  // 1. a missing word (prefer the words marked to learn)
  for (const l of shuffle(lines).slice(0, 4)) {
    const words = l.en.split(/\s+/);
    const candidates = words.map((w, i) => ({ w: bare(w), i })).filter((x) => x.w.length >= 3);
    if (candidates.length === 0) continue;
    const pick = candidates.find((x) => taught.has(x.w.toLowerCase())) ?? shuffle(candidates)[0];
    const right = pick.w.toLowerCase();
    const others = shuffle(pool.filter((w) => w !== right)).slice(0, 3);
    if (others.length < 3) continue;
    const items = shuffle([right, ...others]);
    const text = words.map((w, i) => (i === pick.i ? w.replace(pick.w, "____") : w)).join(" ");
    qs.push({
      type: "choice", instruction: "איזו מילה חסרה בשיר?", text, textHe: l.he || undefined,
      options: items.map((label) => ({ label })), answer: items.indexOf(right), after: l.en, textOptions: true,
    });
  }

  // 2. a line in order (lines of 3-8 words)
  for (const l of shuffle(lines.filter((l) => { const n = l.en.split(/\s+/).length; return n >= 3 && n <= 8; })).slice(0, 3))
    qs.push(orderQuestion(l.en, l.he ?? "", "🎵"));

  // 3. what a word means (needs 4 words with a translation)
  const words = lesson.words.filter((w) => w.he.trim());
  if (words.length >= 4)
    for (const w of shuffle(words).slice(0, 4)) {
      const { items, answer } = withDistractors(w, words);
      qs.push({
        type: "choice", instruction: "מה פירוש המילה?", audio: w.en, text: w.en,
        options: items.map((x) => ({ label: x.he })), answer, after: w.en, textOptions: true, ltrOptions: false,
      });
    }

  return shuffle(qs);
}
