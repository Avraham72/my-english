// Turns a lesson into quiz questions. Two engines: "choice" (4 answers) and "order" (put the words in order).
import type { Lesson, Word } from "../content/types";

export type Option = { label?: string; pic?: string };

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

export function makeQuiz(lesson: Lesson, young: boolean): Question[] {
  switch (lesson.kind) {
    case "words":
      return shuffle(lesson.words).map((w, i) => {
        const { items, answer } = withDistractors(w, lesson.words);
        const say = w.say ?? w.en;
        if (young || i % 2 === 0)
          return {
            type: "choice", instruction: isSentence(w) ? "מה שמעתם? בוחרים את התמונה המתאימה" : "מה שמעתם? בוחרים את התמונה",
            audio: say, options: items.map((x) => ({ pic: x.pic })), answer, after: say, textOptions: false,
          };
        return {
          type: "choice", instruction: "איך אומרים את זה באנגלית?", pic: w.pic,
          textHe: isSentence(w) ? w.he : undefined,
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
          type: "choice", instruction: "באיזו אות מתחילה המילה?", audio: l.word.en, pic: l.word.pic,
          options, answer, after: `${l.name}. ${l.word.en}`, textOptions: false,
        };
      });
    }

    case "order":
      return shuffle(lesson.sentences).map((s) => {
        const words = s.en.split(" ");
        let pool = shuffle(words);
        for (let t = 0; t < 5 && pool.join(" ") === s.en; t++) pool = shuffle(words);
        return { type: "order", instruction: "מסדרים את המילים למשפט", pic: s.pic, textHe: s.he, sentence: s.en, pool };
      });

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
  }
}
