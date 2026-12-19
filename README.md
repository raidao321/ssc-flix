# Testbank

[Open Testbank](https://reactionbty.github.io/testbank/) and sign in with the private owner account. The static shell is public. Supabase checks ownership before serving any questions or attempts. The PWA caches shell files only.

## Start a test

1. Open **Tests**, choose an exam in the header and select a subject card. **All subjects** includes every subject in that paper.
2. Select **Papers** for a date and shift, **Chapters** for a topic or **Mixed** to sample without replacement. Choose a year to narrow the pool. For a full year of Maths, use Mixed and select the largest available count.
3. Set the mode, timer and marks in the side panel. On a phone, tap **Set up**. Marking rules are remembered for each exam.
4. In **Exam**, selections are editable until submission or expiry. **Practice** is untimed and gives feedback on the first choice. Use keys 1–4 for answers and the left and right arrows to move. On a phone, tap the question count for the palette.
5. **Pause → Save & exit** freezes the timer. An unpaused timed attempt continues against wall time. Return through Tests or History.
6. Submit to see marks, accuracy and chapter results. Review all answers or filter by outcome or flag. **Retry wrong & skipped** starts a practice session from the missed questions.

The header selector scopes the catalogue, management, history and progress. All exams shows the combined workspace, including attempts spanning multiple exams. Pause and exit a test to change exams.

## Questions and history

- Open Workspace → Question Management to add or edit individual questions, review labels and export selected exam content. The shared database supplies the papers, chapters and mixed tests. File imports are disabled.
- Completed practice and timed tests sync automatically, including timed submissions, answer snapshots and deletions. Open History or use Settings → Sync now to fetch results from other devices.
- The tab keeps the session and unfinished answers with question IDs. Stay in the tab until sync finishes. Sign out from Workspace when finished. Use separate sign-ins on other devices.
- Older browser attempts are recovered after sign-in if their questions match the database by ID. Old local question banks are never uploaded.

## Personal study tools

- **Results** show marks, accuracy, attempted and skipped counts, penalties, time on questions, subject/chapter breakdowns, slow questions and answer explanations. Retrying the same question set also shows the previous score.
- **Mistake notebook** collects incorrect, skipped, bookmarked, slow and repeatedly missed questions. Start a practice session from any list.
- **Exam mode** supports Save & next, review flags, clear response, a question palette, fullscreen and optional subject timers. Section timers lock completed sections and continue against wall time while the tab is in the background.
- **Study progress** shows daily goals, streaks, recent accuracy and weak chapters. Set the goal in Settings.
- **English/Hindi** switches question text when a Hindi translation exists. Questions without a translation remain in English. Enter translations when editing a question.

## Setup

Run `npm test`, then `npm start` and visit [localhost](http://localhost:5173). The GitHub Pages workflow runs tests before deployment. The client uses only the project URL and publishable key in `src/config.js`.

For a new project apply the migrations in order before loading content. Create a confirmed email user in Supabase Auth and provision the sole owner in the SQL editor. Replace the placeholder UUID with that user's ID.

```sql
insert into testbank_private.owner(user_id,email)
select id,lower(email) from auth.users
where id='<owner-uuid>'::uuid and email_confirmed_at is not null;
```

The last migration disables anonymous access to the retired public snapshot. Keep credentials out of the repository. Use Supabase Auth to manage passwords.
