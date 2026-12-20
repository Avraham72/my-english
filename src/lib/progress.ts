// Stars per lesson for one profile, kept on the phone (localStorage). 0-3 stars per lesson.
import { LEVELS, type Level } from "../content/levels";
import type { Profile } from "./profiles";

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

export const deleteProgress = (profileId: string) => localStorage.removeItem(key(profileId));

/** Stars for a quiz result: all right = 3, 80% = 2, half = 1. */
export function starsFor(correct: number, total: number): number {
  const r = total ? correct / total : 0;
  return r === 1 ? 3 : r >= 0.8 ? 2 : r >= 0.5 ? 1 : 0;
}

export const levelStars = (level: Level, p: Progress) =>
  level.lessons.reduce((sum, l) => sum + (p[l.id] ?? 0), 0);

/** A level opens when it's at or below the profile's starting level, or the one before has 2/3 of its stars. */
export function levelOpen(index: number, p: Progress, profile: Profile): boolean {
  if (index <= profile.startLevel) return true;
  const prev = LEVELS[index - 1];
  return levelStars(prev, p) >= Math.ceil(prev.lessons.length * 3 * (2 / 3));
}

/** A lesson opens when the one before it has a star - or always, in a level below the starting level. */
export const lessonOpen = (levelIndex: number, lessonIndex: number, p: Progress, profile: Profile) =>
  levelIndex < profile.startLevel || lessonIndex === 0 ||
  (p[LEVELS[levelIndex].lessons[lessonIndex - 1].id] ?? 0) >= 1;
