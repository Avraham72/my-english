import type { Level } from "./types";

export const level4: Level = {
  id: "l4",
  title: "רמה 4 - פעלים ופעולות",
  subtitle: "פעלים, מה אני יודע/ת לעשות, וסדר היום",
  color: "#2fbf71",
  lessons: [
    {
      id: "verbs", kind: "words", title: "פעלים", pic: "🏃",
      words: [
        { en: "run", he: "לרוץ", pic: "🏃" },
        { en: "eat", he: "לאכול", pic: "🍽️" },
        { en: "sleep", he: "לישון", pic: "😴" },
        { en: "drink", he: "לשתות", pic: "🥤" },
        { en: "read", he: "לקרוא", pic: "📖" },
        { en: "write", he: "לכתוב", pic: "✍️" },
        { en: "swim", he: "לשחות", pic: "🏊" },
        { en: "sing", he: "לשיר", pic: "🎤" },
      ],
    },
    {
      id: "i-can", kind: "words", title: "I can", pic: "💪",
      words: [
        { en: "I can swim.", he: "אני יודע/ת לשחות.", pic: "🏊" },
        { en: "I can't fly.", he: "אני לא יכול/ה לעוף.", pic: "🕊️" },
        { en: "Can you jump?", he: "את/ה יכול/ה לקפוץ?", pic: "🦘" },
        { en: "She can read.", he: "היא יודעת לקרוא.", pic: "📖" },
        { en: "He can run fast.", he: "הוא יכול לרוץ מהר.", pic: "🏃" },
        { en: "We can play together.", he: "אנחנו יכולים לשחק ביחד.", pic: "🤝" },
      ],
    },
    {
      id: "my-day", kind: "words", title: "היום שלי", pic: "⏰",
      words: [
        { en: "I wake up.", he: "אני מתעורר/ת.", pic: "⏰" },
        { en: "I brush my teeth.", he: "אני מצחצח/ת שיניים.", pic: "🪥" },
        { en: "I eat breakfast.", he: "אני אוכל/ת ארוחת בוקר.", pic: "🥣" },
        { en: "I go to school.", he: "אני הולך/ת לבית הספר.", pic: "🏫" },
        { en: "I do my homework.", he: "אני מכין/ה שיעורי בית.", pic: "📝" },
        { en: "I go to bed.", he: "אני הולך/ת לישון.", pic: "🛏️" },
      ],
    },
    {
      id: "order-4", kind: "order", title: "לסדר משפט", pic: "🧩",
      sentences: [
        { en: "I eat breakfast every day", he: "אני אוכל/ת ארוחת בוקר כל יום", pic: "🥣" },
        { en: "She can swim very well", he: "היא יודעת לשחות טוב מאוד", pic: "🏊‍♀️" },
        { en: "We play in the park", he: "אנחנו משחקים בפארק", pic: "🌳" },
        { en: "He goes to school by bus", he: "הוא נוסע לבית הספר באוטובוס", pic: "🚌" },
        { en: "They are reading books", he: "הם קוראים ספרים", pic: "📚" },
      ],
    },
  ],
};
