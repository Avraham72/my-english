import { useState } from "react";
import type { Lesson } from "../content/types";
import { starsFor } from "../lib/progress";
import { makeQuiz, type Question } from "../lib/quiz";
import { speak, speakHe } from "../lib/speech";
import { ReaderBar, useReader } from "./Reader";
import { SongView } from "./Songs";
import { Stars, TopBar } from "./ui";

type Props = {
  lesson: Lesson; young: boolean; onBack: () => void; onDone: (stars: number) => void;
  /** the next exercise (the next lesson, or the next song), if there is one */
  next?: { title: string; go: () => void };
  backLabel?: string;
};

export default function LessonScreen({ lesson, young, onBack, onDone, next, backLabel = "חזרה לשיעורים" }: Props) {
  const [phase, setPhase] = useState<"learn" | "quiz" | "result">("learn");
  const [quiz, setQuiz] = useState<Question[]>([]);
  const [correct, setCorrect] = useState(0);
  const [round, setRound] = useState(0); // a new quiz each time, so its component starts over

  const startQuiz = () => {
    const qs = makeQuiz(lesson, young);
    if (qs.length === 0) return;
    setQuiz(qs); setCorrect(0); setRound((r) => r + 1); setPhase("quiz");
    announce(qs[0], undefined, young);
  };

  if (phase === "learn") return <Learn lesson={lesson} young={young} onBack={onBack} onQuiz={startQuiz} />;

  if (phase === "quiz")
    return <Quiz key={round} questions={quiz} young={young} onBack={onBack}
      onFinish={(right) => { setCorrect(right); onDone(starsFor(right, quiz.length)); setPhase("result"); }} />;

  const stars = starsFor(correct, quiz.length);
  return (
    <main className="screen center">
      <div className="big-pic">{stars === 3 ? "🏆" : stars > 0 ? "🎉" : "💪"}</div>
      <h2>{stars === 3 ? "מושלם!" : stars > 0 ? "יפה מאוד!" : "כמעט! נסו שוב"}</h2>
      <p>{correct === 1 ? "תשובה נכונה אחת" : `${correct} תשובות נכונות`} מתוך {quiz.length}</p>
      <div className="result-stars"><Stars n={stars} /></div>
      {next && (
        <button className="btn wide next" onClick={next.go}>
          לשלב הבא ← <span className="next-title" dir="auto">{next.title}</span>
        </button>
      )}
      <div className="row">
        <button className="btn ghost" onClick={() => setPhase("learn")}>📖 ללמוד שוב</button>
        <button className="btn ghost" onClick={startQuiz}>🔁 תרגול חוזר</button>
      </div>
      <button className="btn ghost wide" onClick={onBack}>{backLabel}</button>
    </main>
  );
}

/** Speaks a question as it opens: for the young the Hebrew instruction first (when it changed), then the English. */
export function announce(q: Question, prev: Question | undefined, young: boolean) {
  const sayHe = young && (!prev || prev.instruction !== q.instruction);
  if (sayHe) speakHe(q.instruction);
  if (q.type === "choice" && q.audio) speak(q.audio, { queue: sayHe });
  if (q.type === "order") speak(q.sentence, { queue: sayHe }); // the sentence to build, heard in English
}

// ---------- Learning before the quiz ----------
type Card = { big: string; bigText?: boolean; sub?: string; en: string; he: string; say: string };

function cardsOf(lesson: Lesson): Card[] {
  switch (lesson.kind) {
    case "words": return lesson.words.map((w) => ({ big: w.pic, en: w.en, he: w.he, say: w.say ?? w.en }));
    case "order": return lesson.sentences.map((w) => ({ big: w.pic, en: w.en, he: w.he, say: w.en }));
    case "letters":
      return lesson.letters.map((l) => ({
        big: l.upper + l.upper.toLowerCase(), bigText: true, sub: l.word.pic,
        en: l.word.en, he: l.word.he, say: `${l.name}. ${l.word.en}`,
      }));
    default: return [];
  }
}

function Learn({ lesson, young, onBack, onQuiz }: { lesson: Lesson; young: boolean; onBack: () => void; onQuiz: () => void }) {
  const [i, setI] = useState(0);

  if (lesson.kind === "story") return <StoryReader lesson={lesson} onBack={onBack} onQuiz={onQuiz} />;
  if (lesson.kind === "song") return <SongView song={lesson} onBack={onBack} onQuiz={onQuiz} canQuiz={makeQuiz(lesson, young).length > 0} />;
  if (lesson.kind === "dialog") {
    const l = lesson.lines[i];
    const last = i === lesson.lines.length - 1;
    const play = () => { speak(l.q); speak(l.a, { queue: true }); };
    return (
      <main className="screen">
        <TopBar title={lesson.title} onBack={onBack} />
        <p className="muted center">לוחצים כדי לשמוע את השיחה ({i + 1}/{lesson.lines.length})</p>
        <button className="card dialog-card" onClick={play}>
          <div className="big-pic small">{l.pic}</div>
          <div className="bubble q"><b dir="ltr">{l.q}</b><span className="muted">{l.qHe}</span></div>
          <div className="bubble a"><b dir="ltr">{l.a}</b><span className="muted">{l.aHe}</span></div>
        </button>
        <div className="row">
          <button className="btn ghost" onClick={() => { speak(l.q, { slow: true }); speak(l.a, { slow: true, queue: true }); }}>🐢 לאט</button>
          {last ? <button className="btn" onClick={onQuiz}>לחידון! 🎯</button>
            : <button className="btn" onClick={() => setI(i + 1)}>הבא ←</button>}
        </div>
      </main>
    );
  }

  const cards = cardsOf(lesson);
  const c = cards[i];
  const last = i === cards.length - 1;
  const hint = "לוחצים על הכרטיס כדי לשמוע";
  return (
    <main className="screen">
      <TopBar title={lesson.title} onBack={onBack} />
      <p className="muted center">
        {young && <button className="mini" onClick={() => speakHe(hint)} aria-label="הקראה">🔈</button>}
        {hint} ({i + 1}/{cards.length})
      </p>
      <button className="card big-card" onClick={() => speak(c.say)}>
        <div className={c.bigText ? "big-letter" : "big-pic"} dir="ltr">{c.big}</div>
        {c.sub && <div className="big-pic small">{c.sub}</div>}
        <div className={c.en.includes(" ") ? "word sentence" : "word"} dir="ltr">{c.en}</div>
        <div className="muted">{c.he}</div>
      </button>
      <div className="row">
        <button className="btn ghost" onClick={() => speak(c.say, { slow: true })}>🐢 לאט</button>
        {last ? <button className="btn" onClick={onQuiz}>לחידון! 🎯</button>
          : <button className="btn" onClick={() => { setI(i + 1); speak(cards[i + 1].say); }}>הבא ←</button>}
      </div>
    </main>
  );
}

function StoryReader({ lesson, onBack, onQuiz }: { lesson: Extract<Lesson, { kind: "story" }>; onBack: () => void; onQuiz: () => void }) {
  const [showHe, setShowHe] = useState(false);
  const reader = useReader(lesson.lines.map((l) => l.en));
  return (
    <main className="screen">
      <TopBar title={lesson.title} onBack={onBack} />
      <div className="center big-pic small">{lesson.pic}</div>
      <div className="row">
        <button className="btn ghost" onClick={() => setShowHe(!showHe)}>{showHe ? "להסתיר תרגום" : "תרגום לעברית"}</button>
      </div>
      <div className="card story">
        {lesson.lines.map((l, i) => (
          <button key={l.en} className={`story-line ${reader.mode !== "idle" && reader.at === i ? "reading" : ""}`} onClick={() => reader.jump(i)}>
            <span dir="ltr">{l.en}</span>
            {showHe && <span className="muted">{l.he}</span>}
          </button>
        ))}
      </div>
      <ReaderBar r={reader} total={lesson.lines.length} />
      <p className="muted center">לוחצים על משפט כדי לשמוע אותו, ו-▶ ממשיך משם עד הסוף</p>
      <button className="btn wide" onClick={onQuiz}>לשאלות! 🎯</button>
    </main>
  );
}

// ---------- The quiz ----------
export function Quiz({ questions, young, onBack, onFinish, onAnswer }:
  { questions: Question[]; young: boolean; onBack: () => void; onFinish: (correct: number) => void;
    onAnswer?: (q: Question, ok: boolean) => void }) {
  const [n, setN] = useState(0);
  const [right, setRight] = useState(0);
  const [done, setDone] = useState<null | boolean>(null); // null = not answered yet; else right/wrong
  const q = questions[n];

  const answered = (ok: boolean, say?: string) => {
    setDone(ok);
    onAnswer?.(q, ok);
    if (ok) setRight((r) => r + 1);
    if (ok) speak("Great!");
    if (say) speak(say, { queue: ok });
  };

  const next = () => {
    const total = right; // already counted
    if (n + 1 >= questions.length) return onFinish(total);
    announce(questions[n + 1], q, young);
    setN(n + 1); setDone(null);
  };

  return (
    <main className="screen">
      <TopBar title={`חידון ${n + 1}/${questions.length}`} onBack={onBack} />
      <div className="progress"><div style={{ width: `${(n / questions.length) * 100}%` }} /></div>
      <p className="center instruction">
        {young && <button className="mini" onClick={() => speakHe(q.instruction)} aria-label="הקראה">🔈</button>}
        {q.instruction}
      </p>
      {q.type === "choice"
        ? <Choice key={n} q={q} done={done} onAnswer={answered} />
        : <Order key={n} q={q} done={done} onAnswer={answered} />}
      {done !== null && (
        <button className="btn wide" onClick={next}>{done ? "כל הכבוד! " : ""}המשך ←</button>
      )}
    </main>
  );
}

function Choice({ q, done, onAnswer }:
  { q: Extract<Question, { type: "choice" }>; done: boolean | null; onAnswer: (ok: boolean, say?: string) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <>
      <div className="center prompt">
        {q.pic && <div className="big-pic">{q.pic}</div>}
        {q.text && <div className="prompt-text" dir="ltr">{q.text}</div>}
        {q.textHe && <div className="muted">{q.textHe}</div>}
        {q.audio && <button className="btn round" onClick={() => speak(q.audio!)} aria-label="לשמוע">🔊</button>}
      </div>
      <div className={q.textOptions ? "list" : "grid"}>
        {q.options.map((o, i) => {
          const state = done === null ? "" : i === q.answer ? "right" : i === picked ? "wrong" : "";
          return (
            <button key={i} className={`card option ${q.textOptions ? "text" : ""} ${state}`}
              onClick={() => { if (done !== null) return; setPicked(i); onAnswer(i === q.answer, q.after); }}>
              {o.pic
                ? <><span className="tile-pic">{o.pic}</span>{o.sub && <span className="option-sub">{o.sub}</span>}</>
                : <span className="option-label" dir={q.ltrOptions === false ? "rtl" : "ltr"}>{o.label}</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Order({ q, done, onAnswer }:
  { q: Extract<Question, { type: "order" }>; done: boolean | null; onAnswer: (ok: boolean, say?: string) => void }) {
  // Chips (words, or letters when spelling) are tracked by their index in the pool, so the same word twice still works.
  const [placed, setPlaced] = useState<number[]>([]);
  // a word being dragged: where the finger is
  const [drag, setDrag] = useState<{ i: number; x: number; y: number } | null>(null);
  const free = q.pool.map((_, i) => i).filter((i) => !placed.includes(i));
  const locked = done !== null;

  const remove = (i: number) => !locked && setPlaced(placed.filter((j) => j !== i));
  /** Puts word i at position `at` of the sentence (taken out of where it was first). */
  const putAt = (i: number, at: number) => {
    if (locked) return;
    const rest = placed.filter((j) => j !== i);
    const from = placed.indexOf(i);
    const pos = Math.max(0, Math.min(from >= 0 && from < at ? at - 1 : at, rest.length));
    setPlaced([...rest.slice(0, pos), i, ...rest.slice(pos)]);
  };

  // dragging with the finger or the mouse; a tap without moving = add / take out
  const startDrag = (i: number) => (e: { clientX: number; clientY: number }) => {
    if (locked) return;
    const x0 = e.clientX, y0 = e.clientY;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
      moved = true;
      setDrag({ i, x: ev.clientX, y: ev.clientY });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDrag(null);
      if (!moved) return placed.includes(i) ? remove(i) : putAt(i, placed.length);
      const el = document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null;
      const slot = el?.closest<HTMLElement>("[data-slot]");
      if (slot) {
        const r = slot.getBoundingClientRect();
        const at = Number(slot.dataset.slot) + (ev.clientX > r.left + r.width / 2 ? 1 : 0);
        return putAt(i, at);
      }
      if (el?.closest(".answer-line")) return putAt(i, placed.length);
      if (el?.closest(".chips")) remove(i);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const check = () => onAnswer(placed.map((j) => q.pool[j]).join(q.letters ? "" : " ") === q.sentence, q.sentence);

  return (
    <>
      <div className="center prompt">
        <div className="big-pic">{q.pic}</div>
        <div className="muted">{q.textHe}</div>
        <button className="btn ghost listen" onClick={() => speak(q.sentence)}>{q.letters ? "🔊 לשמוע את המילה" : "🔊 לשמוע את המשפט באנגלית"}</button>
      </div>
      <div className={`card answer-line ${done === null ? "" : done ? "right" : "wrong"}`} dir="ltr">
        {placed.length === 0 && <span className="muted" dir="rtl">{q.letters ? "לוחצים על האותיות או גוררים אותן לכאן" : "לוחצים על המילים או גוררים אותן לכאן"}</span>}
        {placed.map((i, n) => (
          <span key={i} data-slot={n} className={`chip on placed ${drag?.i === i ? "dragging" : ""}`} onPointerDown={startDrag(i)}>
            {q.pool[i]}
            {!locked && (
              <button className="chip-x" aria-label={`להוציא את ${q.pool[i]}`}
                onPointerDown={(e) => e.stopPropagation()} onClick={() => remove(i)}>✕</button>
            )}
          </span>
        ))}
      </div>
      {done === false && <p className="center" dir="ltr"><b>{q.sentence}</b></p>}
      <div className="chips" dir="ltr">
        {free.map((i) => (
          <span key={i} className={`chip ${drag?.i === i ? "dragging" : ""}`} onPointerDown={startDrag(i)}>{q.pool[i]}</span>
        ))}
      </div>
      {!locked && placed.length === q.pool.length && <button className="btn wide" onClick={check}>בדיקה ✓</button>}
      {drag && <span className="chip drag-ghost" style={{ left: drag.x, top: drag.y }}>{q.pool[drag.i]}</span>}
    </>
  );
}
