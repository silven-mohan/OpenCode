# Testing

Run `npm ci` and `npm test` with Node 24. The built-in test runner executes tests/*.test.js. The build suite renders dist-test and checks origins, local links, images, metadata, routes and feedback links. The service suite checks migration, missing storage, badge requirements, checkpoint ordering, receipt identity and mocked issue pagination.

## Browser regression

Start `npm run dev` on port 3000. In a second terminal, use an installed Google Chrome and an external Playwright Core installation. For example on Linux, from the site directory run

```sh
tools=$(mktemp -d)
npm install --prefix "$tools" playwright-core
PLAYWRIGHT_CORE="$tools/node_modules/playwright-core/index.mjs" CHROME=/usr/bin/google-chrome node tests/browser.mjs
```

The script drives a temporary browser profile through all nine levels. It mocks GitHub, blocks other external traffic and checks selection, delayed responses, assignments, closure, offline recovery, verification, badges, certificate downloads and sharing UI. It checks document overflow at 375, 768 and 1440 pixels on key screens. It does not test live bot permissions, submit feedback or publish a post.

## Manual checks

- Try keyboard navigation, Escape, Byte's tour, typing interruption, normal and reduced motion, wrong answers and medal transitions.
- Close the tab during a check and during the award. Reopen on the same origin and compare the continuation label, topic and earned badges. Repeat with two tabs and an older badge record.
- Inspect narrow portrait and landscape screens, zoom, touch controls, long issue titles and the printed certificate. Inspect the PDF links and PNG contents.
- With a mocked API, try delayed bot assignment, reassignment, closed tasks, rate limiting, failed jobs and changes to the head revision. Never create public test issues, comments or PRs.
- Run a clean production build and follow the [deployment checks](DEPLOYMENT.md).
