# Testbank · SSC workspace

A lightweight, personal SSC PYQ portal for importing questions, building tests and reviewing results. The app runs as static HTML, CSS and JavaScript on GitHub Pages. Local storage works without an account. Supabase provides optional private account sync.

## Features

- Import CSV, JSON and selectable-text PDFs with a validation preview and duplicate detection. Numbered PDFs support inline answers or a trailing numbered Answer Key.
- Browse sectional PYQs, with exam, year, tier and date/shift filters. Chapter tests are grouped under Maths, Reasoning, English and GK, with a year filter.
- Practice with immediate explanations or take a timed exam with configurable marks and penalties.
- Shuffle questions, mark for review and resume saved attempts.
- Review scores and answer explanations, manage questions and export a local backup.
- Responsive desktop and phone layouts, dark, light and system themes, installable PWA and offline app shell.

The initial questions are original examples labelled **Demo**. Remove them in Settings after importing your own PYQs.

## Question Management

Open **Question Management** in the sidebar to add or import questions, review suggested labels, edit or delete individual questions, and export questions for the selected target exam. Select multiple questions to update their paper or chapter labels or delete them together. Changes feed future PYQ, sectional and chapter tests automatically. Completed results keep their original snapshots.

## Target exam

The Target exam selector is available in the header on every page. Select SSC GD, CGL, CHSL or another imported exam to scope the dashboard, PYQs, chapter tests, question management, history, notebook and statistics. All exams restores the combined view. The selection is saved on this device. Mixed-exam attempts appear in the All exams view only. Switching exams during a test preserves the attempt and returns to the dashboard.

## One paper, linked tests

Import a paper or question set once. Each question is stored once with a stable ID and reused by every catalogue. PYQs groups it by exam, year, tier, date, shift and subject; choose the year to isolate a set such as SSC CHSL 2025 Maths. Chapter tests group the same questions by chapter under Maths, Reasoning, English and GK, and the Year filter keeps questions from other years out of the test. The full-test builder also filters by exam and year before sampling across subjects. Edits and deletions immediately affect future test selections. Completed attempts retain their original question snapshots for accurate historical results.

To import a complete year-and-subject set, give every question the same `exam` and `year` values (for example `SSC CHSL` and `2025`), set its subject to `Mathematics` or `Quantitative Aptitude`, and provide its correct `chapter`. The app stores the question once; PYQ, chapter and full-test catalogues draw from that shared bank. Sectional PYQs can pool a subject across the matching papers within the selected year, or be narrowed to a paper and shift.

For a mixed PDF, enter the exam and paper details and leave subject and chapter blank. The importer suggests labels using local keyword rules. Review the suggestions and correct them in the paginated preview. Unrecognized questions are labelled Unclassified until edited. PDF layout and answer keys must be readable as text. Scanned PDFs need OCR beforehand. Cloud changes use **Settings → Sync now** across devices.

## Run locally

Use Node.js 24 for tests and Python 3 for the development server.

```bash
npm test
npm start
```

Open http://localhost:5173. No package installation is required. Use localhost or HTTPS for service workers and secure browser features.

## PYQ catalogue

Open **PYQs** to browse sectional tests grouped by paper and subject. The Section view selector can pool a subject across the currently filtered papers. Use the filters to narrow the list. Set the same labels on every question in a paper. Tier and ISO date are optional for older imports. Existing attempts remain available in Test history.

## Import questions

Download the CSV template from **Import questions**. Each row represents one question.

```csv
exam,year,tier,date,shift,subject,chapter,prompt,option_a,option_b,option_c,option_d,correct,explanation
SSC CGL,2025,Tier-I,2025-09-01,1,Quantitative Aptitude,Percentage,What is 10% of 50?,5,10,15,20,A,Multiply 50 by 0.1.
```

Quote fields containing commas or line breaks. CSV answers accept A–D or 1–4. JSON accepts an array with `exam`, `year`, `shift`, `subject`, `chapter`, `prompt`, `options` (four strings), `correct` (A–D or a zero-based integer) and optional `explanation`.

For text-based PDFs, select the file, enter the shared exam, subject and chapter, then validate the extracted text. Supported blocks look like this

```text
1. What is 1 + 1?
A. 1
B. 2
C. 3
D. 4
Answer: B
Explanation: Add the two numbers.
```

PDF extraction is best effort. Scanned pages need OCR first. Multi-column layouts, separate answer keys, diagrams and mathematical notation may require correction. Review extracted text and use CSV for mixed chapters or shifts. The importer does not infer answers or classify unlabelled questions. Imports are limited to 2,000 questions and 5 MB per file.

## Supabase

The configured project is [testbank](https://supabase.com/dashboard/project/xbdnognjnbwogrxwaigr). The migration in `supabase/migrations/` creates private `tb_questions` and `tb_attempts` tables with row-level security. Only the publishable key belongs in `src/config.js`. Keep secret and service-role keys out of the repository.

1. Enable email/password authentication in Supabase Auth if it is disabled.
2. Create an account in **Settings** and confirm the email if confirmation is enabled.
3. Sign in and choose **Sync now**. Sync merges local questions and completed attempts with the account. Active attempts stay on the device until completed.
4. A workspace is bound to the first account it syncs with. Export and reset the local workspace before switching accounts on the same device.

Sync uses last-modified timestamps and propagates deletions on the next sync. It is designed for one personal workspace, with manual sync. Concurrent edits from multiple devices can overwrite one another. Local data and sessions live in browser storage, so use a trusted device and export backups. Browser storage can be cleared by the browser. Cloud sync and authentication require a network connection.

## GitHub Pages

1. Open the repository’s **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Run **Test and deploy Pages** from Actions, or push to `main`.
4. Open the URL shown by the deployment job. The expected project URL is https://reactionbty.github.io/testbank/ once deployment succeeds.

The workflow copies only the static app into the Pages artifact. All paths are relative to support a project subdirectory. Configure the Supabase Auth site URL and allowed redirect URLs for your deployed address if using email confirmation links.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/app.js` | Navigation, import UI, test runner and results |
| `src/core.js` | Validation, grouping and scoring |
| `src/pdf.js` | On-demand PDF extraction and numbered text parsing |
| `src/cloud.js` | Supabase Auth and manual sync |
| `src/styles.css` | Responsive styles and color tokens |
| `vendor/pdfjs/` | PDF.js 5.6.205, Apache-2.0 license included |
| `sw.js` | Offline shell cache |
| `supabase/migrations/` | Database schema |
| `tests/` | Automated core tests |
| `docs/ROADMAP.md` | Delivery phases and remaining work |

PDF.js loads only when a PDF is imported. Its files are cached after use when available. The app shell and imported local data remain available offline after the first successful visit.

## Verification

Run `npm test` and `node --check src/app.js`. The database migration and RLS policies were checked on the configured Supabase project. Real account sign-in and cross-device sync require a user account and a deployed browser session for end-to-end verification.

## Personal study tools

- **Results** show marks, accuracy, attempted and skipped counts, penalties, time on questions, subject/chapter breakdowns, slow questions and answer explanations. Retrying the same question set also shows the previous score.
- **Mistake notebook** collects incorrect, skipped, bookmarked, slow and repeatedly missed questions. Start a practice session from any list.
- **Exam mode** supports Save & next, review flags, clear response, a question palette, fullscreen and optional subject timers. Section timers lock completed sections and continue against wall time while the app is closed.
- **Study progress** shows daily goals, streaks, recent accuracy and weak chapters. Set the goal in Settings.
- **English/Hindi** switches question text when a Hindi translation exists. Questions without a translation remain in English. Enter translations when editing a question or include them in imports.
- **Import review** lets you correct question text, options, answers and labels for all valid imported questions using pagination.

Optional CSV columns are `difficulty` (easy, medium or hard), `prompt_hi`, `option_a_hi` through `option_d_hi`, and `explanation_hi`. JSON accepts `difficulty` and `hi: { "prompt": "...", "options": ["...", "...", "...", "..."], "explanation": "..." }`.

SSC presets are editable study defaults. Check the current notification for the exam pattern before using them. Section limits apply per subject in the order those subjects first appear in the selected questions. With section timing enabled, the total duration is the sum of the section limits.

Question timing measures time with the test visible. Older attempts have no timing data. Daily totals count answered questions in completed attempts on the completion date, including reattempts. Study preferences stay on this device. Questions, bookmarks and completed attempts use the existing manual cloud sync.

## Sectional tests and full mocks

The PYQ page lists subject sections from imported papers. Open a card to choose practice or a timed exam. **Build full test** creates a mixed mock by sampling across subjects from the selected exam and optional year. Full shift papers are not listed as a separate test type.
