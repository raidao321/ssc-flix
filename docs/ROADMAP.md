# Testbank delivery roadmap

## Product scope

A personal SSC preparation workspace that turns structured PYQs into reusable sectional and chapter collections, with practice and timed exams. The static app targets GitHub Pages and uses Supabase for optional private sync.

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
- Build full mock tests by setting question counts for each subject.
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

- Full mock generation samples questions across subjects.
- Sectional tests can be grouped by paper or pooled across papers.
- Exam filters, editable timing defaults and practice/exam launch options.
- Automated grouping and sampling tests.

## Phase 9 · Exam catalogue and management — implemented

- Browse sectional PYQs by paper or pool a subject across filtered papers.
- Filter sectional PYQs by target exam, year, tier and date/shift; filter chapter tests by year.
- Group chapter tests under Maths, Reasoning, English and GK, reusing the shared question records.
- Build year-scoped full tests by sampling the selected exam and year across subjects.
- Apply a saved target exam to the dashboard, catalogues, question manager, history and statistics.
- Centralize question imports, editing and bulk management.
- Tune practice and exam screen typography for desktop and mobile layouts.
- Provide dark, light and system appearance preferences and update the offline cache.

## Phase 10 · Testbank interface and flow

- Open Tests with the exam overview, subject cards, year selector and Papers, Chapters and Mixed tabs.
- Use a settings panel on desktop and a bottom sheet for setup and question navigation on phones.
- Keep pausable timed exams, first-choice practice feedback, flagged questions, filtered review and missed-question retries together.
- Keep existing question management, study tools, manual sync and full mocks in Workspace.
- Accept the CHSL 2025 offline HTML file through Import, preserving separate occurrences and storing scans locally.
- Update light and dark appearance, installed app icons and the offline cache.
