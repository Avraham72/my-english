import type { Level } from "./types";

export const level8: Level = {
  id: "l8",
  title: "רמה 8 - אקדמי",
  subtitle: "מילים אקדמיות, מילות קישור וקטעי קריאה מאתגרים",
  color: "#3b4cc0",
  lessons: [
    {
      id: "academic-words", kind: "words", title: "מילים אקדמיות", pic: "🎓",
      words: [
        { en: "analyze", he: "לנתח", pic: "🔬" },
        { en: "evidence", he: "ראיה, הוכחה", pic: "🧾" },
        { en: "hypothesis", he: "השערה", pic: "💭" },
        { en: "significant", he: "משמעותי", pic: "❗" },
        { en: "consequence", he: "תוצאה, השלכה", pic: "➡️" },
        { en: "approximately", he: "בערך, בקירוב", pic: "≈" },
        { en: "contribute", he: "לתרום", pic: "🤲" },
        { en: "environment", he: "סביבה", pic: "🌍" },
      ],
    },
    {
      id: "linking-words", kind: "words", title: "מילות קישור", pic: "🔗",
      words: [
        { en: "It was raining; however, we went outside.", he: "ירד גשם; עם זאת, יצאנו החוצה.", pic: "🌧️" },
        { en: "She studied hard; therefore, she passed the exam.", he: "היא למדה קשה; לכן היא עברה את המבחן.", pic: "✅" },
        { en: "Although he was tired, he finished the race.", he: "למרות שהיה עייף, הוא סיים את המרוץ.", pic: "🏃" },
        { en: "Moreover, the new plan saves time and money.", he: "יתרה מזאת, התוכנית החדשה חוסכת זמן וכסף.", pic: "💰" },
        { en: "Despite the noise, the baby slept.", he: "למרות הרעש, התינוק ישן.", pic: "👶" },
        { en: "Cats are independent, whereas dogs need more attention.", he: "חתולים עצמאיים, ואילו כלבים זקוקים ליותר תשומת לב.", pic: "🐈" },
      ],
    },
    {
      id: "science-society", kind: "words", title: "מדע וחברה", pic: "🧪",
      words: [
        { en: "climate change", he: "שינוי האקלים", pic: "🌡️" },
        { en: "renewable energy", he: "אנרגיה מתחדשת", pic: "🌬️" },
        { en: "research", he: "מחקר", pic: "📊" },
        { en: "population", he: "אוכלוסייה", pic: "👥" },
        { en: "democracy", he: "דמוקרטיה", pic: "🗳️" },
        { en: "economy", he: "כלכלה", pic: "💹" },
      ],
    },
    {
      id: "order-8", kind: "order", title: "לסדר משפט", pic: "🧩",
      sentences: [
        { en: "The results of the study were surprisingly accurate", he: "תוצאות המחקר היו מדויקות באופן מפתיע", pic: "📊" },
        { en: "Scientists believe that the climate is changing rapidly", he: "מדענים מאמינים שהאקלים משתנה במהירות", pic: "🌡️" },
        { en: "Although the task was difficult we completed it on time", he: "למרות שהמשימה הייתה קשה, השלמנו אותה בזמן", pic: "⏱️" },
        { en: "Reading every day can significantly improve your vocabulary", he: "קריאה כל יום יכולה לשפר מאוד את אוצר המילים שלך", pic: "📚" },
        { en: "The experiment was repeated in order to confirm the findings", he: "הניסוי נערך שוב כדי לאשש את הממצאים", pic: "🔁" },
      ],
    },
    {
      id: "story-bees", kind: "story", title: "How Bees Communicate", pic: "🐝",
      lines: [
        { en: "Honeybees have developed a remarkable way of sharing information.", he: "דבורי הדבש פיתחו דרך מדהימה לשתף מידע." },
        { en: "When a worker bee discovers a rich source of flowers, she returns to the hive and performs a special movement known as the \"waggle dance.\"", he: "כשדבורה פועלת מגלה מקור עשיר של פרחים, היא חוזרת לכוורת ומבצעת תנועה מיוחדת שנקראת \"ריקוד הכשכוש\"." },
        { en: "The direction of the dance indicates where the flowers are in relation to the sun.", he: "כיוון הריקוד מראה איפה נמצאים הפרחים ביחס לשמש." },
        { en: "In addition, the duration of the dance tells the other bees how far they need to fly.", he: "בנוסף, משך הריקוד אומר לשאר הדבורים כמה רחוק הן צריכות לעוף." },
        { en: "Scientists were initially skeptical, but careful experiments eventually confirmed the theory.", he: "בהתחלה המדענים היו ספקנים, אבל ניסויים קפדניים אישרו בסוף את התאוריה." },
        { en: "The researcher who decoded the dance, Karl von Frisch, received a Nobel Prize in 1973.", he: "החוקר שפענח את הריקוד, קרל פון פריש, קיבל פרס נובל ב-1973." },
      ],
      questions: [
        { q: "What is the main idea of the text?", qHe: "מהו הרעיון המרכזי של הקטע?", options: ["Bees share information through a dance", "Bees are dangerous insects", "Flowers need a lot of sun", "Scientists win many prizes"], answer: 0 },
        { q: "What does the direction of the dance show?", qHe: "מה מראה כיוון הריקוד?", options: ["How sweet the flowers are", "Where the flowers are, relative to the sun", "How many bees should fly", "What time of day it is"], answer: 1 },
        { q: "In the text, the word \"skeptical\" most likely means:", qHe: "המילה skeptical בקטע פירושה כנראה:", options: ["Excited", "Angry", "Doubtful", "Certain"], answer: 2 },
        { q: "How was the theory finally confirmed?", qHe: "איך התאוריה אושרה בסוף?", options: ["By asking beekeepers", "By reading old books", "By a computer program", "By careful experiments"], answer: 3 },
      ],
    },
    {
      id: "story-printing", kind: "story", title: "The Printing Press", pic: "📜",
      lines: [
        { en: "Before the fifteenth century, books in Europe were copied by hand, a slow and expensive process.", he: "לפני המאה החמש-עשרה, ספרים באירופה הועתקו ביד, תהליך איטי ויקר." },
        { en: "As a result, only wealthy people and institutions could afford them.", he: "כתוצאה מכך, רק אנשים עשירים ומוסדות יכלו להרשות לעצמם ספרים." },
        { en: "Around 1440, Johannes Gutenberg developed a printing press with movable metal type.", he: "בסביבות 1440 פיתח יוהנס גוטנברג מכונת דפוס עם אותיות מתכת ניידות." },
        { en: "This invention made it possible to produce hundreds of identical copies quickly.", he: "ההמצאה הזאת אפשרה להפיק מאות עותקים זהים במהירות." },
        { en: "Consequently, books became cheaper, and literacy spread across the continent.", he: "כתוצאה מכך הספרים הוזלו, והיכולת לקרוא ולכתוב התפשטה ברחבי היבשת." },
        { en: "Many historians argue that the printing press helped make the scientific revolution possible.", he: "היסטוריונים רבים טוענים שמכונת הדפוס עזרה לאפשר את המהפכה המדעית." },
      ],
      questions: [
        { q: "Why were books rare before Gutenberg?", qHe: "למה ספרים היו נדירים לפני גוטנברג?", options: ["They were copied by hand", "People didn't like reading", "Paper did not exist yet", "Books were forbidden"], answer: 0 },
        { q: "What was special about Gutenberg's press?", qHe: "מה היה מיוחד במכונה של גוטנברג?", options: ["It was made of wood", "It used movable metal type", "It printed in color", "It was very small"], answer: 1 },
        { q: "In the text, the word \"literacy\" most likely means:", qHe: "המילה literacy בקטע פירושה כנראה:", options: ["The price of books", "The number of libraries", "The ability to read and write", "The love of history"], answer: 2 },
        { q: "According to historians, the printing press helped bring about:", qHe: "לפי ההיסטוריונים, מכונת הדפוס עזרה להביא ל:", options: ["The end of the Roman Empire", "The invention of paper", "Cheaper food", "The scientific revolution"], answer: 3 },
      ],
    },
  ],
};
