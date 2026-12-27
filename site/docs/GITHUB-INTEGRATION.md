# GitHub integration

`src/js/services/github.js` sets the project to silven-mohan/OpenCode. The browser makes public, credential-free reads. Never add a token to the client.

## Issue lifecycle

The issues service requests open issues in pages of 100, follows pagination, excludes pull requests and deduplicates by number. It reads the linked path from Markdown, language labels or a recognized extension, title, creation date and assignees. Only a known empty assignee list indicates availability. Language filters apply to available issues.

Selecting a row opens My contribution. Comment `/claim` on GitHub and wait for the repository bot to assign the issue. Selection only saves the number. Check the actual assignee before starting. Closed issues disappear from active lists. Saved numbers can still be selected to check a receipt.

Opening the level or panel, returning focus or visibility, selecting Claimed, manual refresh and finishing verification trigger reads. A three-minute interval runs on the level and skips hidden tabs. Concurrent refreshes coalesce. Leaving cancels the current request and invalidates its result. Browser HTTP cache revalidation uses no-cache. Rate-limit responses impose a cooldown using available reset or retry headers. Multiple pages and verification consume additional quota.

Failures retain the last list or use the bundled snapshot when no list has loaded. Both views warn when showing cached data. A snapshot cannot establish current availability. Check GitHub directly or retry later.

## Verification

Copy both lines from the panel into the PR description. The browser derives a public marker from its stored seed, repository and issue. The verifier retries a remembered PR, then searches up to five pages of recently updated PRs. It checks the base repository and main branch, marker, single Fixes line, PR state, sole assigned author and single modified exercise file. Closed issues require a merged PR.

The verifier checks workflow 469508874 at .github/workflows/verify.yml for the PR head SHA, expected run title and successful issue/file and test jobs. It rereads the PR before awarding. A passing open PR can qualify. If checks are waiting, obtain maintainer approval where required and retry. Failed checks require fixing the same branch. The website does not run or administer Actions. Never share a seed or create public test submissions.

## Challenge eligibility and local guidance

The static catalogue in src/js/services/challenges.js pairs the grader’s FILES mapping in .github/opencodex/cases.py with the repository’s What to test table. Regenerate it with `node scripts/challenges.js` from site/ after deliberate changes to those sources. The drift test needs the parent checkout. Production builds use the checked-in module and work with site/ alone.

A supported issue needs the mapped number and matching linked C or Python file. A contradictory language label excludes it. The list is fetched live and assignment still comes from GitHub. Unmapped maintainer items never supply commands. The task guide uses only trusted catalogue paths and presents the tool and runner for the selected exercise. It never executes a program or accepts a file upload. Verify the current PR even if its number was remembered. A cached listing cannot establish availability or award credit.

My contribution stays accessible without completing a rehearsal. If every issue is assigned, keep practising, check the Claimed filter for an existing task or refresh later. The verification panel exposes the exercise contract and a saved verified receipt when available.
