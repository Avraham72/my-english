import { useState } from "react";
import type { Lesson } from "./content/types";
import { loadCurrentId, loadProfiles, saveCurrentId, saveProfiles, type Profile } from "./lib/profiles";
import { deleteProgress, loadProgress, saveStars, type Progress } from "./lib/progress";
import { speakHe } from "./lib/speech";
import LessonScreen from "./screens/Lesson";
import { HomeScreen, LevelScreen } from "./screens/Levels";
import { NewProfileScreen, ProfilesScreen } from "./screens/Profiles";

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

  const pick = (p: Profile) => {
    setProfile(p); saveCurrentId(p.id); setProgress(loadProgress(p.id)); setScreen({ name: "home" });
  };

  if (screen.name === "new-profile" || (!profile && profiles.length === 0))
    return <NewProfileScreen
      onBack={profiles.length ? () => setScreen({ name: "profiles" }) : undefined}
      onSave={(p) => { const list = [...profiles, p]; setProfiles(list); saveProfiles(list); pick(p); }} />;

  if (screen.name === "profiles" || !profile)
    return <ProfilesScreen profiles={profiles} onPick={pick} onAdd={() => setScreen({ name: "new-profile" })}
      onDelete={(p) => {
        const list = profiles.filter((x) => x.id !== p.id);
        setProfiles(list); saveProfiles(list); deleteProgress(p.id);
        if (profile?.id === p.id) { setProfile(null); saveCurrentId(null); }
      }} />;

  if (screen.name === "level")
    return <LevelScreen levelIndex={screen.level} profile={profile} progress={progress}
      onBack={() => setScreen({ name: "home" })}
      onOpen={(lesson) => {
        if (profile.young && lesson.kind !== "story") speakHe("לוחצים על התמונה כדי לשמוע");
        setScreen({ name: "lesson", level: screen.level, lesson });
      }} />;

  if (screen.name === "lesson")
    return <LessonScreen lesson={screen.lesson} young={profile.young}
      onBack={() => setScreen({ name: "level", level: screen.level })}
      onDone={(stars) => setProgress((p) => saveStars(profile.id, p, screen.lesson.id, stars))} />;

  return <HomeScreen profile={profile} progress={progress}
    onOpen={(level) => setScreen({ name: "level", level })}
    onSwitch={() => setScreen({ name: "profiles" })} />;
}
