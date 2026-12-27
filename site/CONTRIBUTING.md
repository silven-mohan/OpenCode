# Contributing to the OpenCodeX site

Use Node 24 and npm in site/. Run `npm ci`, `npm test` and `npm run dev`. Restart the server after changes. See [Testing](docs/TESTING.md) for browser checks.

## Changes

Use a focused branch such as fix/issue-refresh or docs/storage. Write short imperative commits describing one change. Keep generated output, dependencies, private records and credentials out of Git. The parent repository's C challenge process is separate.

Use native ES modules with explicit relative imports and unique filenames. Keep lesson copy with its level, shared UI in components, CSS in styles, and network and localStorage access in services. Use textContent for remote and learner data. Preserve keyboard, focus and reduced-motion behavior.

## Adding a level

1. Add a module under src/js/levels. Define stable topic IDs, actions with expected results, hints and button checks. Register their order and migration in core/curriculum.js and use portfolioLevel for shared rounds.
2. Register its hash and title in core/routes.js and core/app.js. Update panel navigation, the last-level transition and badge presentation.
3. Add medal art and badge text in certificate/finish.js. Update storage bounds, the completion sentinel, migration, certificate layout, export code and course metadata. Preserve existing badge numbers and verified PR requirements.
4. Test success, retries, back navigation, interrupted checks, older records and certificate downloads. Update the learning guide.

## Pull requests

Explain the learner-facing problem, scope, storage implications and test results. Include screenshots for visual changes and identify untested devices. Use mocked GitHub data. Do not create public submissions for QA or change the practice workflows as part of a website fix.
