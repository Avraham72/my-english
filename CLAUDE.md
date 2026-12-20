# CLAUDE.md

My English: an English-learning app for the owner's kids. The owner speaks Hebrew (often voice-typed): answer in Hebrew.

- Vite + React + TypeScript, a PWA (`vite-plugin-pwa`), fully offline, no server, no AI, free.
  Installed on iPhone via Safari → Add to Home Screen; Android via Chrome → Install app.
- UI is Hebrew RTL; every English word/sentence is wrapped in `dir="ltr"`. Colors: `src/styles.css` + the vivid theme
  `src/vivid.css` on top (on by default, `?calm` = the old soft colors). Icon proposals in `docs/icon-options/`.
- Content: `src/content/level0.ts`..`level9.ts` (types in `types.ts`: letters / words / order / dialog / story lessons, each ≥4 items;
  dev-mode checks in `levels.ts`). Quiz questions are made in `src/lib/quiz.ts`; screens in `src/screens/`.
- Songs: built-in public-domain songs only in `src/content/songs.ts` (never put copyrighted lyrics in the repo - it is
  public); the family adds songs on the phone (`src/lib/songs.ts`, localStorage). A song is a lesson of kind "song".
- Speech: the phone's own voice (`src/lib/speech.ts`, speechSynthesis en-US). iPhone only speaks after a tap.
  Speech recognition is unreliable in an iOS home-screen PWA - optional only, never blocks progress.
- Profiles (`src/lib/profiles.ts`: name, avatar, young, startLevel) and stars per profile (`src/lib/progress.ts`), localStorage
  only. Kids' names never go into the repo (it is public). Unlock rules in `progress.ts` and `docs/PLAN.md`.
- Later, if the owner asks: move profiles and stars to Supabase (a parent account that sees every child's progress from
  his own phone and is the only one who can delete a child; kids sign in with name + 4-digit code and may create a
  profile but not delete; stars kept locally and synced). Use a new free project in a separate Supabase organization
  from his dating-app project (an extra project in a Pro org costs ~$10/month). Notes in `docs/PLAN.md` ("בהמשך").
  Until then everything stays on the phone (decided 20/12/2026).
- The level plan: `docs/PLAN.md` (keep it in step with the code).
- Commands: `npm run dev` (http://localhost:5174 via .claude/launch.json), `npm run build` (type check + build into `dist/`), `npm run icons`
  (PNG icons from `public/icon.svg`).
- Commit and push only when the owner asks. Repo: github.com/Avraham72/my-english (public, served on GitHub Pages: https://avraham72.github.io/my-english/).
