import type { Secret } from "./auth";

// A profile per child, kept on this phone only (localStorage). Each has its own stars.

export type Profile = {
  id: string;
  name: string;
  avatar: string;
  /** Young = doesn't read yet: instructions are spoken in Hebrew and word quizzes are by ear only. */
  young: boolean;
  /** Levels below this one are open from the start (an older child doesn't go through the letters). */
  startLevel: number;
  /** The child's 4-digit code (hashed, src/lib/auth.ts). Profiles from before the codes have none until the parent sets one. */
  pin?: Secret;
};

const LIST = "my-english-profiles";
const CURRENT = "my-english-current";

export const AVATARS = ["🦁", "🐼", "🦊", "🐸", "🐵", "🦄", "🐯", "🐨", "🐙", "🦖", "🐬", "🚀"];

export function loadProfiles(): Profile[] {
  try {
    return JSON.parse(localStorage.getItem(LIST) ?? "[]") as Profile[];
  } catch {
    return [];
  }
}

export function saveProfiles(list: Profile[]) {
  localStorage.setItem(LIST, JSON.stringify(list));
}

export const loadCurrentId = () => localStorage.getItem(CURRENT);
export const saveCurrentId = (id: string | null) =>
  id ? localStorage.setItem(CURRENT, id) : localStorage.removeItem(CURRENT);

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
