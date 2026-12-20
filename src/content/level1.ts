import type { Level } from "./types";

export const level1: Level = {
  id: "l1",
  title: "רמה 1 - מילים ראשונות",
  subtitle: "חיות, צבעים, מספרים ואוכל",
  color: "#ff8a3d",
  lessons: [
    {
      id: "animals", kind: "words", title: "חיות", pic: "🐶",
      words: [
        { en: "dog", he: "כלב", pic: "🐶" },
        { en: "cat", he: "חתול", pic: "🐱" },
        { en: "fish", he: "דג", pic: "🐟" },
        { en: "bird", he: "ציפור", pic: "🐦" },
        { en: "horse", he: "סוס", pic: "🐴" },
        { en: "cow", he: "פרה", pic: "🐮" },
      ],
    },
    {
      id: "colors", kind: "words", title: "צבעים", pic: "🎨",
      words: [
        { en: "red", he: "אדום", pic: "🟥" },
        { en: "blue", he: "כחול", pic: "🟦" },
        { en: "green", he: "ירוק", pic: "🟩" },
        { en: "yellow", he: "צהוב", pic: "🟨" },
        { en: "black", he: "שחור", pic: "⬛" },
        { en: "white", he: "לבן", pic: "⬜" },
      ],
    },
    {
      id: "numbers", kind: "words", title: "מספרים 1-5", pic: "🔢",
      words: [
        { en: "one", he: "אחת", pic: "1️⃣" },
        { en: "two", he: "שתיים", pic: "2️⃣" },
        { en: "three", he: "שלוש", pic: "3️⃣" },
        { en: "four", he: "ארבע", pic: "4️⃣" },
        { en: "five", he: "חמש", pic: "5️⃣" },
      ],
    },
    {
      id: "food", kind: "words", title: "אוכל", pic: "🍎",
      words: [
        { en: "apple", he: "תפוח", pic: "🍎" },
        { en: "banana", he: "בננה", pic: "🍌" },
        { en: "bread", he: "לחם", pic: "🍞" },
        { en: "milk", he: "חלב", pic: "🥛" },
        { en: "water", he: "מים", pic: "💧" },
        { en: "pizza", he: "פיצה", pic: "🍕" },
      ],
    },
  ],
};
