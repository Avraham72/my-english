import type { Letter, Level } from "./types";

// How a letter is spoken: a lone "A" is read as the word "a" (uh), and spellings like "ay" came out as "I" -
// "the letter A" makes every voice say the letter's name.
const L = (upper: string, en: string, he: string, pic: string, notFirst = false): Letter =>
  ({ upper, name: `the letter ${upper}`, word: { en, he, pic }, notFirst });

export const level0: Level = {
  id: "l0",
  title: "רמה 0 - האותיות",
  subtitle: "מכירים את האותיות A-Z",
  color: "#ff5a8a",
  lessons: [
    {
      id: "letters-a-f", kind: "letters", title: "A - F", pic: "🍎",
      letters: [
        L("A", "apple", "תפוח", "🍎"),
        L("B", "ball", "כדור", "⚽"),
        L("C", "cat", "חתול", "🐱"),
        L("D", "dog", "כלב", "🐶"),
        L("E", "egg", "ביצה", "🥚"),
        L("F", "fish", "דג", "🐟"),
      ],
    },
    {
      id: "letters-g-l", kind: "letters", title: "G - L", pic: "🦁",
      letters: [
        L("G", "girl", "ילדה", "👧"),
        L("H", "hat", "כובע", "🎩"),
        L("I", "ice cream", "גלידה", "🍦"),
        L("J", "juice", "מיץ", "🧃"),
        L("K", "key", "מפתח", "🔑"),
        L("L", "lion", "אריה", "🦁"),
      ],
    },
    {
      id: "letters-m-r", kind: "letters", title: "M - R", pic: "🌙",
      letters: [
        L("M", "moon", "ירח", "🌙"),
        L("N", "nose", "אף", "👃"),
        L("O", "orange", "תפוז", "🍊"),
        L("P", "pizza", "פיצה", "🍕"),
        L("Q", "queen", "מלכה", "👸"),
        L("R", "rabbit", "ארנב", "🐰"),
      ],
    },
    {
      id: "letters-s-z", kind: "letters", title: "S - Z", pic: "🦓",
      letters: [
        L("S", "sun", "שמש", "☀️"),
        L("T", "tree", "עץ", "🌳"),
        L("U", "umbrella", "מטרייה", "☂️"),
        L("V", "violin", "כינור", "🎻"),
        L("W", "watch", "שעון", "⌚"),
        L("X", "fox", "שועל", "🦊", true),
        L("Y", "yo-yo", "יו-יו", "🪀"),
        L("Z", "zebra", "זברה", "🦓"),
      ],
    },
  ],
};
