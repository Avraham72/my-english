import type { Letter, Level } from "./types";

// The voice reads a lone "A" as the word "a" (uh), so every letter has its name spelled the way it sounds.
const L = (upper: string, name: string, en: string, he: string, pic: string, notFirst = false): Letter =>
  ({ upper, name, word: { en, he, pic }, notFirst });

export const level0: Level = {
  id: "l0",
  title: "רמה 0 - האותיות",
  subtitle: "מכירים את האותיות A-Z",
  color: "#ff5a8a",
  lessons: [
    {
      id: "letters-a-f", kind: "letters", title: "A - F", pic: "🍎",
      letters: [
        L("A", "ay", "apple", "תפוח", "🍎"),
        L("B", "bee", "ball", "כדור", "⚽"),
        L("C", "see", "cat", "חתול", "🐱"),
        L("D", "dee", "dog", "כלב", "🐶"),
        L("E", "ee", "egg", "ביצה", "🥚"),
        L("F", "eff", "fish", "דג", "🐟"),
      ],
    },
    {
      id: "letters-g-l", kind: "letters", title: "G - L", pic: "🦁",
      letters: [
        L("G", "jee", "girl", "ילדה", "👧"),
        L("H", "aitch", "hat", "כובע", "🎩"),
        L("I", "eye", "ice cream", "גלידה", "🍦"),
        L("J", "jay", "juice", "מיץ", "🧃"),
        L("K", "kay", "key", "מפתח", "🔑"),
        L("L", "el", "lion", "אריה", "🦁"),
      ],
    },
    {
      id: "letters-m-r", kind: "letters", title: "M - R", pic: "🌙",
      letters: [
        L("M", "em", "moon", "ירח", "🌙"),
        L("N", "en", "nose", "אף", "👃"),
        L("O", "oh", "orange", "תפוז", "🍊"),
        L("P", "pee", "pizza", "פיצה", "🍕"),
        L("Q", "kyoo", "queen", "מלכה", "👸"),
        L("R", "ar", "rabbit", "ארנב", "🐰"),
      ],
    },
    {
      id: "letters-s-z", kind: "letters", title: "S - Z", pic: "🦓",
      letters: [
        L("S", "ess", "sun", "שמש", "☀️"),
        L("T", "tee", "tree", "עץ", "🌳"),
        L("U", "you", "umbrella", "מטרייה", "☂️"),
        L("V", "vee", "violin", "כינור", "🎻"),
        L("W", "double you", "watch", "שעון", "⌚"),
        L("X", "ex", "fox", "שועל", "🦊", true),
        L("Y", "why", "yo-yo", "יו-יו", "🪀"),
        L("Z", "zee", "zebra", "זברה", "🦓"),
      ],
    },
  ],
};
