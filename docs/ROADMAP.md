# Testbank delivery roadmap

## Product scope

A personal SSC preparation workspace that turns structured PYQs into reusable shift and chapter collections, with practice, timed exams and custom tests. The static app targets GitHub Pages and uses Supabase for optional private sync.

## Phase 1 · Foundation — implemented

- Establish a static, dependency-free app shell with responsive navigation, accessible controls and light/dark system colors.
- Use hash navigation and relative assets for GitHub Pages project hosting.
- Add a web manifest, app icons and a service worker for the offline shell.
- Establish automated tests and a Pages deployment workflow.

## Phase 2 · Question library — implemented

- Support manual creation, editing, deletion, search and filters.
- Import CSV and JSON with validation, answer checks and duplicate detection.
- Extract selectable PDF text on demand and preview numbered blocks with inline answers.
- Group questions by exam, year and shift or by exam, subject and chapter.
- Keep demo content clearly labelled and removable.

## Phase 3 · Test engine — implemented

- Launch practice or timed exam sessions from collections.
- Build custom tests by selecting individual questions across filtered pages.
- Configure marks, penalty, duration and shuffle.
- Save progress locally, mark questions, clear responses and resume attempts.
- Enforce deadlines on return, calculate scores and show answer explanations.

## Phase 4 · Private cloud — implemented

- Apply Supabase schema and per-user row-level security.
- Add email/password authentication and manual synchronization.
- Merge by modification time, propagate tombstones and bind each local workspace to its first synced account.
- Export a local JSON backup and allow a confirmed local reset.
- Verify schema and inspect database security and performance advisors.

## Phase 5 · Release verification — partly complete

- Core unit tests cover CSV quoting, duplicate detection, JSON answers, grouping, scores and numbered text parsing.
- Verify GitHub Actions deployment and the live Pages URL after enabling Pages.
- Verify real sign-up, email confirmation, sign-in, cross-device sync, deletions and row isolation with test accounts.
- Run browser-based desktop and phone checks, including installation, offline reload, timed expiry and PDF extraction.

## Phase 6 · Future improvements

- Add OCR for scanned PDFs and better handling of columns, diagrams and answer-key pages.
- Add a review screen for assigning individual chapters and shifts before import.
- Add backup restore, richer performance charts and configurable exam presets.
- Add conflict detection for concurrent edits, incremental sync and automated browser tests.
- Evaluate storage quotas for large banks and move local persistence to IndexedDB when needed.

## Release checklist

1. Enable Pages with GitHub Actions and check the deployment job.
2. Set the deployed site URL in Supabase Auth settings.
3. Create a test account and sync a small imported bank.
4. Verify that a second account cannot access the first account’s rows.
5. Test a timed attempt, resume, submit and review on phone and desktop.
6. Reload offline after visiting once and check the installed PWA.

## Phase 7 · Personal study tools — implemented

- Detailed results, per-question timing, subject/chapter breakdowns and comparable reattempt scores.
- Mistake notebook, bookmarks, retry incorrect/skipped questions and smart sampling.
- Editable SSC presets, optional section deadlines, review flags, fullscreen and exam instructions.
- Hindi question translations, optional difficulty tags and editable import previews.
- Daily goals, streaks, accuracy trends and weak chapter summaries.
- Local unit tests and a lightweight app-flow test. Browser and cloud end-to-end verification remain on the release checklist.

## Phase 8 · Test catalogues — implemented

- Dedicated Full tests catalogue for imported papers and mixed tests with per-subject question counts.
- Dedicated Sectional tests catalogue for pooled subjects and shift-specific sections.
- Exam filters, editable timing defaults and practice/exam launch options.
- Automated grouping and sampling tests.

## Phase 9 · Unified PYQ catalogue — implemented

- Combine full papers, shift-wise papers and sectional tests under PYQs.
- Filter by target exam, year, tier and date/shift.
- Browse sections by paper or pool a subject across the filtered papers.
- Retain timed and practice launches, result review and reattempts.
- Accept optional tier and ISO date fields on import and in the question editor.
- Provide dark, light and system appearance preferences and update the offline cache.
