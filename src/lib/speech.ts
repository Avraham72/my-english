// Speaking with the phone's own voices (free, no internet once the voice is on the phone).
// On iPhone speech only starts from a tap - so call these from a click handler (or right after one).
//
// Android Chrome traps:
// - speechSynthesis.cancel() right before speak() drops the new speech: so cancel only when something is
//   speaking, and speak a moment later.
// - it can be left "paused": resume() before speaking.
// - voices may report their language as "en_US": compare with "_" turned into "-".
// If speech never starts (no speech engine / voice on the phone, or it's muted), the app shows a notice.

const ok = typeof window !== "undefined" && "speechSynthesis" in window;
let en: SpeechSynthesisVoice | null = null;
let he: SpeechSynthesisVoice | null = null;

const langOf = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase();

function pickVoices() {
  const voices = speechSynthesis.getVoices();
  en =
    voices.find((v) => langOf(v) === "en-us" && /samantha|google us|female/i.test(v.name)) ??
    voices.find((v) => langOf(v) === "en-us") ??
    voices.find((v) => langOf(v).startsWith("en")) ??
    null;
  he = voices.find((v) => langOf(v).startsWith("he") || langOf(v).startsWith("iw")) ?? null;
}

if (ok) {
  pickVoices();
  speechSynthesis.addEventListener?.("voiceschanged", pickVoices);
}

// iPhone traps:
// - with the ring/silent switch on "silent", Safari mutes web sound (speech too) unless the page's audio session is
//   "playback": set navigator.audioSession (iOS 17+), and on the first tap also play a silent <audio>, which does the
//   same on older iOS.
// - speech must first start inside a tap: on the first tap speak an empty utterance right away (not after a timeout).
// - utterances that get garbage-collected never fire onend: keep a reference until they end.
const isIos = typeof navigator !== "undefined" &&
  (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
const keep = new Set<SpeechSynthesisUtterance>();

function silentWav() {
  // 0.1 s of silence, 8 kHz mono 8-bit
  const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
  const s = (o: number, t: string) => [...t].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
  s(0, "RIFF"); v.setUint32(4, 36 + n, true); s(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true);
  v.setUint16(34, 8, true); s(36, "data"); v.setUint32(40, n, true); b.fill(128, 44);
  let bin = ""; b.forEach((x) => (bin += String.fromCharCode(x)));
  return "data:audio/wav;base64," + btoa(bin);
}

if (ok && isIos) {
  try {
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";
  } catch { /* older iOS */ }
  let unlocked = false;
  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    try {
      const a = new Audio(silentWav());
      a.setAttribute("playsinline", "");
      void a.play().catch(() => {});
    } catch { /* no audio element */ }
    if (!speechSynthesis.speaking) {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      speechSynthesis.speak(u);
    }
    ["touchend", "click"].forEach((t) => document.removeEventListener(t, unlock, true));
  };
  ["touchend", "click"].forEach((t) => document.addEventListener(t, unlock, true));
}

export const canSpeak = ok;

// ---- whether speech works on this phone: "unknown" until something is spoken ----
export type SpeechStatus = "unknown" | "ok" | "silent";
let status: SpeechStatus = ok ? "unknown" : "silent";
let heard = false;
const listeners = new Set<(s: SpeechStatus) => void>();
function report(s: SpeechStatus) {
  if (s === status) return;
  status = s;
  listeners.forEach((fn) => fn(s));
}
export const speechStatus = () => status;
export function onSpeechStatus(fn: (s: SpeechStatus) => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** `onDone(stopped)`: once, when this speech ends; stopped = cut off (stop, or other speech) instead of finishing. */
type Opts = { slow?: boolean; queue?: boolean; onDone?: (stopped: boolean) => void };

// the speech that is playing now, so stopping it can tell its onDone that it was cut off
type Current = { stopped: boolean; finish: (stopped: boolean) => void };
let current: Current | null = null;
let watchdog: ReturnType<typeof setTimeout> | undefined;

function say(text: string, lang: string, voice: SpeechSynthesisVoice | null, rate: number, queue?: boolean, onDone?: Opts["onDone"]) {
  if (!ok) { onDone?.(true); return report("silent"); }
  let called = false;
  const me: Current = {
    stopped: false,
    finish: (stopped) => { if (called) return; called = true; onDone?.(stopped || me.stopped); },
  };
  if (!queue && current) current.stopped = true; // the one playing is about to be cut off
  current = me;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  if (voice) u.voice = voice;
  u.rate = rate;
  u.onstart = () => { heard = true; clearTimeout(watchdog); report("ok"); };
  keep.add(u);
  u.onend = () => { keep.delete(u); me.finish(false); };
  u.onerror = (e) => {
    keep.delete(u);
    if (e.error !== "interrupted" && e.error !== "canceled") report("silent");
    me.finish(true);
  };
  const go = () => { speechSynthesis.resume(); speechSynthesis.speak(u); };
  if (!queue && (speechSynthesis.speaking || speechSynthesis.pending)) {
    speechSynthesis.cancel();
    // Android drops speech said right after cancel; iPhone drops speech said outside the tap - so wait only on Android
    if (isIos) go(); else setTimeout(go, 80);
  } else go();
  watchSpeaking();
  if (!heard) {
    clearTimeout(watchdog);
    watchdog = setTimeout(() => { if (!heard) report("silent"); }, 3000);
  }
}

/** English. `queue` = after what is speaking now instead of cutting it. */
export function speak(text: string, opts: Opts = {}) {
  say(text, "en-US", en, opts.slow ? 0.6 : 0.85, opts.queue, opts.onDone);
}

/** Hebrew instructions, for the little ones who don't read yet. Silent if the phone has no Hebrew voice. */
export function speakHe(text: string, opts: Opts = {}) {
  if (!ok || !he) return;
  say(text, "he-IL", he, 1, opts.queue);
}

// ---- whether something is being spoken now, for the stop button (onend is unreliable on Android: so also poll) ----
let active = false;
const activeListeners = new Set<(on: boolean) => void>();
let poll: ReturnType<typeof setInterval> | undefined;
function setActive(on: boolean) {
  if (on === active) return;
  active = on;
  activeListeners.forEach((fn) => fn(on));
}
export const isSpeaking = () => active;
export function onSpeaking(fn: (on: boolean) => void) {
  activeListeners.add(fn);
  return () => void activeListeners.delete(fn);
}
function watchSpeaking() {
  setActive(true);
  clearInterval(poll);
  const since = Date.now();
  poll = setInterval(() => {
    // a moment of grace: speak() starts 80 ms late after a cancel
    if (Date.now() - since > 400 && !speechSynthesis.speaking && !speechSynthesis.pending) {
      clearInterval(poll);
      setActive(false);
      current?.finish(false);
    }
  }, 250);
}

/** Stops whatever is being read, in the middle. */
export function stopSpeaking() {
  if (current) { current.stopped = true; current.finish(true); }
  if (ok) speechSynthesis.cancel();
  clearInterval(poll);
  setActive(false);
}
