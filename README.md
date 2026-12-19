# Testbank · SSC workspace

A lightweight, personal SSC PYQ portal for importing questions, building tests and reviewing results. The app runs as static HTML, CSS and JavaScript on GitHub Pages. Local storage works without an account. Supabase provides optional private account sync.

## Public questions

A new visitor opens directly to SSC CHSL 2025 Maths. The first visit downloads 954 English questions and their answer keys from the read-only Supabase table `tb_published_questions`. The browser saves the edition locally for offline practice. Visitors can take 38 complete Maths sections and one partial section (12 November, Shift 3, Q51–54), practise any of 17 chapters, or generate a mixed test without an account.

Only the reviewed edition is public. This table is an independent snapshot with no account, bookmark or attempt columns. Normal imports, edits and sync operations never publish to it. For a new installation, apply the schema migrations and populate the public table separately. Append a snapshot entry in `src/published.js` for each reviewed batch. Keep the PDF page numbers, question numbers and existing IDs stable.

## Start a test

1. Open **Tests**, choose an exam in the header and select a subject card. **All subjects** includes every subject in that paper.
2. Select **Papers** for a date and shift, **Chapters** for a topic or **Mixed** to sample without replacement. Choose a year to narrow the pool. For a full year of Maths, use Mixed and select the largest available count.
3. Set the mode, timer and marks in the side panel. On a phone, tap **Set up**. Marking rules are remembered for each exam.
4. In **Exam**, selections are editable until submission or expiry. **Practice** is untimed and gives feedback on the first choice. Use keys 1–4 for answers and the left and right arrows to move. On a phone, tap the question count for the palette.
5. **Pause → Save & exit** freezes the timer. An unpaused timed attempt continues against wall time. Return through Tests or History.
6. Submit to see marks, accuracy and chapter results. Review all answers or filter by outcome or flag. **Retry wrong & skipped** starts a practice session from the missed questions.

The header selector scopes the catalogue, management, history and progress. All exams shows the combined workspace, including attempts spanning multiple exams. Pause and exit a test to change exams. The initial **Demo** questions can be removed in Question Management.

## Import and manage questions

**Import** opens a CSV and Testbank HTML picker. It previews a per-subject count and the first question before you commit. Repeated rows are retained, including rows from a previously imported file. After import, Tests opens the first imported paper and selects its exam and subject.

The CHSL 2025 offline HTML format carries 244 Maths PYQs, 160 original practice questions and English and Hindi scans. The importer reads the embedded JSON arrays without executing the file. Scans are stored in IndexedDB only on that device. Keep the source HTML, since sync and JSON backups contain text and question metadata only. The offline app’s separate attempt history stays in its original browser storage.

Open the sliders icon for **Workspace**. **Question Management** supports individual questions, paginated CSV, JSON and text-based PDF previews, duplicate checks, bulk label updates, deletion and export. For mixed PDFs, leave subject and chapter blank to get suggestions. Check suggested labels before saving.

A question has a stable ID. Papers group by exam, year, date, shift, tier and source. Chapter and mixed tests use the same records. Editing the bank changes future tests while completed attempts retain snapshots. The Workspace menu also contains full mocks, the mistake notebook, progress and settings.

## Run locally

Use Node.js 24 for tests and Python 3 for the development server.

```bash
npm test
npm start
```

Open http://localhost:5173. No package installation is required. Use localhost or HTTPS for service workers and secure browser features.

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

PDF extraction is best effort. Scanned pages need OCR first. Multi-column layouts, separate answer keys, diagrams and mathematical notation may require correction. Review extracted text and use CSV for mixed chapters or shifts. Supply an answer key. Imports are limited to 2,000 questions and 5 MB per file, or 16 MB for the offline HTML format.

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
| `src/portal.js` | Test selection, runner, results and history views |
| `src/visuals.js` | Icons, wordmark and header illustration |
| `src/scans.js` | Offline bank reader and device-local scan storage |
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
