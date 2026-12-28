# Browser storage

Records belong to the current origin and browser profile. No course account or server backup exists. Use the same scheme, hostname and port to resume. The privacy and storage pages explain deletion and public sharing.

| Key | Format |
| --- | --- |
| opencodex.course.v1 | JSON containing the fields below |
| ocx.level8.seed | Browser-generated UUID used for PR markers |
| ocx.level8.issue | Selected issue number as text or empty selection |
| ocx.level8.pr.N | Remembered PR number for issue N |

## Course schema

Version 3 keeps the original key. The name is a display string of up to 70 characters. The optional profile is normalized to a LinkedIn personal profile URL. Numeric level keys in badges map to true for completed levels. The derived level is the first incomplete level, with 10 representing completion.

Positions map unfinished level numbers to a stable topic ID, derived zero-based page and zero-based action or check step plus a stage of lesson, selection, check, projects, practical or contribution. Earlier rounds and questions are implicitly complete. Earning a badge removes that position. The date and updatedAt fields are epoch milliseconds. The pr field identifies the verified PR. New verification also stores proof with verified, issue, pr, login, merged and run fields.

The optional rehearsal object records C or Python and the next greeting step (0–4). panelOpen records whether to reopen My contribution. Neither is evidence of completion. No local source, shell output or credentials are collected.

## Migration and consistency

The ordered definitions in src/js/core/curriculum.js validate saved steps against the current actions and questions. Version 3 resolves the topic ID even if the page index changes. The legacy tables translate version 2 indexes by meaning. Git and GitHub flow now share topic 2.2. Version checks and directory navigation move to 3.2, identity to 3.3. Restore remains 4.4. The old remote and upload pages combine in 5.2, the branch exercises combine in 6.1 and the old PR questions split between preparation and review. Existing Level 8 selections and pending PRs can reopen the panel directly. A completed check group advances to the next action. Progress advances when the learner moves to the next action. The site cannot see local edits.

The reader normalizes legacy records in memory and writes version 3 on the next progress change. Only boolean true badges count. Level 8 also needs a positive integer PR number. The reader preserves existing dates and never derives a badge from a selected issue or pending PR. It leaves the separate seed and PR keys untouched. Badge-only records resume at the first incomplete level.

Each write reads the current record, applies the individual action and rejects backwards checkpoints. Other tabs refresh their landing action on storage events. LocalStorage has no transaction spanning a read and a write. Avoid editing the same profile in two tabs simultaneously.

Invalid JSON falls back to a fresh view. When storage is blocked, memory can retain lesson changes for this document only. PR verification requires persistent browser storage. Never include stored records or markers in public bug reports.

## Practice fields

Version 3 accepts additive optional fields. The first map holds one boolean per answered topic and check index, such as journey.1. Repeating a check leaves that result unchanged. A practical step records the furthest validated transition within the final topic. The step determines the simulated snapshot. Restart replays the exercise without deleting that high-water mark. No simulated code, commit message, review reply, terminal line or editable summary is persisted. Reopening an unfinished writing step requires re-entering the text.

Optional Level 8 reflection stores the verified PR number and up to two short answers in reflection.answers. Clear in the summary removes these answers. Do not enter secrets. Existing badges do not require retroactive evidence. The course key and separate verification keys are unchanged.
