import type { Level } from "./types";

export const level6: Level = {
  id: "l6",
  title: "רמה 6 - קריאה",
  subtitle: "סיפורים קצרים ושאלות הבנה",
  color: "#00a8a8",
  lessons: [
    {
      id: "story-max", kind: "story", title: "Max the Dog", pic: "🐕",
      lines: [
        { en: "Max is a small brown dog.", he: "מקס הוא כלב קטן וחום." },
        { en: "He lives with the Levi family in Haifa.", he: "הוא גר עם משפחת לוי בחיפה." },
        { en: "Every morning, Max wakes up early and barks at the birds.", he: "כל בוקר מקס מתעורר מוקדם ונובח על הציפורים." },
        { en: "Noa, the youngest daughter, takes him for a walk in the park.", he: "נועה, הבת הצעירה, לוקחת אותו לטיול בפארק." },
        { en: "Max loves to run after the ball, but he never brings it back!", he: "מקס אוהב לרוץ אחרי הכדור, אבל הוא אף פעם לא מחזיר אותו!" },
        { en: "In the evening, he sleeps on the sofa next to Noa.", he: "בערב הוא ישן על הספה ליד נועה." },
      ],
      questions: [
        { q: "What color is Max?", qHe: "באיזה צבע מקס?", options: ["Brown", "Black", "White", "Yellow"], answer: 0 },
        { q: "Where does Max live?", qHe: "איפה מקס גר?", options: ["In Tel Aviv", "In Haifa", "In Eilat", "In London"], answer: 1 },
        { q: "Who takes Max for a walk?", qHe: "מי לוקחת את מקס לטיול?", options: ["Grandma", "The teacher", "Noa", "Mom"], answer: 2 },
        { q: "What does Max never do?", qHe: "מה מקס אף פעם לא עושה?", options: ["Bark at birds", "Sleep on the sofa", "Run after the ball", "Bring the ball back"], answer: 3 },
      ],
    },
    {
      id: "story-beach", kind: "story", title: "A Day at the Beach", pic: "🏖️",
      lines: [
        { en: "Last Saturday, Tom and his sister Maya went to the beach with their parents.", he: "בשבת שעברה, תום ואחותו מאיה הלכו לים עם ההורים שלהם." },
        { en: "The sun was hot and the sea was blue.", he: "השמש הייתה חמה והים היה כחול." },
        { en: "Tom built a big sandcastle, and Maya collected shells.", he: "תום בנה ארמון חול גדול, ומאיה אספה צדפים." },
        { en: "At lunchtime, they ate sandwiches and watermelon.", he: "בצהריים הם אכלו כריכים ואבטיח." },
        { en: "Suddenly, a big wave came and destroyed the sandcastle!", he: "פתאום הגיע גל גדול והרס את ארמון החול!" },
        { en: "Tom was sad at first, but then he laughed and built a new one.", he: "בהתחלה תום היה עצוב, אבל אז הוא צחק ובנה ארמון חדש." },
      ],
      questions: [
        { q: "When did they go to the beach?", qHe: "מתי הם הלכו לים?", options: ["Last Saturday", "Yesterday", "Last Monday", "This morning"], answer: 0 },
        { q: "What did Maya collect?", qHe: "מה מאיה אספה?", options: ["Stones", "Shells", "Flowers", "Toys"], answer: 1 },
        { q: "What did they eat for lunch?", qHe: "מה הם אכלו בצהריים?", options: ["Pizza and juice", "Ice cream", "Sandwiches and watermelon", "Fish and chips"], answer: 2 },
        { q: "What happened to the sandcastle?", qHe: "מה קרה לארמון החול?", options: ["Maya broke it", "A dog ran on it", "It got bigger", "A wave destroyed it"], answer: 3 },
      ],
    },
    {
      id: "story-new-student", kind: "story", title: "The New Student", pic: "🎒",
      lines: [
        { en: "It was the first day of school.", he: "זה היה היום הראשון של שנת הלימודים." },
        { en: "A new girl named Lily stood at the classroom door.", he: "ילדה חדשה בשם לילי עמדה ליד דלת הכיתה." },
        { en: "She was from Canada and didn't speak Hebrew yet.", he: "היא הייתה מקנדה ועוד לא דיברה עברית." },
        { en: "Nobody talked to her during the break.", he: "אף אחד לא דיבר איתה בהפסקה." },
        { en: "Then Ben walked over and said, \"Hi! Do you want to play with us?\"", he: "ואז בן ניגש ואמר: \"היי! את רוצה לשחק איתנו?\"" },
        { en: "Lily smiled, and soon they became best friends.", he: "לילי חייכה, ותוך זמן קצר הם הפכו לחברים הכי טובים." },
        { en: "Ben helped her learn Hebrew, and she helped him with English.", he: "בן עזר לה ללמוד עברית, והיא עזרה לו באנגלית." },
      ],
      questions: [
        { q: "Where is Lily from?", qHe: "מאיפה לילי?", options: ["Canada", "England", "Israel", "America"], answer: 0 },
        { q: "Why was it hard for Lily?", qHe: "למה היה ללילי קשה?", options: ["She was sick", "She didn't speak Hebrew yet", "She was late", "She lost her bag"], answer: 1 },
        { q: "Who talked to Lily first?", qHe: "מי דיבר עם לילי ראשון?", options: ["The teacher", "Her mom", "Ben", "Nobody"], answer: 2 },
        { q: "How did Lily help Ben?", qHe: "איך לילי עזרה לבן?", options: ["With math", "With Hebrew", "With sports", "With English"], answer: 3 },
      ],
    },
    {
      id: "story-phone", kind: "story", title: "The Lost Phone", pic: "📱",
      lines: [
        { en: "Daniel couldn't find his phone.", he: "דניאל לא מצא את הטלפון שלו." },
        { en: "He looked under his bed, in his backpack and in the kitchen.", he: "הוא חיפש מתחת למיטה, בתיק ובמטבח." },
        { en: "\"Mom, have you seen my phone?\" he asked.", he: "\"אמא, ראית את הטלפון שלי?\" הוא שאל." },
        { en: "\"No,\" said Mom, \"but why don't you call it?\"", he: "\"לא,\" אמרה אמא, \"אבל למה שלא תתקשר אליו?\"" },
        { en: "Daniel called his phone from Mom's phone.", he: "דניאל התקשר לטלפון שלו מהטלפון של אמא." },
        { en: "They heard it ringing... inside the fridge!", he: "הם שמעו אותו מצלצל... בתוך המקרר!" },
        { en: "Daniel had put it there when he took out the milk. Everyone laughed.", he: "דניאל השאיר אותו שם כשהוציא את החלב. כולם צחקו." },
      ],
      questions: [
        { q: "Where did Daniel look first?", qHe: "איפה דניאל חיפש קודם?", options: ["Under his bed", "In the car", "In the garden", "At school"], answer: 0 },
        { q: "What was Mom's idea?", qHe: "מה היה הרעיון של אמא?", options: ["To buy a new phone", "To call the phone", "To ask Dad", "To look outside"], answer: 1 },
        { q: "Where was the phone?", qHe: "איפה היה הטלפון?", options: ["In his backpack", "Under the sofa", "In the fridge", "In the bath"], answer: 2 },
        { q: "Why was the phone there?", qHe: "למה הטלפון היה שם?", options: ["Mom hid it", "The dog took it", "It fell from the table", "He left it when he took out the milk"], answer: 3 },
      ],
    },
  ],
};
