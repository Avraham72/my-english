import { useEffect, useState, type ReactNode } from "react";
import { onSpeechStatus, speak, speechStatus } from "../lib/speech";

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
