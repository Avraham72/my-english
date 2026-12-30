// Turns any text (typed, pasted, from a file or read from a picture) into words with their Hebrew.
// It goes by the alphabet, not by a fixed format: "dog = כלב", "dog כלב", "1. כלב - dog", a table row, or two
// columns that came out one after the other.
import type { ListWord } from "./wordlists";

type Run = { he: boolean; text: string };

const isHe = (c: string) => /[\u0590-\u05FF\uFB1D-\uFB4F]/.test(c);
const isEn = (c: string) => /[A-Za-z\u00C0-\u024F]/.test(c);

function clean(s: string): string {
  let t = s
    .replace(/\((?:n|v|adj|adv|prep|conj|pron|noun|verb|adjective|adverb)\.?\)/gi, " ") // the part of speech
    .replace(/[|_•*=<>[\]{}"“”]+/g, " ").replace(/\s+/g, " ")
    .replace(/^[\s\d.,:;\-–—)/]+|[\s\d.,:;\-–—(/]+$/g, "");
  if (t.split("(").length !== t.split(")").length) t = t.replace(/[()]/g, "").trim();
  return t;
}

/** The English and Hebrew parts of a piece of text, in order. */
function runs(text: string): Run[] {
  const out: Run[] = [];
  let lead = "";
  for (const c of text) {
    const he = isHe(c);
    const last = out[out.length - 1];
    if (!he && !isEn(c)) { if (last) last.text += c; else lead += c; }
    else if (last && last.he === he) last.text += c;
    else { out.push({ he, text: (last ? "" : lead) + c }); }
  }
  return out.map((r) => ({ he: r.he, text: clean(r.text) })).filter((r) => r.text);
}

/** `ocr` = read from a picture, where a short Hebrew word sometimes comes out as English letters. */
export function parseWords(raw: string, ocr = false): ListWord[] {
  const text = raw.normalize("NFC").replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "").replace(/\u00A0/g, " ");
  // the columns of each line: a tab, a table line, a wide gap, or a separator with spaces around it
  const lines = text.split(/\r?\n/)
    .map((l) => l.split(/\t|\||;|\s{3,}|\s[-–—=:]+\s|=/).flatMap(runs))
    .filter((l) => l.length);
  const both = lines.filter((l) => l.some((r) => r.he) && l.some((r) => !r.he)).length;
  const bilingual = both * 2 >= lines.length;

  const words: ListWord[] = [];
  // lines in one language only, kept as blocks to match a block of English with a block of Hebrew
  let blocks: { he: boolean; items: string[] }[] = [];
  const flush = () => {
    const en = blocks.filter((b) => !b.he), he = blocks.filter((b) => b.he);
    const heFirst = blocks.length > 0 && blocks[0].he && !blocks[blocks.length - 1].he;
    const first = heFirst ? he : en, second = heFirst ? en : he;
    if (en.length && en.length === he.length && first.every((b, i) => b.items.length === second[i].items.length))
      en.forEach((b, i) => b.items.forEach((w, j) => words.push({ en: w, he: he[i].items[j] })));
    else blocks.forEach((b) => b.items.forEach((t) => words.push(b.he ? { en: "", he: t } : { en: t, he: "" })));
    blocks = [];
  };
  const single = (r: Run) => {
    const last = blocks[blocks.length - 1];
    if (last && last.he === r.he) last.items.push(r.text);
    else blocks.push({ he: r.he, items: [r.text] });
  };

  for (const line of lines) {
    if (line.every((r) => r.he)) { single({ he: true, text: line.map((r) => r.text).join(" ") }); continue; }
    if (line.every((r) => !r.he)) {
      // in a list with translations, a second English column of a picture is Hebrew that was misread
      if (ocr && bilingual && line.length > 1) { flush(); words.push({ en: line[0].text, he: "" }); }
      else line.flatMap((r) => r.text.split(/\s*,\s*/)).filter(Boolean).forEach((t) => single({ he: false, text: t }));
      continue;
    }
    flush();
    // neighbours in the same language are one part ("מזג   אוויר"), then they go in pairs
    const parts: Run[] = [];
    for (const r of line) {
      const last = parts[parts.length - 1];
      if (last && last.he === r.he) last.text += " " + r.text;
      else parts.push({ ...r });
    }
    for (let i = 0; i < parts.length; i += 2) {
      const [a, b] = [parts[i], parts[i + 1]];
      if (!b) words.push(a.he ? { en: "", he: a.text } : { en: a.text, he: "" });
      else words.push(a.he ? { en: b.text, he: a.text } : { en: a.text, he: b.text });
    }
  }
  flush();
  // stray letters are noise from the picture (a shadow, the edge of the page), not words
  const noise = (he: string) => he.length < 2 || he.split(" ").filter((t) => t.length === 1).length >= 2;
  return words.filter((w) => !ocr || (w.en ? w.en.length > 1 || /^[AI]$/.test(w.en) : !noise(w.he)));
}
