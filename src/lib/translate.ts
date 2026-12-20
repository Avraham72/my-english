// Automatic Hebrew for song lines: MyMemory (api.mymemory.translated.net) - free, no key, about 5,000 characters a day
// per phone. A machine translation: good enough to understand, worth a look. Repeated lines (a chorus) are sent once.

const API = "https://api.mymemory.translated.net/get";
const MAX = 450; // the service takes up to 500 bytes a request

async function ask(text: string): Promise<string | null> {
  try {
    const r = await fetch(`${API}?langpair=en|he&q=${encodeURIComponent(text)}`);
    if (!r.ok) return null;
    const j = (await r.json()) as { responseStatus?: number | string; responseData?: { translatedText?: string }; quotaFinished?: boolean };
    if (Number(j.responseStatus) !== 200 || j.quotaFinished) return null;
    const t = j.responseData?.translatedText ?? "";
    return /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(t) ? null : t;
  } catch {
    return null;
  }
}

/** The Hebrew of each line, in the same order ("" where it failed); null = nothing could be translated. */
export async function translateLines(lines: string[], onProgress?: (done: number, all: number) => void): Promise<string[] | null> {
  const unique = [...new Set(lines.map((l) => l.trim()).filter(Boolean))];
  const he = new Map<string, string>();

  // batches of whole lines joined by newlines (the service keeps them)
  const batches: string[][] = [];
  for (const l of unique) {
    const last = batches[batches.length - 1];
    if (last && [...last, l].join("\n").length <= MAX) last.push(l);
    else batches.push([l.slice(0, MAX)]);
  }

  let done = 0;
  for (const batch of batches) {
    const out = await ask(batch.join("\n"));
    const parts = out?.split(/\r?\n/);
    if (parts && parts.length === batch.length) batch.forEach((l, i) => he.set(l, parts[i].trim()));
    else // the lines didn't come back one for one: one at a time
      for (const l of batch) {
        const t = await ask(l);
        if (t) he.set(l, t.trim());
      }
    done += batch.length;
    onProgress?.(done, unique.length);
  }
  if (he.size === 0) return null;
  return lines.map((l) => he.get(l.trim()) ?? "");
}
