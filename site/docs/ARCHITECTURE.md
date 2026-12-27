# Architecture

The browser loads one course document. Contributors, feedback, storage, privacy, credits and terms are separate static documents. The Node build renders each page into a directory index, substitutes the public origin and maps grouped sources to the original asset URLs. Module filenames must be unique across groups.

```mermaid
flowchart LR
  Pages[HTML and styles] --> Build[Node build]
  Modules[ES modules] --> Build
  Assets[Assets and snapshot] --> Build
  Build --> Static[dist]
  Static --> Browser
  Browser --> API[Public GitHub API]
  Browser --> Storage[Origin localStorage]
```

## Navigation

`core/app.js` handles initial load and hashchange. Home displays a start, continue or certificate action. `core/routes.js` orders the lesson hashes. Changing hashes closes the active dialog, stops speech animation and starts or stops the issue board. The lesson title, speech bubble and Byte remain in the same document.

`levels/level-one.js` handles project classification. The ordered topic definitions in `core/curriculum.js` also validate lesson checkpoints. Levels 2–9 share `components/portfolio.js`, which advances only after a correct choice. Shared dialog rendering lives in `components/dialog.js`. Lesson callbacks call teach and showBadge after initialization. Avoid invoking them during module evaluation.

```mermaid
sequenceDiagram
  participant UI as Lesson
  participant S as Storage
  participant B as Badge dialog
  UI->>S: Read validated position
  UI->>S: Save next topic or question
  UI->>S: Award after grading or verification
  S->>S: Derive next incomplete level and completion date
  UI->>B: Animate medal
```

## Services and output

The greeting rehearsal stores only language and step. The task guide renders commands from the local challenge catalogue. The Level 8 board owns one live list. Both views use the normalized entries from the issues service. The GitHub service owns repository URLs, receipt generation and PR checks. The contributor page separately refreshes public contributors.

The certificate reads earned badges, reuses the medal SVG and generates a canvas locally. The download module encodes PDF or PNG. The sharing module prepares a caption and file and offers a manual fallback.
