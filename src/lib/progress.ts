// Stars per lesson for one profile, kept on the phone (localStorage). 0-3 stars per lesson.
import type { Level } from "../content/levels";
import { deleteKnown } from "./wordlists";

const key = (profileId: string) => `my-english-p-${profileId}`;
export type Progress = Record<string, number>; // lesson id -> best stars

export function loadProgress(profileId: string): Progress {
  try {
    return JSON.parse(localStorage.getItem(key(profileId)) ?? "{}") as Progress;
  } catch {
    return {};
  }
}

export function saveStars(profileId: string, progress: Progress, lessonId: string, stars: number): Progress {
  const next = { ...progress, [lessonId]: Math.max(progress[lessonId] ?? 0, stars) };
  localStorage.setItem(key(profileId), JSON.stringify(next));
  return next;
}

export function deleteProgress(profileId: string) {
  localStorage.removeItem(key(profileId));
  deleteKnown(profileId);
}

/** Stars for a quiz result: all right = 3, 80% = 2, half = 1. */
export function starsFor(correct: number, total: number): number {
  const r = total ? correct / total : 0;
  return r === 1 ? 3 : r >= 0.8 ? 2 : r >= 0.5 ? 1 : 0;
}

export const levelStars = (level: Level, p: Progress) =>
  level.lessons.reduce((sum, l) => sum + (p[l.id] ?? 0), 0);
