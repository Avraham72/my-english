import type { Level } from "./types";

export const level7: Level = {
  id: "l7",
  title: "רמה 7 - מתקדמים",
  subtitle: "זמן עבר, פעלים מורכבים, השוואות וסיפור מדעי",
  color: "#e8453c",
  lessons: [
    {
      id: "past-tense", kind: "words", title: "זמן עבר", pic: "⏪",
      words: [
        { en: "Yesterday I went to the beach.", he: "אתמול הלכתי לים.", pic: "🏖️" },
        { en: "We watched a movie last night.", he: "צפינו בסרט אתמול בלילה.", pic: "🎬" },
        { en: "She bought a new bike.", he: "היא קנתה אופניים חדשים.", pic: "🚲" },
        { en: "They didn't come to the party.", he: "הם לא באו למסיבה.", pic: "🎉" },
        { en: "Did you finish your homework?", he: "סיימת את שיעורי הבית?", pic: "📝" },
        { en: "I was tired, so I went to bed early.", he: "הייתי עייף/ה, אז הלכתי לישון מוקדם.", pic: "😴" },
      ],
    },
    {
      id: "phrasal-verbs", kind: "words", title: "פעלים מורכבים", pic: "🔗",
      words: [
        { en: "give up", he: "לוותר", pic: "🏳️" },
        { en: "look after", he: "לשמור על, לטפל ב-", pic: "🍼" },
        { en: "find out", he: "לגלות", pic: "🔍" },
        { en: "take off", he: "להמריא", pic: "✈️" },
        { en: "turn on", he: "להדליק", pic: "💡" },
        { en: "put on", he: "ללבוש", pic: "🧥" },
        { en: "get up", he: "לקום (מהמיטה)", pic: "⏰" },
      ],
    },
    {
      id: "comparisons", kind: "words", title: "השוואות", pic: "⚖️",
      words: [
        { en: "An elephant is bigger than a dog.", he: "פיל גדול יותר מכלב.", pic: "🐘" },
        { en: "The cheetah is the fastest animal.", he: "הברדלס הוא החיה המהירה ביותר.", pic: "🐆" },
        { en: "Winter is colder than summer.", he: "החורף קר יותר מהקיץ.", pic: "❄️" },
        { en: "This book is more interesting than that one.", he: "הספר הזה מעניין יותר מההוא.", pic: "📚" },
        { en: "Everest is the highest mountain in the world.", he: "האוורסט הוא ההר הגבוה ביותר בעולם.", pic: "🏔️" },
        { en: "My bag is heavier than yours.", he: "התיק שלי כבד יותר משלך.", pic: "🎒" },
      ],
    },
    {
      id: "order-7", kind: "order", title: "לסדר משפט", pic: "🧩",
      sentences: [
        { en: "I have never been to London", he: "אף פעם לא הייתי בלונדון", pic: "💂" },
        { en: "If it rains we will stay at home", he: "אם ירד גשם, נישאר בבית", pic: "🌧️" },
        { en: "She has been learning English for two years", he: "היא לומדת אנגלית כבר שנתיים", pic: "📖" },
        { en: "The movie was better than the book", he: "הסרט היה טוב יותר מהספר", pic: "🎬" },
        { en: "We were playing outside when it started to rain", he: "שיחקנו בחוץ כשהתחיל לרדת גשם", pic: "⚽" },
      ],
    },
    {
      id: "plans", kind: "dialog", title: "לתכנן ביחד", pic: "📅",
      lines: [
        { q: "What are you doing this weekend?", qHe: "מה אתה עושה בסוף השבוע?", a: "I'm going camping with my family.", aHe: "אני יוצא לקמפינג עם המשפחה שלי.", pic: "🏕️" },
        { q: "Would you like to come to my birthday party?", qHe: "תרצה לבוא למסיבת יום ההולדת שלי?", a: "I'd love to! When is it?", aHe: "בשמחה! מתי היא?", pic: "🎂" },
        { q: "Have you ever been abroad?", qHe: "היית פעם בחו\"ל?", a: "Yes, I visited Italy last summer.", aHe: "כן, ביקרתי באיטליה בקיץ שעבר.", pic: "✈️" },
        { q: "Why were you late?", qHe: "למה איחרת?", a: "Sorry, I missed the bus.", aHe: "סליחה, פספסתי את האוטובוס.", pic: "🚌" },
        { q: "What do you want to be when you grow up?", qHe: "מה אתה רוצה להיות כשתהיה גדול?", a: "I want to be an engineer.", aHe: "אני רוצה להיות מהנדס.", pic: "👷" },
      ],
    },
    {
      id: "story-science-fair", kind: "story", title: "The Science Fair", pic: "🔬",
      lines: [
        { en: "Last month, our school held its annual science fair.", he: "בחודש שעבר התקיים בבית הספר שלנו יריד המדע השנתי." },
        { en: "Yael decided to test which kind of soil helps plants grow fastest.", he: "יעל החליטה לבדוק איזה סוג אדמה עוזר לצמחים לגדול הכי מהר." },
        { en: "She planted beans in three pots: one with sand, one with clay, and one with garden soil.", he: "היא שתלה שעועית בשלושה עציצים: אחד עם חול, אחד עם חרסית ואחד עם אדמת גינה." },
        { en: "Every day for three weeks, she measured the plants and wrote the results in a notebook.", he: "כל יום במשך שלושה שבועות היא מדדה את הצמחים ורשמה את התוצאות במחברת." },
        { en: "At first, nothing happened, and she was worried that her experiment had failed.", he: "בהתחלה לא קרה כלום, והיא חששה שהניסוי שלה נכשל." },
        { en: "However, by the end, the beans in the garden soil were twice as tall as the others.", he: "אבל בסוף, השעועית באדמת הגינה הייתה גבוהה פי שניים מהאחרות." },
        { en: "The judges were impressed by her careful work, and she won second prize.", he: "השופטים התרשמו מהעבודה המדויקת שלה, והיא זכתה בפרס השני." },
      ],
      questions: [
        { q: "What did Yael want to find out?", qHe: "מה יעל רצתה לגלות?", options: ["Which soil helps plants grow fastest", "Which plant is the tallest", "How much water beans need", "Which pot is the biggest"], answer: 0 },
        { q: "How long did the experiment last?", qHe: "כמה זמן נמשך הניסוי?", options: ["One week", "Three weeks", "Three days", "Two months"], answer: 1 },
        { q: "Why was Yael worried at first?", qHe: "למה יעל דאגה בהתחלה?", options: ["She lost her notebook", "The judges were strict", "Nothing was growing", "The pots broke"], answer: 2 },
        { q: "What was the result of the experiment?", qHe: "מה הייתה התוצאה של הניסוי?", options: ["Sand was the best", "All the plants were the same", "Clay was the best", "Garden soil was the best"], answer: 3 },
      ],
    },
  ],
};
