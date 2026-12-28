# Testing

Run `npm ci` and `npm test` with Node 24. The built-in test runner executes tests/*.test.js. The build suite renders dist-test and checks origins, local links, images, metadata, routes and feedback links. The service suite checks migration, missing storage, badge requirements, checkpoint ordering, receipt identity and mocked issue pagination.

## Browser regression

Start `npm run dev` on port 3000. In a second terminal, use an installed Google Chrome and an external Playwright Core installation. For example on Linux, from the site directory run

```sh
tools=$(mktemp -d)
npm install --prefix "$tools" playwright-core
export PLAYWRIGHT_CORE="$tools/node_modules/playwright-core/index.mjs"
TRACK=C node tests/browser.mjs
TRACK=Python node tests/browser.mjs
```

The script drives a temporary browser profile through all nine levels. It mocks GitHub, blocks other external traffic and checks selection, delayed responses, assignments, closure, offline recovery, verification, badges, certificate downloads and sharing UI. It checks document overflow at 375, 768 and 1440 pixels on key screens. It does not test live bot permissions, submit feedback or publish a post.

Each track uses its own temporary browser profile. The suite counts all 25 topics, checks keyboard activation, retries and typing, reloads the Level 8 groups and pending verification, and exercises unavailable tools, assignment changes, stale cache, wrong files, failed jobs and a changed PR head. Wrong outputs are simulated. The service suite checks legacy mappings and catalogue drift against the parent checkout.

## Manual checks

- Try keyboard navigation, Escape, Byte's tour, typing interruption, normal and reduced motion, wrong answers and medal transitions.
- Close the tab during a check and during the award. Reopen on the same origin and compare the continuation label, topic and earned badges. Repeat with two tabs and an older badge record.
- Inspect narrow portrait and landscape screens, zoom, touch controls, long issue titles and the printed certificate. Inspect the PDF links and PNG contents.
- With a mocked API, try delayed bot assignment, reassignment, closed tasks, rate limiting, failed jobs and changes to the head revision. Never create public test issues, comments or PRs.
- Run a clean production build and follow the [deployment checks](DEPLOYMENT.md).

## Preview Level 9 · Share Your Contribution

With `npm run dev` running, open `http://localhost:3000/#issues` and enter `skipLevel8()` in the browser console. This navigates to Level 9 without awarding a Level 8 badge or creating a PR record. The shortcut is served only by the local development server and is absent from production builds.

## Separate learner pilot

Recruit five beginners for two sessions using the existing OpenCode practice context. Observe independent completion in session one. One week later ask each learner to repeat the simulated fork-to-PR workflow without prompts. Give unseen transfer questions and aim for at least 80% correct. Target four of five independent completions and four independent repetitions. Log active minutes by level, the first point where help was needed, the intervention and its outcome. Review estimates and revise repeated sticking points. These are evaluation targets, not measured results or release gates.

## Curriculum regressions

The answer fixtures in tests/answers.mjs use visible labels. Keep them independent of display order. The C run uses a qualifying open PR. The Python run uses a merged PR and a closed issue. Both tracks exercise the tour, feedback and retries, practical resumption, conflict abort, PR direction, stale revision, draft validation, two tabs, simulated denied storage, touch, keyboard activation and CSS zoom. Automated assertions on live regions do not replace listening with a screen reader. Run a manual keyboard-only pass and check real device zoom as well.
