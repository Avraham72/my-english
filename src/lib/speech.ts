// Speaking English with the phone's own voice (free, no internet once the voice is on the phone).
// On iPhone it only speaks after a tap - so call speak() from a click handler.

let voice: SpeechSynthesisVoice | null = null;

function pickVoice(): SpeechSynthesisVoice | null {
  if (!("speechSynthesis" in window)) return null;
  const voices = speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === "en-US" && /samantha|google us|female/i.test(v.name)) ??
    voices.find((v) => v.lang === "en-US") ??
    voices.find((v) => v.lang.startsWith("en")) ??
    null
  );
}

if ("speechSynthesis" in window) {
  voice = pickVoice();
  speechSynthesis.addEventListener?.("voiceschanged", () => (voice = pickVoice()));
}

export const canSpeak = "speechSynthesis" in window;

export function speak(text: string, slow = false) {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  if (voice) u.voice = voice;
  u.rate = slow ? 0.6 : 0.85;
  speechSynthesis.speak(u);
}
