import { useState, type ReactNode } from "react";
import { LEVELS } from "./content/levels";
import type { SongLesson } from "./content/songs";
import type { Lesson } from "./content/types";
import { loadCurrentId, loadProfiles, saveCurrentId, saveProfiles, type Profile } from "./lib/profiles";
import { deleteProgress, loadProgress, saveStars, type Progress } from "./lib/progress";
import { allSongs, loadMySongs, saveMySongs } from "./lib/songs";
import { speakHe } from "./lib/speech";
import { loadKnown, loadLists, loadPicked, saveAnswer, saveLists, savePicked, type Known, type WordList } from "./lib/wordlists";
import LessonScreen from "./screens/Lesson";
import { HomeScreen, LevelScreen } from "./screens/Levels";
import { NewProfileScreen, ProfilesScreen } from "./screens/Profiles";
import { SongEditor, SongsScreen } from "./screens/Songs";
import { WordListEditor, WordListsScreen, WordsPractice } from "./screens/Words";
import { AppBar, SpeechNotice, StopSpeech } from "./screens/ui";

type Screen =
  | { name: "profiles" }
  | { name: "new-profile" }
  | { name: "home" }
  | { name: "level"; level: number }
  | { name: "lesson"; level: number; lesson: Lesson }
  | { name: "songs" }
  | { name: "song"; song: SongLesson }
  | { name: "song-edit"; song?: SongLesson }
  | { name: "words" }
  | { name: "words-edit"; list?: WordList }
  | { name: "words-practice"; lists: WordList[] };

/** The lesson after this one: the next in its level, else the first of the next level. */
function nextLesson(level: number, lessonId: string): { level: number; lesson: Lesson } | null {
  const i = LEVELS[level].lessons.findIndex((l) => l.id === lessonId);
  if (i + 1 < LEVELS[level].lessons.length) return { level, lesson: LEVELS[level].lessons[i + 1] };
  for (let n = level + 1; n < LEVELS.length; n++) if (LEVELS[n].lessons.length) return { level: n, lesson: LEVELS[n].lessons[0] };
  return null;
}

export default function App() {
  const [profiles, setProfiles] = useState<Profile[]>(loadProfiles);
  const [profile, setProfile] = useState<Profile | null>(() => profiles.find((p) => p.id === loadCurrentId()) ?? null);
  const [progress, setProgress] = useState<Progress>(() => (profile ? loadProgress(profile.id) : {}));
  const [mySongs, setMySongs] = useState<SongLesson[]>(loadMySongs);
  const [lists, setLists] = useState<WordList[]>(loadLists);
  const [picked, setPicked] = useState<string[]>(loadPicked);
  const [known, setKnown] = useState<Known>(() => (profile ? loadKnown(profile.id) : {}));
  const [screen, setScreen] = useState<Screen>(() =>
    profile ? { name: "home" } : profiles.length ? { name: "profiles" } : { name: "new-profile" });
  const songs = allSongs(mySongs);

  const pick = (p: Profile, then: Screen = { name: "home" }) => {
    setProfile(p); saveCurrentId(p.id); setProgress(loadProgress(p.id)); setKnown(loadKnown(p.id)); setScreen(then);
  };
  const openLesson = (level: number, lesson: Lesson) => {
    if (profile?.young && lesson.kind !== "story") speakHe("לוחצים על הכרטיס כדי לשמוע");
    setScreen({ name: "lesson", level, lesson });
  };
  const stars = (lessonId: string) => (n: number) => {
    if (profile) setProgress((p) => saveStars(profile.id, p, lessonId, n));
  };

  const storeLists = (l: WordList[]) => { setLists(l); saveLists(l); };
  const storePicked = (ids: string[]) => { setPicked(ids); savePicked(ids); };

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
    view = <LevelScreen levelIndex={screen.level} progress={progress}
      onBack={() => setScreen({ name: "home" })}
      onLevel={(level) => setScreen({ name: "level", level })}
      onOpen={(lesson) => openLesson(screen.level, lesson)} />;
  else if (screen.name === "lesson") {
    const next = nextLesson(screen.level, screen.lesson.id);
    view = <LessonScreen key={screen.lesson.id} lesson={screen.lesson} young={profile.young}
      onBack={() => setScreen({ name: "level", level: screen.level })}
      onDone={stars(screen.lesson.id)}
      next={next ? { title: next.lesson.title, go: () => openLesson(next.level, next.lesson) } : undefined} />;
  } else if (screen.name === "songs")
    view = <SongsScreen songs={songs} progress={progress}
      onOpen={(song) => setScreen({ name: "song", song })}
      onAdd={() => setScreen({ name: "song-edit" })}
      onEdit={(song) => setScreen({ name: "song-edit", song })} />;
  else if (screen.name === "song") {
    const i = songs.findIndex((s) => s.id === screen.song.id);
    const next = songs[i + 1];
    view = <LessonScreen key={screen.song.id} lesson={screen.song} young={profile.young} backLabel="חזרה לשירים"
      onBack={() => setScreen({ name: "songs" })}
      onDone={stars(screen.song.id)}
      next={next ? { title: next.title, go: () => setScreen({ name: "song", song: next }) } : undefined} />;
  } else if (screen.name === "song-edit") {
    const editing = screen.song;
    view = <SongEditor song={editing} onBack={() => setScreen({ name: "songs" })}
      onSave={(s) => {
        const list = editing ? mySongs.map((x) => (x.id === s.id ? s : x)) : [s, ...mySongs];
        setMySongs(list); saveMySongs(list); setScreen({ name: "song", song: s });
      }}
      onDelete={editing ? () => {
        const list = mySongs.filter((x) => x.id !== editing.id);
        setMySongs(list); saveMySongs(list); setScreen({ name: "songs" });
      } : undefined} />;
  } else if (screen.name === "words")
    view = <WordListsScreen lists={lists} known={known} picked={picked} onPick={storePicked}
      onAdd={() => setScreen({ name: "words-edit" })}
      onEdit={(list) => setScreen({ name: "words-edit", list })}
      onPractice={(l) => setScreen({ name: "words-practice", lists: l })} />;
  else if (screen.name === "words-edit") {
    const editing = screen.list;
    view = <WordListEditor list={editing} onBack={() => setScreen({ name: "words" })}
      onSave={(l) => {
        storeLists(editing ? lists.map((x) => (x.id === l.id ? l : x)) : [l, ...lists]);
        if (!editing) storePicked([l.id]); // a new list is the one to practice now
        setScreen({ name: "words" });
      }}
      onDelete={editing ? () => {
        storeLists(lists.filter((x) => x.id !== editing.id));
        storePicked(picked.filter((id) => id !== editing.id));
        setScreen({ name: "words" });
      } : undefined} />;
  } else if (screen.name === "words-practice")
    view = <WordsPractice lists={screen.lists} known={known} young={profile.young}
      onBack={() => setScreen({ name: "words" })}
      onAnswer={(en, ok) => setKnown((k) => saveAnswer(profile.id, k, en, ok))} />;
  else
    view = <HomeScreen progress={progress} onOpen={(level) => setScreen({ name: "level", level })} />;

  // the fixed top bar: on every screen once a child is chosen
  const inApp = profile && screen.name !== "profiles" && screen.name !== "new-profile";
  const section = screen.name.startsWith("song") ? "songs" : screen.name.startsWith("words") ? "words" : "home";
  return (
    <>
      {inApp && <AppBar profile={profile} active={section}
        onHome={() => setScreen({ name: "home" })}
        onSongs={() => setScreen({ name: "songs" })}
        onWords={() => setScreen({ name: "words" })}
        onProfile={() => setScreen({ name: "profiles" })} />}
      {view}
      <StopSpeech />
      <SpeechNotice />
    </>
  );
}
