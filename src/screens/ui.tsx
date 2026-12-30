import { useEffect, useRef, useState, type ReactNode } from "react";
import { isSpeaking, onSpeaking, onSpeechStatus, speak, speechStatus, stopSpeaking } from "../lib/speech";

const isAndroid = /android/i.test(navigator.userAgent);
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

/** Shown when the phone didn't speak: what to check, and a button to try again. */
export function SpeechNotice() {
  const [status, setStatus] = useState(speechStatus);
  const [closed, setClosed] = useState(false);
  useEffect(() => onSpeechStatus(setStatus), []);
  if (status !== "silent" || closed) return null;
  return (
    <div className="notice" role="alert">
      <b>🔇 לא שומעים את הקול?</b>
      <ul>
        <li>מגבירים את עוצמת הקול של המדיה בטלפון.</li>
        {isIos && <li>באייפון: מכבים את מצב השקט (המתג בצד הטלפון).</li>}
        {isAndroid && (
          <li>
            באנדרואיד: בהגדרות של הטלפון מחפשים "טקסט לדיבור", בוחרים את המנוע של Google, ובהגדרות שלו
            מורידים קול באנגלית (ובעברית, בשביל ההוראות).
          </li>
        )}
        <li>אם זה לא עוזר, פותחים את האפליקציה ב-Chrome (באנדרואיד) או בספארי (באייפון).</li>
      </ul>
      <div className="row">
        <button className="btn ghost" onClick={() => speak("Hello! Let's learn English.")}>🔊 לנסות שוב</button>
        <button className="btn ghost" onClick={() => setClosed(true)}>סגירה</button>
      </div>
    </div>
  );
}

export function TopBar({ title, onBack, end }: { title: string; onBack?: () => void; end?: ReactNode }) {
  return (
    <div className="topbar">
      {onBack && <button className="back" onClick={onBack} aria-label="חזרה">→</button>}
      <h1>{title}</h1>
      {end && <div className="topbar-end">{end}</div>}
    </div>
  );
}

export const Stars = ({ n }: { n: number }) => <>{"⭐".repeat(n)}{"☆".repeat(3 - n)}</>;

/** The fixed bar at the top of every screen: home, songs, the family's word lists, and the child (tap to switch child). */
export function AppBar({ profile, active, onHome, onSongs, onWords, onProfile }: {
  profile: { name: string; avatar: string }; active: "home" | "songs" | "words";
  onHome: () => void; onSongs: () => void; onWords: () => void; onProfile: () => void;
}) {
  // its height, for what stays pinned under it (the song video)
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty("--appbar-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <nav className="appbar" ref={ref}>
      <div className="appbar-inner">
        <button className={`appbar-btn ${active === "home" ? "on" : ""}`} onClick={onHome}>🏠<span>בית</span></button>
        <button className={`appbar-btn ${active === "songs" ? "on" : ""}`} onClick={onSongs}>🎵<span>שירים</span></button>
        <button className={`appbar-btn ${active === "words" ? "on" : ""}`} onClick={onWords}>📝<span>מילים</span></button>
        <button className="appbar-btn who-btn" onClick={onProfile} aria-label="החלפת ילד">
          <span className="who-avatar">{profile.avatar}</span><span className="who-name">{profile.name}</span><span className="muted">⇄</span>
        </button>
      </div>
    </nav>
  );
}

/** A stop button that shows while something is being read, on every screen. */
export function StopSpeech() {
  const [on, setOn] = useState(isSpeaking);
  useEffect(() => onSpeaking(setOn), []);
  if (!on) return null;
  return <button className="stop-speech" onClick={stopSpeaking} aria-label="לעצור את ההקראה">⏹<span>עצירה</span></button>;
}
