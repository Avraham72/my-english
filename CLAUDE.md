# CLAUDE.md

My English: the Katun family's English-learning app for the owner's kids (a 6-year-old starting from zero and a
12-year-old). The owner speaks Hebrew (often voice-typed and garbled): answer in Hebrew. `README.md` (Hebrew) describes
the app for the family; `docs/PLAN.md` (Hebrew) is the full plan: lesson kinds, the levels table, songs, later ideas.

## Basics
- Vite 7 + React 19 + TypeScript, a PWA (`vite-plugin-pwa`, autoUpdate). No server of our own, no AI, free.
  The lessons work offline; songs use the internet (the YouTube video, finding lyrics, translation), and so do the
  family's word lists for translation and the first picture/PDF.
- Hosting: GitHub Pages from the **public** repo github.com/Avraham72/my-english → https://avraham72.github.io/my-english/.
  Every push to `main` deploys by itself (`.github/workflows/pages.yml`, ~1-2 min). Check a deploy with
  `gh run watch`, then grep the live `assets/index-*.js` for a new string.
- Installed on iPhone via Safari → Share → Add to Home Screen; Android via Chrome → ⋮ → Install app. After an update the
  phone needs the app closed and reopened (sometimes twice). The home-screen icon only changes by reinstalling.
- An Android APK is planned (wrap the same app with Capacitor) - not started.

## Commands
- `npm run dev` → http://localhost:5174 (`.claude/launch.json` "my-english"; if the preview tool can't find it, run
  `npx vite --port 5174 --strictPort` in the background).
- `npm run build` = type check (`tsc --noEmit`) + build into `dist/`. There are no tests: check in the browser at phone
  size (375x812).
- `npm run icons` = the PNG icons from `public/icon.svg` (`scripts/make-icons.mjs`: rounded 192/512, a full-square
  `apple-touch-icon`, a maskable one at 80%).
- Windows: write files without a BOM (Node / the Write tool); `git commit -F <file>` for messages; some files are CRLF,
  so Node string replaces may miss - use the Edit tool or normalize `\r\n` first. Never pass backticks inside
  `node -e "..."` (bash eats them): put the script in a file with a quoted heredoc.

## Code map
- `src/App.tsx` - the screens state machine (profiles, new-profile, home, level, lesson, songs, song, song-edit, words, words-edit, words-practice), the
  "next step" after a quiz (`nextLesson`: next lesson, else the next level's first), and the fixed top bar.
- `src/content/` - all the learning content:
  - `types.ts` - lesson kinds: `letters`, `words` (also sentences), `order`, `dialog`, `story`, `song`.
  - `level0.ts`..`level9.ts` - the 10 levels (0 letters ... 8 academic, 9 experts / C1-C2). `levels.ts` = the list,
    `itemCount`, and dev-mode checks (≥4 items a lesson, unique ids, unique pictures in a words lesson, valid answers).
  - `songs.ts` - the built-in songs: **public-domain only**.
- `src/lib/`:
  - `quiz.ts` - turns a lesson into questions: "choice" (4 answers; picture answers show their Hebrew under them) and
    "order" (words to put in order; the sentence is read aloud in English). Songs: missing word, a line in order, what a
    word means (needs 4 words with Hebrew).
  - `speech.ts` - the phone's own voice (speechSynthesis, en-US + Hebrew for instructions). Android traps handled:
    cancel only while speaking and speak 80 ms later, `resume()` first, voices with `_`. A 3 s watchdog shows a
    "no sound" notice. `onDone(stopped)` per utterance (onend, or a poll because Android may never fire it),
    `isSpeaking`/`onSpeaking`/`stopSpeaking` for the stop button. Letters are said as "the letter A" (spelled names
    like "ay" were read as "I").
  - `profiles.ts` / `progress.ts` - children and their stars (best per lesson), localStorage. Every level and lesson
    is open: the child picks freely (no unlocking).
  - `songs.ts` - the family's own songs (localStorage `my-english-songs`, this phone only), YouTube id from a link.
  - `lyrics.ts` - from a YouTube link: the title (YouTube oEmbed, then noembed.com), the lyrics (lrclib.net, free, no
    key), and `pickWords` (words to learn, with Hebrew from the levels' dictionary).
  - `translate.ts` - Hebrew for song lines/words via MyMemory (free, no key, ~5,000 characters a day per phone;
    Google's free endpoint answers 429). Machine translation: the UI says to check it.
  - `wordlists.ts` - the family's word lists (localStorage `my-english-wordlists`, shared on the phone) and what each child
    knows (`my-english-w-<profile id>`: right answers in a row, 2 = known, -1 = last one wrong), `pickRound` (10 words).
  - `parseWords.ts` - any text → English + Hebrew pairs, by alphabet; `ocr` handles short Hebrew misread as Latin.
  - `cleanPicture.ts` - two cleaned versions of every photo (stripes of a photographed screen, shadows) and the score that
    picks the better reading.
  - `importFile.ts` - reads a picture (tesseract.js), PDF (pdfjs), docx/xlsx (fflate), txt/csv **on the phone**; all lazy.
    The OCR files are served from `ocr/` by the `ocrFiles` plugin in `vite.config.ts` (from node_modules, not in git),
    kept out of the PWA precache and cached on first use (`runtimeCaching`).
    Traps: tesseract.js 7 fails when languages are passed as data objects (use `langPath`); page mode 4 (single column)
    read tables best; "📷 לצלם" is a separate input with `capture`, since some Android choosers show only the gallery.
    Before changing the cleaning, compare on several kinds of photos: evening the light fixes some and ruins others.
  - `auth.ts` - **unfinished and unused**: an admin password + recovery code and hashed 4-digit child codes, all on the
    phone (`Profile.pin` is the optional field for it). Parked when the owner chose to keep everything on the phone
    for now; the real wish (a parent who sees every child's progress from his own phone and is the only one who
    deletes) needs the cloud - see below.
- `src/screens/` - `Levels.tsx` (home + a level), `Lesson.tsx` (learn cards → quiz → result; the story reader and the
  ordering exercise with ✕ and drag-and-drop by pointer events), `Songs.tsx` (list, editor with automatic lyrics and
  translation, the song screen with the YouTube video pinned on top), `Words.tsx` (the word lists, their editor, practice), `Reader.tsx` (the playback bar for long texts:
  ⏮ ⏹ ▶/⏸ ⏭, sentence by sentence; pause = stop and remember the sentence), `Profiles.tsx`, `ui.tsx` (top bar,
  stars, the no-sound notice, the floating stop button).
- Styles: `src/styles.css` (base) + `src/vivid.css` (the theme, on by default; `?calm` in the address turns it off):
  a **deep purple background** (picked 20/12/2026 from `docs/bg-options-dark.png`, option 6), light text on the
  background and dark text inside cards, sticker-like outlines, a full color per level card (level 9 black with a gold
  outline). `theme-color` in `index.html` / `vite.config.ts` follows the background.

## Rules
- The repo is public: **kids' names, family photos or personal details never go into it** (names live on the phone
  only). Test data uses made-up names. The commit email is the GitHub noreply address set in this repo's git config.
- **No copyrighted lyrics in the repo**: built-in songs are public-domain only; other songs are fetched or pasted on
  the phone and stay there.
- UI text is Hebrew, right to left; every English word or sentence is wrapped in `dir="ltr"`.
- Keep `docs/PLAN.md` in step with the code (lesson kinds, the levels table, songs). It has CRLF line endings: edit it
  with the Edit tool.
- Commit and push only when the owner asks (he usually says "publish").
- Later, if the owner asks: move profiles and stars to Supabase (a parent account that sees every child's progress
  from his own phone and is the only one who can delete a child; kids sign in with name + 4-digit code and may create
  a profile but not delete; stars kept locally and synced). Use a new free project in a **separate Supabase
  organization** from his dating-app project (an extra project in a Pro org costs ~$10/month). Until then everything
  stays on the phone (decided 20/12/2026).
