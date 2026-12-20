// The course content. Every word: the English word, its Hebrew meaning and a picture (an emoji for now).
// A lesson needs at least 4 words (the quiz shows 4 answers).

export type Word = { en: string; he: string; pic: string };
export type Lesson = { id: string; title: string; pic: string; words: Word[] };
export type Level = { id: string; title: string; subtitle: string; color: string; lessons: Lesson[] };

export const LEVELS: Level[] = [
  {
    id: "l1",
    title: "רמה 1 - מילים ראשונות",
    subtitle: "שומעים, רואים ומכירים",
    color: "#ff8a3d",
    lessons: [
      {
        id: "animals",
        title: "חיות",
        pic: "🐶",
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
        id: "colors",
        title: "צבעים",
        pic: "🎨",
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
        id: "numbers",
        title: "מספרים",
        pic: "🔢",
        words: [
          { en: "one", he: "אחת", pic: "1️⃣" },
          { en: "two", he: "שתיים", pic: "2️⃣" },
          { en: "three", he: "שלוש", pic: "3️⃣" },
          { en: "four", he: "ארבע", pic: "4️⃣" },
          { en: "five", he: "חמש", pic: "5️⃣" },
        ],
      },
      {
        id: "food",
        title: "אוכל",
        pic: "🍎",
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
  },
  {
    id: "l2",
    title: "רמה 2 - הבית והמשפחה",
    subtitle: "בקרוב",
    color: "#3d9bff",
    lessons: [],
  },
  {
    id: "l3",
    title: "רמה 3 - משפטים קצרים",
    subtitle: "בקרוב",
    color: "#8a5cff",
    lessons: [],
  },
];
