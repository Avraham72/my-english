import type { Level } from "./types";

export const level3: Level = {
  id: "l3",
  title: "רמה 3 - משפטים קצרים",
  subtitle: "משפטים ראשונים: I like, I have, This is",
  color: "#8a5cff",
  lessons: [
    {
      id: "numbers-6-12", kind: "words", title: "מספרים 6-12", pic: "🔟",
      words: [
        { en: "six", he: "שש", pic: "6️⃣" },
        { en: "seven", he: "שבע", pic: "7️⃣" },
        { en: "eight", he: "שמונה", pic: "8️⃣" },
        { en: "nine", he: "תשע", pic: "9️⃣" },
        { en: "ten", he: "עשר", pic: "🔟" },
        { en: "eleven", he: "אחת-עשרה", pic: "11" },
        { en: "twelve", he: "שתים-עשרה", pic: "12" },
      ],
    },
    {
      id: "i-like", kind: "words", title: "I like / I have", pic: "❤️",
      words: [
        { en: "I like apples.", he: "אני אוהב/ת תפוחים.", pic: "🍎" },
        { en: "I like dogs.", he: "אני אוהב/ת כלבים.", pic: "🐶" },
        { en: "I don't like rain.", he: "אני לא אוהב/ת גשם.", pic: "🌧️" },
        { en: "I have a cat.", he: "יש לי חתול.", pic: "🐱" },
        { en: "I have a ball.", he: "יש לי כדור.", pic: "⚽" },
        { en: "I have two brothers.", he: "יש לי שני אחים.", pic: "👦" },
      ],
    },
    {
      id: "this-is", kind: "words", title: "This is", pic: "👉",
      words: [
        { en: "This is my mom.", he: "זאת אמא שלי.", pic: "👩" },
        { en: "This is my dog.", he: "זה הכלב שלי.", pic: "🐶" },
        { en: "This is a big house.", he: "זה בית גדול.", pic: "🏠" },
        { en: "This is a red apple.", he: "זה תפוח אדום.", pic: "🍎" },
        { en: "This is my bed.", he: "זאת המיטה שלי.", pic: "🛏️" },
        { en: "This is a yellow car.", he: "זאת מכונית צהובה.", pic: "🚕" },
      ],
    },
    {
      id: "order-3", kind: "order", title: "לסדר משפט", pic: "🧩",
      sentences: [
        { en: "I like pizza", he: "אני אוהב/ת פיצה", pic: "🍕" },
        { en: "This is my cat", he: "זה החתול שלי", pic: "🐱" },
        { en: "I have two dogs", he: "יש לי שני כלבים", pic: "🐕" },
        { en: "The sun is hot", he: "השמש חמה", pic: "☀️" },
        { en: "My mom is happy", he: "אמא שלי שמחה", pic: "😊" },
      ],
    },
  ],
};
