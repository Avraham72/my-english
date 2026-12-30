// Finding a song from its YouTube link: the video's title (YouTube's oEmbed), then the lyrics from LRCLIB
// (a free lyrics site, lrclib.net; no key). Both allow calls from the app. The lyrics are saved on this phone only.
import { LEVELS } from "../content/levels";
import { BUILTIN_SONGS } from "../content/songs";
import { bare } from "./quiz";

export type FoundSong = { title: string; artist: string; lyrics: string };

/** The video's title and channel from its link, or null (no internet, or not a video). */
async function videoInfo(link: string): Promise<{ title: string; author: string } | null> {
  const urls = [
    `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(link)}`,
    `https://noembed.com/embed?url=${encodeURIComponent(link)}`,
  ];
  for (const url of urls) {
    try {
      const r = await fetch(url);
      if (!r.ok) continue;
      const j = (await r.json()) as { title?: string; author_name?: string };
      if (j.title) return { title: j.title, author: j.author_name ?? "" };
    } catch { /* try the next one */ }
  }
  return null;
}

/** "Justin Bieber - Baby ft. Ludacris (Official Music Video)" → { artist: "Justin Bieber", track: "Baby" }. */
export function splitTitle(title: string, channel: string): { artist: string; track: string } {
  let t = title
    .replace(/[([{][^)\]}]*[)\]}]/g, " ") // (Official Video), [Lyrics]...
    .replace(/\b(official|music|lyric|lyrics|video|audio|hd|4k|mv)\b/gi, " ")
    .replace(/\s+(ft|feat|featuring)\.?\s.*$/i, "")
    .replace(/\|.*$/, "");
  t = t.replace(/[^\p{L}\p{N}'&\-–—:, ]/gu, " ").replace(/\s+/g, " ").trim();
  const parts = t.split(/\s[-–—:]\s/);
  if (parts.length >= 2) return { artist: parts[0].trim(), track: parts.slice(1).join(" ").trim() };
  const artist = channel.replace(/VEVO$/i, "").replace(/\s*-\s*Topic$/i, "").replace(/official/i, "").trim();
  return { artist, track: t };
}

type LrcHit = { trackName: string; artistName: string; plainLyrics: string | null; instrumental: boolean };

async function lrclib(params: Record<string, string>): Promise<LrcHit[]> {
  try {
    const r = await fetch("https://lrclib.net/api/search?" + new URLSearchParams(params));
    return r.ok ? ((await r.json()) as LrcHit[]) : [];
  } catch {
    return [];
  }
}

/** The song from a YouTube link: its name and lyrics, or a reason it wasn't found. */
export async function findSong(link: string): Promise<{ ok: true; song: FoundSong } | { ok: false; title?: string; reason: string }> {
  const info = await videoInfo(link);
  if (!info) return { ok: false, reason: "לא הצלחתי לקרוא את הסרטון. בודקים שיש אינטרנט ושהקישור נכון." };
  const { artist, track } = splitTitle(info.title, info.author);
  const name = artist ? `${artist} - ${track}` : track;
  const hits = [
    ...(artist ? await lrclib({ track_name: track, artist_name: artist }) : []),
    ...(await lrclib({ q: `${artist} ${track}`.trim() })),
  ];
  const hit = hits.find((h) => !h.instrumental && h.plainLyrics?.trim());
  if (!hit) return { ok: false, title: name, reason: `מצאתי את הסרטון "${name}", אבל לא את המילים שלו. אפשר לחפש אותן בגוגל ולהדביק.` };
  const lyrics = hit.plainLyrics!.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join("\n");
  return { ok: true, song: { title: `${hit.artistName} - ${hit.trackName}`, artist: hit.artistName, lyrics } };
}

// ---------- picking the words to learn from the lyrics ----------
const STOP = new Set(("the a an and or but so to of in on at for with from by is am are was were be been being it its " +
  "i me my you your he him his she her we us our they them their this that these those there here what who how when " +
  "where why not no yes do does did don't can can't will won't just all got get gonna wanna gotta yeah oh ooh ah hey " +
  "baby like know i'm you're it's that's let's i'll i've i'd we're they're ain't uh na la da").split(" "));

/** Every English word the app already knows, with its Hebrew (from the levels and the built-in songs). */
export function dictionary(): Map<string, string> {
  const d = new Map<string, string>();
  const add = (en: string, he: string) => {
    const k = en.toLowerCase();
    if (!k.includes(" ") && !d.has(k)) d.set(k, he);
  };
  for (const level of LEVELS)
    for (const l of level.lessons) {
      if (l.kind === "words") l.words.forEach((w) => add(w.en, w.he));
      if (l.kind === "letters") l.letters.forEach((x) => add(x.word.en, x.word.he));
    }
  for (const s of BUILTIN_SONGS) s.words.forEach((w) => add(w.en, w.he));
  return d;
}

/** Up to 10 words worth learning from the lyrics: the ones that repeat, the ones with a known translation first. */
export function pickWords(lyrics: string, max = 10): { en: string; he: string }[] {
  const dict = dictionary();
  const count = new Map<string, number>();
  for (const w of lyrics.split(/\s+/).map(bare).map((w) => w.toLowerCase()))
    if (w.length >= 3 && !STOP.has(w) && /^[a-z]+$/.test(w)) count.set(w, (count.get(w) ?? 0) + 1);
  const score = (w: string) => (count.get(w) ?? 0) + (dict.has(w) ? 100 : 0);
  return [...count.keys()].sort((a, b) => score(b) - score(a)).slice(0, max).map((en) => ({ en, he: dict.get(en) ?? "" }));
}
