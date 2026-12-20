// Songs the family adds on the phone: kept in localStorage on this phone only (never in the repo - their lyrics
// usually have copyright). Shared by all the children on the phone; stars are per child like any lesson.
import { BUILTIN_SONGS, type SongLesson } from "../content/songs";
import { newId } from "./profiles";

const KEY = "my-english-songs";

export function loadMySongs(): SongLesson[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as SongLesson[];
  } catch {
    return [];
  }
}

export function saveMySongs(list: SongLesson[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export const allSongs = (mine: SongLesson[]) => [...mine, ...BUILTIN_SONGS];
export const isMine = (song: SongLesson) => song.id.startsWith("song-u-");
export const newSongId = () => "song-u-" + newId();

/** The YouTube video id from a link (youtube.com/watch?v=, youtu.be/, /shorts/, /embed/), or null. */
export function youtubeId(link?: string): string | null {
  if (!link) return null;
  const m = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/.exec(link);
  return m ? m[1] : null;
}

/** Builds a song from what was typed: the lyrics and the translation line by line, words as "word = תרגום". */
export function songFromForm(f: { id: string; title: string; youtube: string; lyrics: string; translation: string; words: string }): SongLesson {
  const he = f.translation.split(/\r?\n/);
  const lines = f.lyrics.split(/\r?\n/)
    .map((en, i) => ({ en: en.trim(), he: (he[i] ?? "").trim() || undefined }))
    .filter((l) => l.en);
  const words = f.words.split(/\r?\n/)
    .map((row) => row.split(/\s*=\s*|\s+[-–]\s+/)) // "word = תרגום" or "word - תרגום" (a hyphen inside a word stays)
    .filter((p) => p[0]?.trim())
    .map(([en, ...rest]) => ({ en: en.trim(), he: rest.join(" - ").trim() }));
  return { id: f.id, kind: "song", title: f.title.trim() || "שיר חדש", pic: "🎵", youtube: f.youtube.trim() || undefined, lines, words };
}

/** The form fields back from a song, to edit it. */
export const formFromSong = (s: SongLesson) => ({
  id: s.id,
  title: s.title,
  youtube: s.youtube ?? "",
  lyrics: s.lines.map((l) => l.en).join("\n"),
  translation: s.lines.map((l) => l.he ?? "").join("\n"),
  words: s.words.map((w) => (w.he ? `${w.en} = ${w.he}` : w.en)).join("\n"),
});
