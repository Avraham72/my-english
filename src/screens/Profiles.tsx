import { useState } from "react";
import { LEVELS } from "../content/levels";
import { AVATARS, newId, type Profile } from "../lib/profiles";
import { TopBar } from "./ui";

export function ProfilesScreen({ profiles, onPick, onAdd, onDelete }:
  { profiles: Profile[]; onPick: (p: Profile) => void; onAdd: () => void; onDelete: (p: Profile) => void }) {
  const [manage, setManage] = useState(false);
  return (
    <main className="screen">
      <header className="hero">
        <div className="logo" dir="ltr">My English</div>
        <div className="family">משפחת הקטונים</div>
        <p>מי לומד היום?</p>
      </header>
      <div className="grid">
        {profiles.map((p) => (
          <div key={p.id} className="profile-wrap">
            <button className="card tile" onClick={() => onPick(p)}>
              <div className="tile-pic">{p.avatar}</div>
              <div className="tile-title">{p.name}</div>
            </button>
            {manage && (
              <button className="delete" aria-label={`למחוק את ${p.name}`}
                onClick={() => confirm(`למחוק את ${p.name}? כל הכוכבים יימחקו.`) && onDelete(p)}>🗑️</button>
            )}
          </div>
        ))}
        <button className="card tile add" onClick={onAdd}>
          <div className="tile-pic">➕</div>
          <div className="tile-title">ילד/ה חדש/ה</div>
        </button>
      </div>
      {profiles.length > 0 && (
        <button className="link" onClick={() => setManage(!manage)}>{manage ? "סיום" : "ניהול פרופילים"}</button>
      )}
    </main>
  );
}

export function NewProfileScreen({ onSave, onBack }: { onSave: (p: Profile) => void; onBack?: () => void }) {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [young, setYoung] = useState<boolean | null>(null);
  const [startLevel, setStartLevel] = useState(2);

  const ready = name.trim() && young !== null;
  const save = () => ready && onSave({ id: newId(), name: name.trim(), avatar, young: !!young, startLevel: young ? 0 : startLevel });

  return (
    <main className="screen">
      <TopBar title="ילד/ה חדש/ה" onBack={onBack} />
      <label className="field">
        <span>שם</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="השם של הילד/ה" />
      </label>

      <div className="field">
        <span>דמות</span>
        <div className="avatars">
          {AVATARS.map((a) => (
            <button key={a} className={`avatar ${a === avatar ? "on" : ""}`} onClick={() => setAvatar(a)}>{a}</button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>מאיפה מתחילים?</span>
        <button className={`card choice ${young === true ? "on" : ""}`} onClick={() => setYoung(true)}>
          <b>🐣 קטן/ה - עוד לא קורא/ת</b>
          <span className="muted">מתחילים מהאותיות. ההוראות מוקראות בעברית, והחידונים לפי שמיעה.</span>
        </button>
        <button className={`card choice ${young === false ? "on" : ""}`} onClick={() => setYoung(false)}>
          <b>🦅 גדול/ה - כבר קורא/ת</b>
          <span className="muted">בוחרים מאיזו רמה להתחיל. אפשר לעבור לכל רמה בכל זמן.</span>
        </button>
      </div>

      {young === false && (
        <div className="field">
          <span>רמת התחלה</span>
          <div className="list">
            {LEVELS.map((l, i) => (
              <button key={l.id} className={`card choice small ${startLevel === i ? "on" : ""}`} onClick={() => setStartLevel(i)}>
                {l.title}
              </button>
            ))}
          </div>
        </div>
      )}

      <button className="btn wide" disabled={!ready} onClick={save}>יאללה, מתחילים! 🚀</button>
    </main>
  );
}
