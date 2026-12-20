import { useEffect, useState } from "react";
import type { SongLesson } from "../content/songs";
import type { Progress } from "../lib/progress";
import { findSong, pickWords } from "../lib/lyrics";
import { translateLines } from "../lib/translate";
import { formFromSong, isMine, newSongId, songFromForm, youtubeId } from "../lib/songs";
import { isSpeaking, onSpeaking, speak, stopSpeaking } from "../lib/speech";
import { Stars, TopBar } from "./ui";

// ---------- the list of songs ----------
export function SongsScreen({ songs, progress, onOpen, onAdd, onEdit }:
  { songs: SongLesson[]; progress: Progress; onOpen: (s: SongLesson) => void; onAdd: () => void; onEdit: (s: SongLesson) => void }) {
  return (
    <main className="screen">
      <TopBar title="🎵 שירים" />
      <p className="muted center">לומדים אנגלית משירים: שומעים, שרים, ומתרגלים את המילים.</p>
      <div className="grid">
        {songs.map((s) => (
          <div key={s.id} className="profile-wrap">
            <button className="card tile" onClick={() => onOpen(s)}>
              <div className="tile-pic">{s.pic}</div>
              <div className="tile-title" dir="auto">{s.title}</div>
              <div className="tile-stars"><Stars n={progress[s.id] ?? 0} /></div>
            </button>
            {isMine(s) && <button className="delete" aria-label={`עריכת ${s.title}`} onClick={() => onEdit(s)}>✏️</button>}
          </div>
        ))}
        <button className="card tile add" onClick={onAdd}>
          <div className="tile-pic">➕</div>
          <div className="tile-title">שיר חדש</div>
        </button>
      </div>
    </main>
  );
}

// ---------- adding or editing a song ----------
export function SongEditor({ song, onSave, onDelete, onBack }:
  { song?: SongLesson; onSave: (s: SongLesson) => void; onDelete?: () => void; onBack: () => void }) {
  const [f, setF] = useState(() => (song ? formFromSong(song) : { id: newSongId(), title: "", youtube: "", lyrics: "", translation: "", words: "" }));
  const [find, setFind] = useState<{ state: "idle" | "busy" | "done" | "fail"; text?: string }>({ state: "idle" });
  const [error, setError] = useState("");
  const [tr, setTr] = useState<{ busy: boolean; text?: string; fail?: boolean }>({ busy: false });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => { setError(""); setF({ ...f, [k]: e.target.value }); };
  const badLink = f.youtube.trim() && !youtubeId(f.youtube);

  const wordsText = (lyrics: string) => pickWords(lyrics).map((w) => (w.he ? `${w.en} = ${w.he}` : w.en)).join("\n");

  // automatic Hebrew: the lines, and the words to learn that have no translation yet
  const translate = async (lyrics: string, words: string) => {
    setTr({ busy: true, text: "⏳ מתרגם לעברית..." });
    const he = await translateLines(lyrics.split(/\r?\n/), (d, all) => setTr({ busy: true, text: `⏳ מתרגם לעברית... ${d}/${all}` }));
    if (!he) return setTr({ busy: false, fail: true, text: "התרגום האוטומטי לא הצליח (אין אינטרנט, או שנגמרה המכסה היומית החינמית). אפשר לנסות שוב מחר, או לכתוב לבד." });
    const rows = words.split(/\r?\n/).filter((r) => r.trim());
    const bareWords = rows.filter((r) => !r.includes("=")).map((r) => r.trim());
    const wordHe = bareWords.length ? await translateLines(bareWords) : null;
    let i = 0;
    const newWords = rows.map((r) => {
      if (r.includes("=")) return r;
      const t = wordHe?.[i++];
      return t ? `${r.trim()} = ${t}` : r;
    }).join("\n");
    setF((cur) => ({ ...cur, translation: he.join("\n"), words: newWords || cur.words }));
    setTr({ busy: false, text: "✅ תורגם אוטומטית. זה תרגום של מכונה, ולכן כדאי לעבור עליו." });
  };

  // a pasted link: find the song's name and lyrics on the internet
  const lookUp = async (link: string) => {
    if (!youtubeId(link)) return;
    setFind({ state: "busy" });
    const r = await findSong(link);
    if (r.ok) {
      setF((cur) => ({
        ...cur, youtube: link, title: cur.title.trim() || r.song.title, lyrics: r.song.lyrics,
        words: cur.words.trim() || wordsText(r.song.lyrics),
      }));
      if (!f.translation.trim()) void translate(r.song.lyrics, f.words.trim() || wordsText(r.song.lyrics));
      setFind({ state: "done", text: `✅ מצאתי את "${r.song.title}" והעליתי את המילים. בודקים ושומרים.` });
    } else {
      setF((cur) => ({ ...cur, title: cur.title.trim() || r.title || "" }));
      setFind({ state: "fail", text: r.reason });
    }
  };

  const save = () => {
    if (!f.lyrics.trim()) return setError("חסרות מילות השיר. מדביקים קישור ליוטיוב כדי שאמצא אותן, או מחפשים בגוגל ומדביקים כאן.");
    if (!f.title.trim()) return setError("חסר שם לשיר.");
    // no words chosen: the app picks them from the lyrics
    onSave(songFromForm(f.words.trim() ? f : { ...f, words: wordsText(f.lyrics) }));
  };

  const google = `https://www.google.com/search?q=${encodeURIComponent((f.title.trim() || "song") + " lyrics")}`;

  return (
    <main className="screen">
      <TopBar title={song ? "עריכת שיר" : "שיר חדש"} onBack={onBack} />
      <label className="field">
        <span>קישור לשיר ביוטיוב</span>
        <input value={f.youtube} dir="ltr" inputMode="url" placeholder="https://www.youtube.com/watch?v=..."
          onChange={(e) => {
            const v = e.target.value;
            setError(""); setF({ ...f, youtube: v });
            // pasted a new link and no lyrics yet: look for them by itself
            if (youtubeId(v) && youtubeId(v) !== youtubeId(f.youtube) && !f.lyrics.trim()) void lookUp(v);
          }} />
        {badLink && <span className="field-error">זה לא נראה כמו קישור לסרטון ביוטיוב.</span>}
        <span className="muted">מדביקים קישור, והאפליקציה מוצאת לבד את שם השיר ואת המילים שלו (צריך אינטרנט).</span>
      </label>
      {youtubeId(f.youtube) && (
        <button className="btn ghost wide" disabled={find.state === "busy"} onClick={() => lookUp(f.youtube)}>
          {find.state === "busy" ? "⏳ מחפש את המילים..." : "🔎 למצוא את המילים של השיר"}
        </button>
      )}
      {find.text && <p className={find.state === "fail" ? "field-error" : "found"}>{find.text}</p>}

      <label className="field">
        <span>שם השיר</span>
        <input value={f.title} onChange={set("title")} placeholder="למשל: Happy Birthday" dir="auto" />
      </label>
      <label className="field">
        <span>מילות השיר באנגלית: כל שורה בשורה נפרדת</span>
        <textarea value={f.lyrics} onChange={set("lyrics")} rows={8} dir="ltr" placeholder={"Twinkle, twinkle, little star,\nHow I wonder what you are!"} />
        <a className="link" href={google} target="_blank" rel="noreferrer">🔍 לחפש את המילים בגוגל</a>
        <span className="muted">המילים נשמרות רק בטלפון הזה.</span>
      </label>
      <label className="field">
        <span>תרגום לעברית: שורה מול שורה</span>
        <textarea value={f.translation} onChange={set("translation")} rows={6} dir="rtl" placeholder={"נצנץ, נצנץ, כוכב קטן,\nכמה אני תוהה מה אתה!"} />
      </label>
      {f.lyrics.trim() && (
        <button className="btn ghost wide" disabled={tr.busy} onClick={() => translate(f.lyrics, f.words)}>🌐 לתרגם לעברית אוטומטית</button>
      )}
      {tr.text && <p className={tr.fail ? "field-error" : "found"}>{tr.text}</p>}
      <label className="field">
        <span>מילים ללמוד: מילה = תרגום, כל אחת בשורה</span>
        <textarea value={f.words} onChange={set("words")} rows={5} dir="auto" placeholder={"star = כוכב\nsky = שמיים"} />
        <span className="muted">אם משאירים ריק, האפליקציה בוחרת לבד מילים מהשיר. מילה בלי תרגום: כדאי להוסיף לה תרגום אחרי "=".</span>
      </label>
      {f.lyrics.trim() && (
        <button className="btn ghost wide" onClick={() => setF({ ...f, words: wordsText(f.lyrics) })}>✨ לבחור מילים מהשיר אוטומטית</button>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
      <button className="btn wide" onClick={save}>💾 שמירה</button>
      {onDelete && (
        <button className="btn ghost wide" onClick={() => confirm(`למחוק את השיר "${f.title}"?`) && onDelete()}>🗑️ מחיקת השיר</button>
      )}
    </main>
  );
}

// ---------- a song: the video, the lyrics and its words; then the exercises ----------
export function SongView({ song, onBack, onQuiz, canQuiz }:
  { song: SongLesson; onBack: () => void; onQuiz: () => void; canQuiz: boolean }) {
  const [showHe, setShowHe] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [reading, setReading] = useState(isSpeaking);
  useEffect(() => onSpeaking(setReading), []);
  const vid = youtubeId(song.youtube);
  const hasHe = song.lines.some((l) => l.he);
  const search = `https://www.youtube.com/results?search_query=${encodeURIComponent(song.title + " song for kids")}`;

  return (
    <main className="screen">
      <TopBar title={song.title} onBack={onBack} />
      {vid ? (
        playing ? (
          <div className="video-dock"><div className="video">
            <iframe src={`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&playsinline=1&rel=0`} title={song.title}
              allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          </div></div>
        ) : (
          <button className="card video-cover" onClick={() => setPlaying(true)}>
            <span className="big-pic small">▶️</span>
            <span>לנגן את השיר (צריך אינטרנט)</span>
          </button>
        )
      ) : (
        <a className="btn ghost wide link-btn" href={search} target="_blank" rel="noreferrer">▶️ לחפש את השיר ביוטיוב</a>
      )}

      <div className="row">
        {hasHe && <button className="btn ghost" onClick={() => setShowHe(!showHe)}>{showHe ? "להסתיר תרגום" : "תרגום לעברית"}</button>}
        {reading
          ? <button className="btn ghost" onClick={stopSpeaking}>⏹ לעצור</button>
          : <button className="btn ghost" onClick={() => song.lines.forEach((l, i) => speak(l.en, { slow: true, queue: i > 0 }))}>🔊 להקריא לאט</button>}
      </div>

      <div className="card story">
        {song.lines.map((l, i) => (
          <button key={i} className="story-line" onClick={() => speak(l.en, { slow: true })}>
            <span dir="ltr">{l.en}</span>
            {showHe && l.he && <span className="muted">{l.he}</span>}
          </button>
        ))}
      </div>
      <p className="muted center">לוחצים על שורה כדי לשמוע אותה לאט</p>

      {song.words.length > 0 && (
        <>
          <h2 className="section-title">מילים מהשיר</h2>
          <div className="word-chips">
            {song.words.map((w) => (
              <button key={w.en} className="chip word-chip" onClick={() => speak(w.en)}>
                <b dir="ltr">{w.en}</b>{w.he && <span>{w.he}</span>}
              </button>
            ))}
          </div>
        </>
      )}

      {canQuiz
        ? <button className="btn wide" onClick={onQuiz}>לתרגול! 🎯</button>
        : <p className="muted center">השיר קצר מדי לתרגול: צריך כמה שורות עם כמה מילים בכל אחת.</p>}
    </main>
  );
}
