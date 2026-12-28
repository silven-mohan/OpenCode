# OpenCodeX curriculum implementation report

The local upgrade starts from 80495ed. All nine hashes, 25 ordered topic IDs, numeric badge IDs and existing browser keys remain in place. The [learning flow](LEARNING-FLOW.md) lists routes, active time estimates and final evidence. Previously earned credit survives replay.

| Level | Learner activity |
| --- | --- |
| Open Source | Compare two licences, classify six products using permissions clues and select the MIT grant and notice requirement from the local excerpt. |
| Git & Version Control | Separate the practice history from the fresh repository, order the four actions and predict the visible and pending greeting. |
| Git Setup | Choose shell instructions, compare output with local examples, correct a folder mistake and identify an incomplete fictional author record. |
| Basic Git Commands | Compare staged and working snapshots, inspect a disposable change before restoring it and commit just hello.c with a descriptive subject. |
| GitHub Fundamentals | Inspect origin, publish three expected files, fetch without changing working files and fast-forward a clean copy. |
| Branching & Merging | Identify receivers, follow wave and note, edit or abort a conflict, complete a merge and safely retry a rejected push. |
| GitHub Collaboration | Take one fictional issue through assignment, fork, test, PR, review, conflict resolution, latest checks and a written response. |
| Your First GitHub Task | Rehearse the report in C or Python, inspect task requirements and verify an OpenCode PR. Two optional reflections can seed the summary. |
| Share Your Contribution | Review a four-part LinkedIn or portfolio draft and earn Contribution Summary without posting. The link comes from verified work. |

## Changed files under site/

- Course shell and presentation — src/pages/index.html, privacy.html and storage.html, plus src/styles/levels/practice.css.
- Navigation and progress — src/js/core/app.js, curriculum.js and checks.js, src/js/services/storage.js and src/js/certificate/finish.js.
- Components in src/js/components/ — portfolio.js, guidance.js, practical.js, summary.js, rehearsal.js, task-guide.js and contribution.js.
- Lessons in src/js/levels/ — level-one.js, level-two.js, level-three.js, level-four.js, level-five.js, level-six.js, level-seven.js, level-eight.js, level-nine.js, contribution-topics.js, simulations.js and task-skills.js.
- Tests — tests/progress.test.js, tests/browser.mjs and tests/answers.mjs.
- Documentation — README.md, docs/ARCHITECTURE.md, docs/LEARNING-FLOW.md, docs/STORAGE.md, docs/TESTING.md and this report. The existing build regenerates ignored dist/ output.

## Implementation boundaries

The simulations grade a finite set of snapshots and supported greeting lines. No terminal is inspected. Writing quality and private details still need human review. The status reflects the verification receipt and may have changed on GitHub. Free-form draft text stays in the open editor. The optional reflections stay in browser storage until cleared. Local progress is editable.

The generated challenge catalogue, GitHub verifier, issue supply, claim and assignment rules, grader, workflows, seeded files and infrastructure are unchanged. No external project assignment or new service was added.

## Verification

Node 24.21.0 ran npm ci, the baseline and final npm test, npm run build and npm run dev successfully. The expanded Node suite passed all 19 individual tests. git diff --check passed and the production JavaScript contains no skipLevel8 shortcut.

With external Playwright Core and Chrome, TRACK=C node tests/browser.mjs and TRACK=Python node tests/browser.mjs both passed. GitHub was mocked for an open PR and a merged PR. Checks included rejection and recovery, the tour, all topics, review, keyboard traversal of the Level 2 practical, touch emulation, focus, live-region content, reduced motion, document overflow at 375, 768 and 1440 pixels, a 200% CSS zoom sample, two tabs, unavailable storage, stale responses and PDF and PNG downloads.

No live claim, GitHub verification, post, deployment or push was performed. Physical devices, actual screen-reader speech, native zoom, visual correctness of downloaded artwork and real operating-system installation steps remain unverified. The five-person [pilot protocol](TESTING.md) is documented separately and has not been run.
