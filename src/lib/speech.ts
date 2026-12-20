// Speaking with the phone's own voices (free, no internet once the voice is on the phone).
// On iPhone speech only starts from a tap - so call these from a click handler (or right after one).

const ok = typeof window !== "undefined" && "speechSynthesis" in window;
let en: SpeechSynthesisVoice | null = null;
let he: SpeechSynthesisVoice | null = null;

function pickVoices() {
  const voices = speechSynthesis.getVoices();
  en =
    voices.find((v) => v.lang === "en-US" && /samantha|google us|female/i.test(v.name)) ??
    voices.find((v) => v.lang === "en-US") ??
    voices.find((v) => v.lang.startsWith("en")) ??
    null;
  he = voices.find((v) => v.lang.startsWith("he") || v.lang.startsWith("iw")) ?? null;
}

if (ok) {
  pickVoices();
  speechSynthesis.addEventListener?.("voiceschanged", pickVoices);
}

export const canSpeak = ok;

type Opts = { slow?: boolean; queue?: boolean };

function say(text: string, lang: string, voice: SpeechSynthesisVoice | null, rate: number, queue?: boolean) {
  if (!ok) return;
  if (!queue) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  if (voice) u.voice = voice;
  u.rate = rate;
  speechSynthesis.speak(u);
}

/** English. `queue` = after what is speaking now instead of cutting it. */
export function speak(text: string, opts: Opts = {}) {
  say(text, "en-US", en, opts.slow ? 0.6 : 0.85, opts.queue);
}

/** Hebrew instructions, for the little ones who don't read yet. Silent if the phone has no Hebrew voice. */
export function speakHe(text: string, opts: Opts = {}) {
  if (!ok || !he) return;
  say(text, "he-IL", he, 1, opts.queue);
}
