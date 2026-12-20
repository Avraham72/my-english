import { useState } from "react";
import type { SongLesson } from "../content/songs";
import type { Progress } from "../lib/progress";
import { formFromSong, isMine, newSongId, songFromForm, youtubeId } from "../lib/songs";
import { speak } from "../lib/speech";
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
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const ready = f.title.trim() && f.lyrics.trim();
  const badLink = f.youtube.trim() && !youtubeId(f.youtube);

  return (
    <main className="screen">
      <TopBar title={song ? "עריכת שיר" : "שיר חדש"} onBack={onBack} />
      <label className="field">
        <span>שם השיר</span>
        <input value={f.title} onChange={set("title")} placeholder="למשל: Happy Birthday" dir="auto" />
      </label>
      <label className="field">
        <span>קישור ליוטיוב (לא חובה)</span>
        <input value={f.youtube} onChange={set("youtube")} placeholder="https://www.youtube.com/watch?v=..." dir="ltr" inputMode="url" />
        {badLink && <span className="field-error">זה לא נראה כמו קישור לסרטון ביוטיוב.</span>}
      </label>
      <label className="field">
        <span>מילות השיר באנגלית: כל שורה בשורה נפרדת</span>
        <textarea value={f.lyrics} onChange={set("lyrics")} rows={8} dir="ltr" placeholder={"Twinkle, twinkle, little star,\nHow I wonder what you are!"} />
        <span className="muted">אפשר להעתיק את המילים מאתר של מילות שירים ולהדביק כאן. הן נשמרות רק בטלפון הזה.</span>
      </label>
      <label className="field">
        <span>תרגום לעברית (לא חובה): שורה מול שורה</span>
        <textarea value={f.translation} onChange={set("translation")} rows={6} dir="rtl" placeholder={"נצנץ, נצנץ, כוכב קטן,\nכמה אני תוהה מה אתה!"} />
      </label>
      <label className="field">
        <span>מילים ללמוד (לא חובה): מילה = תרגום, כל אחת בשורה</span>
        <textarea value={f.words} onChange={set("words")} rows={5} dir="auto" placeholder={"star = כוכב\nsky = שמיים"} />
        <span className="muted">עם 4 מילים או יותר, החידון ישאל גם מה פירוש המילים.</span>
      </label>
      <button className="btn wide" disabled={!ready} onClick={() => ready && onSave(songFromForm(f))}>💾 שמירה</button>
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
  const vid = youtubeId(song.youtube);
  const hasHe = song.lines.some((l) => l.he);
  const search = `https://www.youtube.com/results?search_query=${encodeURIComponent(song.title + " song for kids")}`;

  return (
    <main className="screen">
      <TopBar title={song.title} onBack={onBack} />
      {vid ? (
        playing ? (
          <div className="video">
            <iframe src={`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&playsinline=1&rel=0`} title={song.title}
              allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          </div>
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
        <button className="btn ghost" onClick={() => song.lines.forEach((l, i) => speak(l.en, { slow: true, queue: i > 0 }))}>🔊 להקריא לאט</button>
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
