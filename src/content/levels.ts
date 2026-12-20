import { level0 } from "./level0";
import { level1 } from "./level1";
import { level2 } from "./level2";
import { level3 } from "./level3";
import { level4 } from "./level4";
import { level5 } from "./level5";
import { level6 } from "./level6";
import { level7 } from "./level7";
import { level8 } from "./level8";
import { level9 } from "./level9";
import type { Lesson, Level } from "./types";

export type * from "./types";

export const LEVELS: Level[] = [level0, level1, level2, level3, level4, level5, level6, level7, level8, level9];

/** How many quiz questions a lesson has (its stars come from them). */
export function itemCount(lesson: Lesson): number {
  switch (lesson.kind) {
    case "letters": return lesson.letters.length;
    case "words": return lesson.words.length;
    case "order": return lesson.sentences.length;
    case "dialog": return lesson.lines.length;
    case "story": return lesson.questions.length;
    case "song": return lesson.lines.length;
  }
}

// Content checks while developing: at least 4 items a lesson, unique lesson ids, unique pictures in a words lesson
// (a "hear it, pick the picture" question with two same pictures can't be answered).
if (import.meta.env.DEV) {
  const ids = new Set<string>();
  for (const level of LEVELS)
    for (const lesson of level.lessons) {
      if (ids.has(lesson.id)) console.error("lesson id twice:", lesson.id);
      ids.add(lesson.id);
      if (itemCount(lesson) < 4) console.error("lesson with fewer than 4 items:", lesson.id);
      if (lesson.kind === "words" && new Set(lesson.words.map((w) => w.pic)).size !== lesson.words.length)
        console.error("same picture twice in:", lesson.id);
      if (lesson.kind === "story")
        for (const q of lesson.questions) if (q.answer < 0 || q.answer > 3) console.error("bad answer in:", lesson.id, q.q);
    }
}
