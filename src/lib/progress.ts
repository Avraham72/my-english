// Stars per lesson, kept on the phone (localStorage). 0-3 stars per lesson.
import { LEVELS, type Level } from "../content/levels";

const KEY = "my-english-progress-v1";
export type Progress = Record<string, number>; // lesson id -> best stars

export function loadProgress(): Progress {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Progress;
  } catch {
    return {};
  }
}

export function saveStars(progress: Progress, lessonId: string, stars: number): Progress {
  const next = { ...progress, [lessonId]: Math.max(progress[lessonId] ?? 0, stars) };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

/** Stars for a quiz result: all right = 3, 80% = 2, half = 1. */
export function starsFor(correct: number, total: number): number {
  const r = correct / total;
  return r === 1 ? 3 : r >= 0.8 ? 2 : r >= 0.5 ? 1 : 0;
}

export const levelStars = (level: Level, p: Progress) =>
  level.lessons.reduce((sum, l) => sum + (p[l.id] ?? 0), 0);

/** A level opens when the one before it has at least 2/3 of its stars. */
export function levelOpen(index: number, p: Progress): boolean {
  if (index === 0) return true;
  const prev = LEVELS[index - 1];
  if (prev.lessons.length === 0) return false;
  return levelStars(prev, p) >= Math.ceil(prev.lessons.length * 3 * (2 / 3));
}

/** A lesson opens when the one before it has at least one star. */
export const lessonOpen = (level: Level, index: number, p: Progress) =>
  index === 0 || (p[level.lessons[index - 1].id] ?? 0) >= 1;
