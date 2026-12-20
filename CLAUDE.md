# CLAUDE.md

My English: an English-learning app for the owner's kids. The owner speaks Hebrew (often voice-typed): answer in Hebrew.

- Vite + React + TypeScript, a PWA (`vite-plugin-pwa`), fully offline, no server, no AI, free.
  Installed on iPhone via Safari → Add to Home Screen; Android via Chrome → Install app.
- UI is Hebrew RTL; every English word/sentence is wrapped in `dir="ltr"`.
- Content: `src/content/levels.ts` (levels → lessons → words: en, he, emoji picture; a lesson needs ≥4 words).
- Speech: the phone's own voice (`src/lib/speech.ts`, speechSynthesis en-US). iPhone only speaks after a tap.
  Speech recognition is unreliable in an iOS home-screen PWA - optional only, never blocks progress.
- Progress: stars per lesson in localStorage (`src/lib/progress.ts`); unlock rules there and in `docs/PLAN.md`.
- The level plan: `docs/PLAN.md` (keep it in step with the code).
- Commands: `npm run dev` (http://localhost:5173), `npm run build` (type check + build into `dist/`), `npm run icons`
  (PNG icons from `public/icon.svg`).
- Commit and push only when the owner asks. Repo: github.com/Avraham72/my-english (public, served on GitHub Pages: https://avraham72.github.io/my-english/).
