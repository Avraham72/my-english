import { useState } from "react";
import { LEVELS, type Lesson, type Level, type Word } from "./content/levels";
import { lessonOpen, levelOpen, levelStars, loadProgress, saveStars, starsFor, type Progress } from "./lib/progress";
import { canSpeak, speak } from "./lib/speech";

type Screen =
  | { name: "home" }
  | { name: "level"; level: Level }
  | { name: "lesson"; level: Level; lesson: Lesson };

export default function App() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [screen, setScreen] = useState<Screen>({ name: "home" });

  if (screen.name === "level")
    return <LevelScreen level={screen.level} progress={progress} onBack={() => setScreen({ name: "home" })}
      onOpen={(lesson) => setScreen({ name: "lesson", level: screen.level, lesson })} />;

  if (screen.name === "lesson")
    return <LessonScreen lesson={screen.lesson}
      onBack={() => setScreen({ name: "level", level: screen.level })}
      onDone={(stars) => setProgress((p) => saveStars(p, screen.lesson.id, stars))} />;

  return <Home progress={progress} onOpen={(level) => setScreen({ name: "level", level })} />;
}

// ---------- Home: the levels ----------
function Home({ progress, onOpen }: { progress: Progress; onOpen: (l: Level) => void }) {
  return (
    <main className="screen">
      <header className="hero">
        <div className="logo" dir="ltr">My English</div>
        <p>בוחרים רמה ומתחילים ללמוד!</p>
      </header>
      {LEVELS.map((level, i) => {
        const open = levelOpen(i, progress) && level.lessons.length > 0;
        const max = level.lessons.length * 3;
        return (
          <button key={level.id} className="card level" style={{ borderColor: level.color }}
            disabled={!open} onClick={() => onOpen(level)}>
            <div className="level-title" style={{ color: level.color }}>{open ? "" : "🔒 "}{level.title}</div>
            <div className="muted">{level.subtitle}</div>
            {max > 0 && <div className="stars-line">⭐ {levelStars(level, progress)} / {max}</div>}
          </button>
        );
      })}
      {!canSpeak && <p className="muted center">שימו לב: הדפדפן הזה לא יודע להקריא, אז לא תשמעו את המילים.</p>}
    </main>
  );
}

// ---------- A level: its lessons ----------
function LevelScreen({ level, progress, onBack, onOpen }:
  { level: Level; progress: Progress; onBack: () => void; onOpen: (l: Lesson) => void }) {
  return (
    <main className="screen">
      <TopBar title={level.title} onBack={onBack} />
      <div className="grid">
        {level.lessons.map((lesson, i) => {
          const open = lessonOpen(level, i, progress);
          const stars = progress[lesson.id] ?? 0;
          return (
            <button key={lesson.id} className="card tile" disabled={!open} onClick={() => onOpen(lesson)}>
              <div className="tile-pic">{open ? lesson.pic : "🔒"}</div>
              <div className="tile-title">{lesson.title}</div>
              <div className="tile-stars">{"⭐".repeat(stars)}{"☆".repeat(3 - stars)}</div>
            </button>
          );
        })}
      </div>
    </main>
  );
}

// ---------- A lesson: learn the words, then a quiz ----------
type Question = { word: Word; kind: "hear" | "see"; options: Word[] };

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function makeQuiz(lesson: Lesson): Question[] {
  return shuffle(lesson.words).map((word, i) => ({
    word,
    kind: i % 2 === 0 ? "hear" : "see",
    options: shuffle([word, ...shuffle(lesson.words.filter((w) => w !== word)).slice(0, 3)]),
  }));
}

function LessonScreen({ lesson, onBack, onDone }: { lesson: Lesson; onBack: () => void; onDone: (stars: number) => void }) {
  const [phase, setPhase] = useState<"learn" | "quiz" | "result">("learn");
  const [card, setCard] = useState(0);
  const [quiz, setQuiz] = useState<Question[]>([]);
  const [q, setQ] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<Word | null>(null);

  const startQuiz = () => {
    const qs = makeQuiz(lesson);
    setQuiz(qs); setQ(0); setCorrect(0); setPicked(null); setPhase("quiz");
    if (qs[0].kind === "hear") speak(qs[0].word.en);
  };

  if (phase === "learn") {
    const w = lesson.words[card];
    const last = card === lesson.words.length - 1;
    return (
      <main className="screen">
        <TopBar title={lesson.title} onBack={onBack} />
        <p className="muted center">לוחצים על התמונה כדי לשמוע ({card + 1}/{lesson.words.length})</p>
        <button className="card big-card" onClick={() => speak(w.en)}>
          <div className="big-pic">{w.pic}</div>
          <div className="word" dir="ltr">{w.en}</div>
          <div className="muted">{w.he}</div>
        </button>
        <div className="row">
          <button className="btn ghost" onClick={() => speak(w.en, true)}>🐢 לאט</button>
          {last
            ? <button className="btn" onClick={startQuiz}>לחידון! 🎯</button>
            : <button className="btn" onClick={() => { setCard(card + 1); speak(lesson.words[card + 1].en); }}>הבא ←</button>}
        </div>
      </main>
    );
  }

  if (phase === "quiz") {
    const cur = quiz[q];
    const answer = (o: Word) => {
      if (picked) return;
      setPicked(o);
      const ok = o === cur.word;
      if (ok) setCorrect((c) => c + 1);
      speak(ok ? "Great!" : cur.word.en);
    };
    const next = () => {
      if (q + 1 >= quiz.length) {
        onDone(starsFor(correct, quiz.length));
        setPhase("result");
        return;
      }
      setQ(q + 1); setPicked(null);
      if (quiz[q + 1].kind === "hear") speak(quiz[q + 1].word.en);
    };
    return (
      <main className="screen">
        <TopBar title={`חידון ${q + 1}/${quiz.length}`} onBack={onBack} />
        {cur.kind === "hear" ? (
          <div className="center">
            <p>מה שמעתם? בוחרים את התמונה</p>
            <button className="btn round" onClick={() => speak(cur.word.en)}>🔊</button>
          </div>
        ) : (
          <div className="center">
            <p>איך אומרים באנגלית?</p>
            <div className="big-pic">{cur.word.pic}</div>
          </div>
        )}
        <div className="grid">
          {cur.options.map((o) => {
            const state = !picked ? "" : o === cur.word ? "right" : o === picked ? "wrong" : "";
            return (
              <button key={o.en} className={`card option ${state}`} onClick={() => answer(o)}>
                {cur.kind === "hear" ? <span className="tile-pic">{o.pic}</span> : <span className="word" dir="ltr">{o.en}</span>}
              </button>
            );
          })}
        </div>
        {picked && <button className="btn wide" onClick={next}>{picked === cur.word ? "כל הכבוד! " : ""}המשך ←</button>}
      </main>
    );
  }

  const stars = starsFor(correct, quiz.length);
  return (
    <main className="screen center">
      <div className="big-pic">{stars === 3 ? "🏆" : stars > 0 ? "🎉" : "💪"}</div>
      <h2>{stars === 3 ? "מושלם!" : stars > 0 ? "יפה מאוד!" : "כמעט! עוד ניסיון"}</h2>
      <p>{correct} מתוך {quiz.length} נכונות</p>
      <div className="result-stars">{"⭐".repeat(stars)}{"☆".repeat(3 - stars)}</div>
      <div className="row">
        <button className="btn ghost" onClick={() => { setCard(0); setPhase("learn"); }}>ללמוד שוב</button>
        <button className="btn ghost" onClick={startQuiz}>חידון שוב</button>
      </div>
      <button className="btn wide" onClick={onBack}>חזרה לשיעורים</button>
    </main>
  );
}

function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="topbar">
      <button className="back" onClick={onBack} aria-label="חזרה">→</button>
      <h1>{title}</h1>
    </div>
  );
}
