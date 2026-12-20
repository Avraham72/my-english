import { useState, type ReactNode } from "react";
import type { Lesson } from "./content/types";
import { loadCurrentId, loadProfiles, saveCurrentId, saveProfiles, type Profile } from "./lib/profiles";
import { deleteProgress, loadProgress, saveStars, type Progress } from "./lib/progress";
import { speakHe } from "./lib/speech";
import LessonScreen from "./screens/Lesson";
import { HomeScreen, LevelScreen } from "./screens/Levels";
import { NewProfileScreen, ProfilesScreen } from "./screens/Profiles";
import { SpeechNotice } from "./screens/ui";

type Screen =
  | { name: "profiles" }
  | { name: "new-profile" }
  | { name: "home" }
  | { name: "level"; level: number }
  | { name: "lesson"; level: number; lesson: Lesson };

export default function App() {
  const [profiles, setProfiles] = useState<Profile[]>(loadProfiles);
  const [profile, setProfile] = useState<Profile | null>(() => profiles.find((p) => p.id === loadCurrentId()) ?? null);
  const [progress, setProgress] = useState<Progress>(() => (profile ? loadProgress(profile.id) : {}));
  const [screen, setScreen] = useState<Screen>(() =>
    profile ? { name: "home" } : profiles.length ? { name: "profiles" } : { name: "new-profile" });

  const pick = (p: Profile, then: Screen = { name: "home" }) => {
    setProfile(p); saveCurrentId(p.id); setProgress(loadProgress(p.id)); setScreen(then);
  };

  let view: ReactNode;
  if (screen.name === "new-profile" || (!profile && profiles.length === 0))
    view = <NewProfileScreen
      onBack={profiles.length ? () => setScreen({ name: "profiles" }) : undefined}
      // a new child goes straight into the level chosen for them (the level list is one tap back)
      onSave={(p) => { const list = [...profiles, p]; setProfiles(list); saveProfiles(list); pick(p, { name: "level", level: p.startLevel }); }} />;
  else if (screen.name === "profiles" || !profile)
    view = <ProfilesScreen profiles={profiles} onPick={(p) => pick(p)} onAdd={() => setScreen({ name: "new-profile" })}
      onDelete={(p) => {
        const list = profiles.filter((x) => x.id !== p.id);
        setProfiles(list); saveProfiles(list); deleteProgress(p.id);
        if (profile?.id === p.id) { setProfile(null); saveCurrentId(null); }
      }} />;
  else if (screen.name === "level")
    view = <LevelScreen levelIndex={screen.level} profile={profile} progress={progress}
      onBack={() => setScreen({ name: "home" })}
      onLevel={(level) => setScreen({ name: "level", level })}
      onOpen={(lesson) => {
        if (profile.young && lesson.kind !== "story") speakHe("לוחצים על הכרטיס כדי לשמוע");
        setScreen({ name: "lesson", level: screen.level, lesson });
      }} />;
  else if (screen.name === "lesson")
    view = <LessonScreen lesson={screen.lesson} young={profile.young}
      onBack={() => setScreen({ name: "level", level: screen.level })}
      onDone={(stars) => setProgress((p) => saveStars(profile.id, p, screen.lesson.id, stars))} />;
  else
    view = <HomeScreen profile={profile} progress={progress}
      onOpen={(level) => setScreen({ name: "level", level })}
      onSwitch={() => setScreen({ name: "profiles" })} />;

  return <>{view}<SpeechNotice /></>;
}
