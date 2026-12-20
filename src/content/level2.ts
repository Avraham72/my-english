import type { Level } from "./types";

export const level2: Level = {
  id: "l2",
  title: "רמה 2 - הבית והמשפחה",
  subtitle: "משפחה, בית, בגדים וגוף",
  color: "#3d9bff",
  lessons: [
    {
      id: "family", kind: "words", title: "משפחה", pic: "👨‍👩‍👧",
      words: [
        { en: "mother", he: "אמא", pic: "👩" },
        { en: "father", he: "אבא", pic: "👨" },
        { en: "baby", he: "תינוק", pic: "👶" },
        { en: "sister", he: "אחות", pic: "👧" },
        { en: "brother", he: "אח", pic: "👦" },
        { en: "grandma", he: "סבתא", pic: "👵" },
        { en: "grandpa", he: "סבא", pic: "👴" },
      ],
    },
    {
      id: "home", kind: "words", title: "בבית", pic: "🏠",
      words: [
        { en: "house", he: "בית", pic: "🏠" },
        { en: "door", he: "דלת", pic: "🚪" },
        { en: "window", he: "חלון", pic: "🪟" },
        { en: "bed", he: "מיטה", pic: "🛏️" },
        { en: "chair", he: "כיסא", pic: "🪑" },
        { en: "bath", he: "אמבטיה", pic: "🛁" },
        { en: "lamp", he: "מנורה", pic: "💡" },
      ],
    },
    {
      id: "clothes", kind: "words", title: "בגדים", pic: "👕",
      words: [
        { en: "shirt", he: "חולצה", pic: "👕" },
        { en: "pants", he: "מכנסיים", pic: "👖" },
        { en: "dress", he: "שמלה", pic: "👗" },
        { en: "shoes", he: "נעליים", pic: "👟" },
        { en: "hat", he: "כובע", pic: "🧢" },
        { en: "socks", he: "גרביים", pic: "🧦" },
      ],
    },
    {
      id: "body", kind: "words", title: "הגוף", pic: "✋",
      words: [
        { en: "eye", he: "עין", pic: "👁️" },
        { en: "ear", he: "אוזן", pic: "👂" },
        { en: "nose", he: "אף", pic: "👃" },
        { en: "mouth", he: "פה", pic: "👄" },
        { en: "hand", he: "יד", pic: "✋" },
        { en: "foot", he: "כף רגל", pic: "🦶" },
      ],
    },
  ],
};
