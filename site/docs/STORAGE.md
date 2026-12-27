# Browser storage

Records belong to the current origin and browser profile. No course account or server backup exists. Use the same scheme, hostname and port to resume. The privacy and storage pages explain deletion and public sharing.

| Key | Format |
| --- | --- |
| opencodex.course.v1 | JSON containing the fields below |
| ocx.level8.seed | Browser-generated UUID used for PR markers |
| ocx.level8.issue | Selected issue number as text or empty selection |
| ocx.level8.pr.N | Remembered PR number for issue N |

## Course schema

Version 2 keeps the original key. The name is a display string of up to 70 characters. The optional profile is normalized to a LinkedIn personal profile URL. Numeric level keys in badges map to true for completed levels. The derived level is the first incomplete level, with 10 representing completion.

Positions map unfinished level numbers to zero-based page and step values plus a stage of lesson, selection, check, projects or contribution. Earlier rounds and questions are implicitly complete. Earning a badge removes that position. The date and updatedAt fields are epoch milliseconds. The pr field identifies the verified PR. New verification also stores proof with verified, issue, pr, login, merged and run fields.

## Migration and consistency

The reader normalizes legacy records in memory and writes version 2 on the next progress change. Only boolean true badges count. Level 8 also needs a positive integer PR number. The reader preserves existing dates and never derives a badge from a selected issue or pending PR. It leaves the separate seed and PR keys untouched. Old records have no within-lesson history to recover.

Each write reads the current record, applies the individual action and rejects backwards checkpoints. Other tabs refresh their landing action on storage events. LocalStorage has no transaction spanning a read and a write. Avoid editing the same profile in two tabs simultaneously.

Invalid JSON falls back to a fresh view. When storage is blocked, memory can retain lesson changes for this document only. PR verification requires persistent browser storage. Never include stored records or markers in public bug reports.
