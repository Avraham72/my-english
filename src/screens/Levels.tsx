import { LEVELS, type Lesson, type Level } from "../content/levels";
import type { Profile } from "../lib/profiles";
import { lessonOpen, levelOpen, levelStars, type Progress } from "../lib/progress";
import { canSpeak } from "../lib/speech";
import { Stars, TopBar } from "./ui";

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
      </header>
      {LEVELS.map((level, i) => {
        const open = levelOpen(i, progress, profile);
        const max = level.lessons.length * 3;
        return (
          <button key={level.id} className="card level" style={{ borderColor: level.color, ["--c" as string]: level.color }}
            disabled={!open} onClick={() => onOpen(i)}>
            <div className="level-title" style={{ color: level.color }}>{open ? "" : "🔒 "}{level.title}</div>
            <div className="muted">{level.subtitle}</div>
            <div className="stars-line">⭐ {levelStars(level, progress)} / {max}</div>
          </button>
        );
      })}
      {!canSpeak && <p className="muted center">שימו לב: הדפדפן הזה לא יודע להקריא, אז לא תשמעו את המילים.</p>}
    </main>
  );
}

export function LevelScreen({ levelIndex, profile, progress, onBack, onOpen, onLevel }:
  { levelIndex: number; profile: Profile; progress: Progress; onBack: () => void; onOpen: (l: Lesson) => void;
    onLevel: (i: number) => void }) {
  const level: Level = LEVELS[levelIndex];
  return (
    <main className="screen">
      <TopBar title={level.title} onBack={onBack} />
      {/* switching between levels without going back: the open ones can be tapped */}
      <div className="level-tabs" aria-label="רמות">
        {LEVELS.map((l, i) => {
          const open = levelOpen(i, progress, profile);
          return (
            <button key={l.id} className={`level-tab ${i === levelIndex ? "on" : ""}`} disabled={!open}
              style={{ ["--c" as string]: l.color }} onClick={() => onLevel(i)} aria-label={l.title}>
              {open ? i : "🔒"}
            </button>
          );
        })}
      </div>
      <div className="grid">
        {level.lessons.map((lesson, i) => {
          const open = lessonOpen(levelIndex, i, progress, profile);
          return (
            <button key={lesson.id} className="card tile" disabled={!open} onClick={() => onOpen(lesson)}>
              <div className="tile-pic">{open ? lesson.pic : "🔒"}</div>
              <div className="tile-title" dir="auto">{lesson.title}</div>
              <div className="tile-stars"><Stars n={progress[lesson.id] ?? 0} /></div>
            </button>
          );
        })}
      </div>
    </main>
  );
}
