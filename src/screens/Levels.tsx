import { LEVELS, type Lesson, type Level } from "../content/levels";
import type { Profile } from "../lib/profiles";
import { levelStars, type Progress } from "../lib/progress";
import { canSpeak } from "../lib/speech";
import { Stars, TopBar } from "./ui";

// Every level and lesson is open: the child picks what to play (stars still show how far they got).

export function HomeScreen({ profile, progress, onOpen, onSwitch }:
  { profile: Profile; progress: Progress; onOpen: (i: number) => void; onSwitch: () => void }) {
  const total = LEVELS.reduce((s, l) => s + levelStars(l, progress), 0);
  return (
    <main className="screen">
      <div className="topbar">
        <button className="who" onClick={onSwitch} aria-label="החלפת ילד">
          <span className="who-avatar">{profile.avatar}</span>
          <span>{profile.name}</span>
          <span className="muted">⇄</span>
        </button>
        <div className="topbar-end total">⭐ {total}</div>
      </div>
      <header className="hero small">
        <div className="logo" dir="ltr">My English</div>
        <div className="family">משפחת הקטונים</div>
      </header>
      {LEVELS.map((level, i) => (
        <button key={level.id} className="card level" style={{ borderColor: level.color, ["--c" as string]: level.color }}
          onClick={() => onOpen(i)}>
          <div className="level-title" style={{ color: level.color }}>{level.title}</div>
          <div className="muted">{level.subtitle}</div>
          <div className="stars-line">⭐ {levelStars(level, progress)} / {level.lessons.length * 3}</div>
        </button>
      ))}
      {!canSpeak && <p className="muted center">שימו לב: הדפדפן הזה לא יודע להקריא, אז לא תשמעו את המילים.</p>}
    </main>
  );
}

export function LevelScreen({ levelIndex, progress, onBack, onOpen, onLevel }:
  { levelIndex: number; progress: Progress; onBack: () => void; onOpen: (l: Lesson) => void;
    onLevel: (i: number) => void }) {
  const level: Level = LEVELS[levelIndex];
  return (
    <main className="screen">
      <TopBar title={level.title} onBack={onBack} />
      {/* switching between levels without going back */}
      <div className="level-tabs" aria-label="רמות">
        {LEVELS.map((l, i) => (
          <button key={l.id} className={`level-tab ${i === levelIndex ? "on" : ""}`}
            style={{ ["--c" as string]: l.color }} onClick={() => onLevel(i)} aria-label={l.title}>
            {i}
          </button>
        ))}
      </div>
      <div className="grid">
        {level.lessons.map((lesson) => (
          <button key={lesson.id} className="card tile" onClick={() => onOpen(lesson)}>
            <div className="tile-pic">{lesson.pic}</div>
            <div className="tile-title" dir="auto">{lesson.title}</div>
            <div className="tile-stars"><Stars n={progress[lesson.id] ?? 0} /></div>
          </button>
        ))}
      </div>
    </main>
  );
}
