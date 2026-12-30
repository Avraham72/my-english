import { useRef, useState } from "react";
import { ImportError, readFile } from "../lib/importFile";
import { dictionary } from "../lib/lyrics";
import { parseWords } from "../lib/parseWords";
import { starsFor } from "../lib/progress";
import { wordsQuiz, type Question } from "../lib/quiz";
import { speak } from "../lib/speech";
import { translateLines } from "../lib/translate";
import { isKnown, mergeWords, newListId, pickRound, wordKey, type Known, type ListWord, type WordList } from "../lib/wordlists";
import { announce, Quiz } from "./Lesson";
import { Stars, TopBar } from "./ui";

const count = (n: number) => (n === 1 ? "מילה אחת" : `${n} מילים`);

// ---------- the lists: mark one, a few or all of them, and practice ----------
export function WordListsScreen({ lists, known, picked, onPick, onAdd, onEdit, onPractice }: {
  lists: WordList[]; known: Known; picked: string[]; onPick: (ids: string[]) => void;
  onAdd: () => void; onEdit: (l: WordList) => void; onPractice: (l: WordList[]) => void;
}) {
  const chosen = lists.filter((l) => picked.includes(l.id));
  const all = lists.length > 0 && chosen.length === lists.length;
  const total = mergeWords(chosen).length;
  return (
    <main className="screen">
      <TopBar title="📝 המילים שלי" />
      <p className="muted center">
        {lists.length ? "מסמנים את הרשימות שרוצים לתרגל." : "מכניסים רשימת מילים, למשל למבחן, ומתרגלים אותה."}
      </p>
      {lists.length > 1 && (
        <label className="card list-row">
          <input type="checkbox" checked={all} onChange={() => onPick(all ? [] : lists.map((l) => l.id))} />
          <b>הכול</b>
        </label>
      )}
      {lists.map((l) => (
        <div key={l.id} className="card list-row">
          <label>
            <input type="checkbox" checked={picked.includes(l.id)}
              onChange={() => onPick(picked.includes(l.id) ? picked.filter((id) => id !== l.id) : [...picked, l.id])} />
            <span className="list-text">
              <b dir="auto">{l.name}</b>
              <span className="muted">{count(l.words.length)}, יודעים {l.words.filter((w) => isKnown(known, w.en)).length}</span>
            </span>
          </label>
          <button className="mini" aria-label={`עריכת ${l.name}`} onClick={() => onEdit(l)}>✏️</button>
        </div>
      ))}
      {lists.length > 0 && (
        <button className="btn wide" disabled={!total} onClick={() => onPractice(chosen)}>
          {total ? `לתרגל ${count(total)} 🎯` : "מסמנים לפחות רשימה אחת"}
        </button>
      )}
      <button className={`btn wide ${lists.length ? "ghost" : ""}`} onClick={onAdd}>➕ רשימה חדשה</button>
    </main>
  );
}

// ---------- adding or editing a list ----------
/** A row of the list; `auto` = translated by the app, worth a look. */
type Row = ListWord & { id: number; auto?: boolean };

export function WordListEditor({ list, onSave, onDelete, onBack }:
  { list?: WordList; onSave: (l: WordList) => void; onDelete?: () => void; onBack: () => void }) {
  const nextId = useRef(0);
  const toRow = (w: ListWord): Row => ({ ...w, id: nextId.current++ });
  const [name, setName] = useState(list?.name ?? "");
  const [rows, setRows] = useState<Row[]>(() => (list?.words ?? []).map(toRow));
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ text: string; fail?: boolean } | null>(null);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);

  const change = (id: number, w: Partial<Row>) => {
    setDirty(true); setError("");
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...w } : r)));
  };

  /** Hebrew for the rows without it: from the app's own words, else the automatic translation. */
  const fillHebrew = async (words: Row[]): Promise<boolean> => {
    const missing = words.filter((w) => w.en.trim() && !w.he.trim());
    if (!missing.length) return true;
    const dict = dictionary();
    const he = new Map(missing.flatMap((w) => { const t = dict.get(wordKey(w.en)); return t ? [[w.id, t] as const] : []; }));
    const rest = missing.filter((w) => !he.has(w.id));
    if (rest.length) {
      setBusy("⏳ מתרגם לעברית...");
      const out = await translateLines(rest.map((w) => w.en), (d, all) => setBusy(`⏳ מתרגם לעברית... ${d}/${all}`));
      // an answer without Hebrew letters isn't a translation
      rest.forEach((w, i) => { if (out && /[\u05D0-\u05EA]/.test(out[i])) he.set(w.id, out[i]); });
      setBusy("");
    }
    // only where nothing was typed in the meantime
    setRows((rs) => rs.map((r) => (he.has(r.id) && !r.he.trim() ? { ...r, he: he.get(r.id)!, auto: true } : r)));
    return he.size === missing.length;
  };

  const add = async (found: ListWord[], skipped = "") => {
    const had = new Set(rows.map((r) => wordKey(r.en)).filter(Boolean));
    const fresh = mergeWords([{ words: found.filter((w) => w.en) }]).filter((w) => !had.has(wordKey(w.en)));
    const added = [...fresh, ...found.filter((w) => !w.en)].map(toRow); // Hebrew alone stays, to complete by hand
    if (!added.length)
      return setMsg({ fail: true, text: (found.length ? "כל המילים האלה כבר ברשימה." : "לא מצאתי מילים באנגלית.") + skipped });
    setDirty(true); setError("");
    setRows((rs) => [...rs.filter((r) => r.en.trim() || r.he.trim()), ...added]);
    const done = await fillHebrew(added);
    setMsg({ fail: !!skipped, text: `✅ הוספתי ${count(added.length)}. בודקים, מתקנים ושומרים.${done ? "" : " חלק מהמילים נשארו בלי תרגום: אפשר לכתוב אותו לבד."}${skipped}` });
  };

  const importFiles = async (files: File[]) => {
    if (!files.length) return;
    setMsg(null);
    const found: ListWord[] = [];
    let failed = "";
    for (const f of files) {
      setBusy("⏳ קורא...");
      try {
        const r = await readFile(f, setBusy);
        found.push(...parseWords(r.text, r.ocr));
      } catch (e) {
        if (!(e instanceof ImportError)) console.error(e);
        failed = " " + (e instanceof ImportError ? e.message : "לא הצלחתי לקרוא את הקובץ.");
      }
    }
    setBusy("");
    if (!found.length) return setMsg({ fail: true, text: failed.trim() || "לא מצאתי מילים. בתמונה: מצלמים מקרוב, ישר ובאור טוב." });
    await add(found, failed);
  };

  /** `camera` = opens the back camera right away (on some Android phones the picture chooser shows only the gallery). */
  const fileInput = (accept: string, icon: string, label: string, camera = false) => (
    <label className={`card source ${busy ? "off" : ""}`}>
      <span className="source-pic">{icon}</span><b>{label}</b>
      <input type="file" accept={accept} multiple={!camera} capture={camera ? "environment" : undefined} disabled={!!busy} onChange={(e) => {
        const files = [...(e.target.files ?? [])];
        e.target.value = ""; // so the same file can be chosen again
        void importFiles(files);
      }} />
    </label>
  );

  const save = () => {
    const words = mergeWords([{ words: rows.map((r) => ({ en: r.en.trim(), he: r.he.trim() })).filter((w) => w.en) }]);
    if (!name.trim()) return setError("חסר שם לרשימה.");
    if (typed.trim()) return setError('יש מילים שהוקלדו ועוד לא נוספו. לוחצים "להוסיף לרשימה".');
    if (rows.some((r) => !r.en.trim() && r.he.trim())) return setError("יש שורה עם עברית בלי אנגלית. משלימים אותה או מוחקים ב-✕.");
    if (!words.length) return setError("אין עדיין מילים ברשימה.");
    onSave({ id: list?.id ?? newListId(), name: name.trim(), words });
  };

  const missing = rows.some((r) => r.en.trim() && !r.he.trim());
  return (
    <main className="screen">
      <TopBar title={list ? "עריכת רשימה" : "רשימה חדשה"}
        onBack={() => ((!dirty && !typed.trim()) || confirm("לצאת בלי לשמור?")) && onBack()} />
      <label className="field">
        <span>שם הרשימה</span>
        <input value={name} dir="auto" placeholder="למשל: מבחן יחידה 3" onChange={(e) => { setName(e.target.value); setError(""); setDirty(true); }} />
      </label>

      <h2 className="section-title">איך מוסיפים מילים?</h2>
      <div className="sources">
        {fileInput("image/*", "📷", "לצלם", true)}
        {fileInput("image/*", "🖼️", "תמונה מהגלריה")}
        {fileInput(".docx,.xlsx,.pdf,.txt,.csv,.tsv,application/pdf,text/plain,text/csv", "📄", "קובץ")}
        <button className="card source" disabled={!!busy} onClick={() => setTyping(!typing)}>
          <span className="source-pic">⌨️</span><b>הקלדה</b>
        </button>
      </div>
      <p className="muted center">מצלמים מקרוב, ישר ובאור טוב. יש כמה דפים? מצלמים אותם אחד אחרי השני.</p>
      {typing && (
        <div className="field">
          <textarea value={typed} rows={5} dir="auto" aria-label="מילים להוספה" placeholder={"borrow = לשאול\nvillage\nbrave"}
            onChange={(e) => { setTyped(e.target.value); setError(""); }} />
          <span className="muted">מילה בכל שורה. אפשר בלי תרגום, והאפליקציה תתרגם.</span>
          <button className="btn ghost wide" disabled={!!busy || !typed.trim()}
            onClick={() => { const found = parseWords(typed); if (found.length) { setTyped(""); setTyping(false); } setMsg(null); void add(found); }}>
            להוסיף לרשימה
          </button>
        </div>
      )}
      {busy ? <p className="found" role="status">{busy}</p>
        : msg && <p className={msg.fail ? "field-error" : "found"} role="status">{msg.text}</p>}

      {rows.length > 0 && (
        <>
          <h2 className="section-title">{count(rows.length)} ברשימה</h2>
          {rows.some((r) => r.auto) && <p className="muted">🌐 תרגום אוטומטי: כדאי לבדוק שהוא מתאים.</p>}
          <div className="word-rows">
            {rows.map((r) => (
              <div key={r.id} className="word-row">
                <input value={r.en} dir="ltr" aria-label="באנגלית" placeholder="word" autoCapitalize="off" autoCorrect="off"
                  onChange={(e) => change(r.id, { en: e.target.value })} />
                <input value={r.he} dir="rtl" aria-label="בעברית" placeholder="חסר תרגום" className={r.auto ? "auto" : ""}
                  onChange={(e) => change(r.id, { he: e.target.value, auto: false })} />
                <button className="mini" aria-label={`למחוק את ${r.en || r.he || "השורה"}`}
                  onClick={() => { setDirty(true); setError(""); setRows(rows.filter((x) => x.id !== r.id)); }}>✕</button>
              </div>
            ))}
          </div>
          <button className="btn ghost wide" onClick={() => setRows([...rows, toRow({ en: "", he: "" })])}>➕ עוד מילה</button>
          {missing && !busy && (
            <button className="btn ghost wide" onClick={async () => {
              const done = await fillHebrew(rows);
              setMsg(done ? null : { fail: true, text: "לא הכול תורגם (אין אינטרנט, או שנגמרה המכסה היומית החינמית). אפשר לכתוב לבד." });
            }}>🌐 לתרגם את מה שחסר</button>
          )}
        </>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
      <button className="btn wide" disabled={!!busy} onClick={save}>💾 שמירה</button>
      <p className="muted center">הרשימה נשמרת רק בטלפון הזה. תמונות וקבצים נקראים בטלפון ולא נשלחים לשום מקום.</p>
      {onDelete && (
        <button className="btn ghost wide" onClick={() => confirm(`למחוק את הרשימה "${list!.name}"?`) && onDelete()}>🗑️ מחיקת הרשימה</button>
      )}
    </main>
  );
}

// ---------- practice: rounds of up to 10 words, cards and then a quiz ----------
export function WordsPractice({ lists, known, young, onBack, onAnswer }: {
  lists: WordList[]; known: Known; young: boolean; onBack: () => void; onAnswer: (en: string, ok: boolean) => void;
}) {
  const [all] = useState(() => mergeWords(lists));
  const [spare] = useState(() => [...dictionary()].map(([en, he]) => ({ en, he })));
  const [round, setRound] = useState(() => pickRound(all, known));
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<"learn" | "quiz" | "result">("learn");
  const [quiz, setQuiz] = useState<Question[]>([]);
  const [quizNo, setQuizNo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const title = lists.length === 1 ? lists[0].name : `${lists.length} רשימות`;

  const startQuiz = () => {
    const qs = wordsQuiz(round, all, spare);
    setQuiz(qs); setQuizNo((n) => n + 1); setPhase("quiz");
    announce(qs[0], undefined, young);
  };
  const learn = (words: ListWord[]) => { setRound(words); setI(0); setPhase("learn"); };

  if (phase === "quiz")
    return <Quiz key={quizNo} questions={quiz} young={young} onBack={onBack}
      onAnswer={(q, ok) => q.word && onAnswer(q.word, ok)}
      onFinish={(right) => { setCorrect(right); setPhase("result"); }} />;

  if (phase === "result") {
    const stars = starsFor(correct, quiz.length);
    const knows = all.filter((w) => isKnown(known, w.en)).length;
    return (
      <main className="screen center">
        <div className="big-pic">{stars === 3 ? "🏆" : stars > 0 ? "🎉" : "💪"}</div>
        <h2>{stars === 3 ? "מושלם!" : stars > 0 ? "יפה מאוד!" : "כמעט! נסו שוב"}</h2>
        <p>{correct === 1 ? "תשובה נכונה אחת" : `${correct} תשובות נכונות`} מתוך {quiz.length}</p>
        <div className="result-stars"><Stars n={stars} /></div>
        <p>{knows === all.length ? "🎓 יודעים את כל המילים!" : `יודעים כבר ${knows} מתוך ${all.length}`}</p>
        <button className="btn wide next" onClick={() => learn(pickRound(all, known))}>לסבב הבא ←</button>
        <div className="row">
          <button className="btn ghost" onClick={() => learn(round)}>📖 ללמוד שוב</button>
          <button className="btn ghost" onClick={startQuiz}>🔁 תרגול חוזר</button>
        </div>
        <button className="btn ghost wide" onClick={onBack}>חזרה לרשימות</button>
      </main>
    );
  }

  const w = round[i];
  const last = i === round.length - 1;
  return (
    <main className="screen">
      <TopBar title={title} onBack={onBack} />
      <p className="muted center">לוחצים על הכרטיס כדי לשמוע ({i + 1}/{round.length})</p>
      <button className="card big-card" onClick={() => speak(w.en)}>
        <div className={w.en.length > 12 ? "word sentence" : "word"} dir="ltr">{w.en}</div>
        <div className="word-he">{w.he}</div>
      </button>
      <div className="row">
        <button className="btn ghost" onClick={() => speak(w.en, { slow: true })}>🐢 לאט</button>
        {last ? <button className="btn" onClick={startQuiz}>לחידון! 🎯</button>
          : <button className="btn" onClick={() => { setI(i + 1); speak(round[i + 1].en); }}>הבא ←</button>}
      </div>
      {!last && <button className="link" onClick={startQuiz}>לדלג לחידון</button>}
    </main>
  );
}
