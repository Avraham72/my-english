import { useEffect, useRef, useState } from "react";
import { speak, stopSpeaking } from "../lib/speech";

// Reading a long text aloud, sentence by sentence, with a playback bar: play / pause / stop, previous / next.
// Tapping a sentence jumps there and reads only it; ▶ then goes on from there to the end.
// Pause = stop the sentence and remember where we were (pause() itself is unreliable on Android), so ▶ reads that
// sentence again from its start.

export type Reader = {
  at: number; // the sentence we are on
  mode: "idle" | "playing" | "one" | "paused";
  play: () => void;
  pause: () => void;
  stop: () => void;
  jump: (i: number) => void;
  next: () => void;
  prev: () => void;
};

export function useReader(lines: string[], slow = false): Reader {
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState<Reader["mode"]>("idle");
  const run = useRef(0); // each start gets a number: the end of an older one changes nothing

  const read = (i: number, goOn: boolean) => {
    if (i < 0 || i >= lines.length) return;
    const me = ++run.current;
    setAt(i);
    setMode(goOn ? "playing" : "one");
    speak(lines[i], {
      slow,
      onDone: (stopped) => {
        if (run.current !== me || stopped) return;
        if (goOn && i + 1 < lines.length) read(i + 1, true);
        else { setMode("idle"); if (goOn) setAt(0); } // the end: the next ▶ starts over
      },
    });
  };

  // leaving the screen stops the reading
  useEffect(() => () => { run.current++; stopSpeaking(); }, []);

  const halt = () => { run.current++; stopSpeaking(); };
  return {
    at, mode,
    play: () => read(at, true),
    pause: () => { halt(); setMode("paused"); },
    stop: () => { halt(); setMode("idle"); setAt(0); },
    jump: (i) => read(i, false),
    next: () => read(Math.min(at + 1, lines.length - 1), mode === "playing"),
    prev: () => read(Math.max(at - 1, 0), mode === "playing"),
  };
}

/** The bar: ⏮ ⏹ ▶/⏸ ⏭ and where we are. Left to right, like a player. */
export function ReaderBar({ r, total }: { r: Reader; total: number }) {
  const playing = r.mode === "playing";
  return (
    <div className="reader-bar" dir="ltr" role="toolbar" aria-label="נגן הקראה">
      <button className="rb" onClick={r.prev} disabled={r.at === 0} aria-label="המשפט הקודם">⏮</button>
      <button className="rb" onClick={r.stop} aria-label="עצירה">⏹</button>
      {playing
        ? <button className="rb main" onClick={r.pause} aria-label="השהיה">⏸</button>
        : <button className="rb main" onClick={r.play} aria-label={r.mode === "paused" ? "להמשיך" : "להקריא"}>▶</button>}
      <button className="rb" onClick={r.next} disabled={r.at >= total - 1} aria-label="המשפט הבא">⏭</button>
      <span className="rb-pos">{r.at + 1} / {total}</span>
    </div>
  );
}
