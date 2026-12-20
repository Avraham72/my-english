import type { Lesson } from "./types";

// Built-in songs: only old songs that are free of copyright (public domain).
// Songs of today stay out of the repo: the family pastes their lyrics on the phone (src/lib/songs.ts).

export type SongLesson = Extract<Lesson, { kind: "song" }>;

export const BUILTIN_SONGS: SongLesson[] = [
  {
    id: "song-twinkle", kind: "song", title: "Twinkle, Twinkle, Little Star", pic: "⭐",
    lines: [
      { en: "Twinkle, twinkle, little star,", he: "נצנץ, נצנץ, כוכב קטן," },
      { en: "How I wonder what you are!", he: "כמה אני תוהה מה אתה!" },
      { en: "Up above the world so high,", he: "למעלה, מעל העולם, כל כך גבוה," },
      { en: "Like a diamond in the sky.", he: "כמו יהלום בשמיים." },
      { en: "Twinkle, twinkle, little star,", he: "נצנץ, נצנץ, כוכב קטן," },
      { en: "How I wonder what you are!", he: "כמה אני תוהה מה אתה!" },
    ],
    words: [
      { en: "twinkle", he: "לנצנץ" },
      { en: "little", he: "קטן" },
      { en: "star", he: "כוכב" },
      { en: "wonder", he: "לתהות" },
      { en: "world", he: "עולם" },
      { en: "high", he: "גבוה" },
      { en: "diamond", he: "יהלום" },
      { en: "sky", he: "שמיים" },
    ],
  },
  {
    id: "song-macdonald", kind: "song", title: "Old MacDonald Had a Farm", pic: "🐄",
    lines: [
      { en: "Old MacDonald had a farm, E-I-E-I-O.", he: "לדוד מקדונלד הייתה חווה, אִי-אַי-אִי-אַי-אוֹ." },
      { en: "And on that farm he had a cow, E-I-E-I-O.", he: "ובחווה הזאת הייתה לו פרה, אִי-אַי-אִי-אַי-אוֹ." },
      { en: "With a moo moo here and a moo moo there,", he: "עם מוּ מוּ פה ועם מוּ מוּ שם," },
      { en: "Here a moo, there a moo, everywhere a moo moo.", he: "פה מוּ, שם מוּ, בכל מקום מוּ מוּ." },
      { en: "Old MacDonald had a farm, E-I-E-I-O.", he: "לדוד מקדונלד הייתה חווה, אִי-אַי-אִי-אַי-אוֹ." },
      { en: "And on that farm he had a duck, E-I-E-I-O.", he: "ובחווה הזאת היה לו ברווז, אִי-אַי-אִי-אַי-אוֹ." },
      { en: "With a quack quack here and a quack quack there,", he: "עם גָּה גָּה פה ועם גָּה גָּה שם," },
      { en: "Here a quack, there a quack, everywhere a quack quack.", he: "פה גָּה, שם גָּה, בכל מקום גָּה גָּה." },
      { en: "Old MacDonald had a farm, E-I-E-I-O.", he: "לדוד מקדונלד הייתה חווה, אִי-אַי-אִי-אַי-אוֹ." },
    ],
    words: [
      { en: "old", he: "זקן" },
      { en: "farm", he: "חווה" },
      { en: "cow", he: "פרה" },
      { en: "duck", he: "ברווז" },
      { en: "here", he: "פה, כאן" },
      { en: "there", he: "שם" },
      { en: "everywhere", he: "בכל מקום" },
    ],
  },
  {
    id: "song-head-shoulders", kind: "song", title: "Head, Shoulders, Knees and Toes", pic: "🙆",
    lines: [
      { en: "Head, shoulders, knees and toes, knees and toes.", he: "ראש, כתפיים, ברכיים ואצבעות, ברכיים ואצבעות." },
      { en: "Head, shoulders, knees and toes, knees and toes.", he: "ראש, כתפיים, ברכיים ואצבעות, ברכיים ואצבעות." },
      { en: "And eyes and ears and mouth and nose.", he: "ועיניים ואוזניים ופה ואף." },
      { en: "Head, shoulders, knees and toes, knees and toes.", he: "ראש, כתפיים, ברכיים ואצבעות, ברכיים ואצבעות." },
    ],
    words: [
      { en: "head", he: "ראש" },
      { en: "shoulders", he: "כתפיים" },
      { en: "knees", he: "ברכיים" },
      { en: "toes", he: "אצבעות הרגליים" },
      { en: "eyes", he: "עיניים" },
      { en: "ears", he: "אוזניים" },
      { en: "mouth", he: "פה" },
      { en: "nose", he: "אף" },
    ],
  },
  {
    id: "song-row-boat", kind: "song", title: "Row, Row, Row Your Boat", pic: "🚣",
    lines: [
      { en: "Row, row, row your boat,", he: "חתור, חתור, חתור בסירה שלך," },
      { en: "Gently down the stream.", he: "בעדינות במורד הנחל." },
      { en: "Merrily, merrily, merrily, merrily,", he: "בשמחה, בשמחה, בשמחה, בשמחה," },
      { en: "Life is but a dream.", he: "החיים הם רק חלום." },
    ],
    words: [
      { en: "row", he: "לחתור" },
      { en: "boat", he: "סירה" },
      { en: "gently", he: "בעדינות" },
      { en: "stream", he: "נחל" },
      { en: "merrily", he: "בשמחה" },
      { en: "life", he: "חיים" },
      { en: "dream", he: "חלום" },
    ],
  },
];
