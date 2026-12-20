import type { Level } from "./types";

export const level5: Level = {
  id: "l5",
  title: "רמה 5 - שיחות קטנות",
  subtitle: "מה עונים? היכרות, חנות, מסעדה, בית ספר",
  color: "#ffb300",
  lessons: [
    {
      id: "hello", kind: "dialog", title: "היכרות", pic: "👋",
      lines: [
        { q: "Hello! How are you?", qHe: "שלום! מה שלומך?", a: "I'm fine, thank you.", aHe: "אני בסדר, תודה.", pic: "👋" },
        { q: "What's your name?", qHe: "איך קוראים לך?", a: "My name is Dan.", aHe: "קוראים לי דן.", pic: "🙂" },
        { q: "How old are you?", qHe: "בן כמה אתה?", a: "I am eight years old.", aHe: "אני בן שמונה.", pic: "🎂" },
        { q: "Where are you from?", qHe: "מאיפה אתה?", a: "I'm from Israel.", aHe: "אני מישראל.", pic: "🌍" },
        { q: "Nice to meet you!", qHe: "נעים להכיר!", a: "Nice to meet you too!", aHe: "גם לי נעים להכיר!", pic: "🤝" },
        { q: "Goodbye!", qHe: "להתראות!", a: "See you tomorrow!", aHe: "נתראה מחר!", pic: "👋" },
      ],
    },
    {
      id: "shop", kind: "dialog", title: "בחנות", pic: "🛍️",
      lines: [
        { q: "Can I help you?", qHe: "אפשר לעזור לך?", a: "Yes, I'm looking for a T-shirt.", aHe: "כן, אני מחפש חולצה.", pic: "👕" },
        { q: "What color do you want?", qHe: "איזה צבע אתה רוצה?", a: "Blue, please.", aHe: "כחול, בבקשה.", pic: "🟦" },
        { q: "What size are you?", qHe: "מה המידה שלך?", a: "I'm a medium.", aHe: "אני מידה M.", pic: "📏" },
        { q: "How much is it?", qHe: "כמה זה עולה?", a: "It's fifty shekels.", aHe: "זה עולה חמישים שקל.", pic: "💰" },
        { q: "Anything else?", qHe: "עוד משהו?", a: "No, thank you.", aHe: "לא, תודה.", pic: "🛍️" },
      ],
    },
    {
      id: "restaurant", kind: "dialog", title: "במסעדה", pic: "🍽️",
      lines: [
        { q: "What would you like to eat?", qHe: "מה תרצה לאכול?", a: "I'd like a pizza, please.", aHe: "אני רוצה פיצה, בבקשה.", pic: "🍕" },
        { q: "What would you like to drink?", qHe: "מה תרצה לשתות?", a: "Orange juice, please.", aHe: "מיץ תפוזים, בבקשה.", pic: "🧃" },
        { q: "Is everything OK?", qHe: "הכול בסדר?", a: "Yes, it's delicious!", aHe: "כן, זה טעים מאוד!", pic: "😋" },
        { q: "Would you like dessert?", qHe: "תרצה קינוח?", a: "Yes, ice cream, please.", aHe: "כן, גלידה בבקשה.", pic: "🍨" },
        { q: "Can I have the bill, please?", qHe: "אפשר את החשבון, בבקשה?", a: "Sure, here it is.", aHe: "בטח, הנה הוא.", pic: "🧾" },
      ],
    },
    {
      id: "school", kind: "dialog", title: "בבית הספר", pic: "🏫",
      lines: [
        { q: "What's your favorite subject?", qHe: "מה המקצוע האהוב עליך?", a: "I love math.", aHe: "אני אוהב חשבון.", pic: "➗" },
        { q: "Do you have homework?", qHe: "יש לך שיעורי בית?", a: "Yes, I have English homework.", aHe: "כן, יש לי שיעורי בית באנגלית.", pic: "📝" },
        { q: "Can I borrow a pencil?", qHe: "אפשר לשאול עיפרון?", a: "Sure, here you go.", aHe: "בטח, הנה.", pic: "✏️" },
        { q: "What time does school start?", qHe: "באיזו שעה מתחיל בית הספר?", a: "It starts at eight o'clock.", aHe: "הוא מתחיל בשמונה.", pic: "🕗" },
        { q: "Who is your teacher?", qHe: "מי המורה שלך?", a: "My teacher is Mrs. Cohen.", aHe: "המורה שלי היא גברת כהן.", pic: "👩‍🏫" },
      ],
    },
  ],
};
