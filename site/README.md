# OpenCodeX

OpenCodeX helps beginners make a first open-source contribution. Byte guides learners through short explanations, interactive Git exercises and a real pull request to [OpenCode](https://github.com/silven-mohan/OpenCode).

| Level | What learners practise |
| --- | --- |
| 1. Open Source | Identify software freedoms and classify projects |
| 2. Git & Version Control | Trace edits from a working directory to GitHub |
| 3. Git Setup | Install and configure Git |
| 4. Basic Git Commands | Stage, commit, inspect and undo edits |
| 5. GitHub Fundamentals | Share Hello World and get updates |
| 6. Branching & Merging | Combine features and resolve a conflict |
| 7. GitHub Collaboration | Fix a greeting and open a practice PR |
| 8. Your First GitHub Task | Claim an issue and verify a real fix |
| 9. Share Your Contribution | Draft a LinkedIn or portfolio note and earn Contribution Summary |

New badges require topic checks and a practical activity. Level 8 uses GitHub verification alone and accepts qualifying open PRs. The certificate supports local PDF and PNG export and a LinkedIn sharing flow. The contributor heart recognizes public contributors.

### Inside the lessons

![GitHub Code menu shown in the lessons](public/assets/images/github/files.png)

The [GitHub Docs screenshot](https://github.com/github/docs/tree/main/assets/images/help/repository) is by GitHub and its contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Run locally

Use Node.js 24 and npm from the directory containing this README. The site uses HTML, CSS, browser ES modules, SVG, Canvas and Node built-ins. There are no runtime packages.

```sh
npm ci
npm test
npm run dev
```

Visit http://localhost:3000 and restart the server after edits. Run `npm run build` to regenerate the static `dist/` directory. See [Testing](docs/TESTING.md) for the optional Chrome suite.

## Source layout

- `src/pages/` contains the course shell, contributors, feedback and legal HTML.
- `src/styles/{base,levels,pages}/` contains shared and page-specific CSS.
- `src/js/{core,components,levels,services,certificate}/` contains navigation, UI, exercises, storage, GitHub requests and export code.
- `public/` holds assets, fallback issue data, robots.txt and sitemap.xml.
- `scripts/`, `tests/` and `docs/` hold build tools, checks and guides.

## Integration and limitations

[Progress](docs/STORAGE.md) stays in localStorage on the current browser profile and origin. Clearing data or switching domains can break the browser link to a PR. Local records are editable and certificates are not tamper-proof credentials.

The [GitHub integration](docs/GITHUB-INTEGRATION.md) uses public reads and the practice repository's Actions workflows. Cached issues may be stale. Verification needs a network connection and available API quota. Native sharing depends on device support. The fallback offers a downloadable image and caption.

**Finish** on the contributors page and [/feedback/](src/pages/feedback.html) open the same [Google Form](https://forms.gle/rnA7nrcwFiRD2TU2A) without prefilling course data. Responses are managed in Google Forms.

## Deployment and development

Set Vercel's project root to this directory, select Other and Node 24, and use the included build and output settings. Set SITE_URL for a custom domain. See [Deployment](docs/DEPLOYMENT.md), [Architecture](docs/ARCHITECTURE.md), [Learning flow](docs/LEARNING-FLOW.md) and [Contributing](CONTRIBUTING.md).

## Credits and licensing

Created by Silven Mohan. The parent OpenCode repository carries an [MIT notice](../LICENSE.md) © 2026 Nakka Silvan Mohan. This directory has no separate software licence. DM Sans is distributed under the [SIL Open Font License](public/assets/fonts/OFL.txt). See [Credits](src/pages/credits.html) for artwork, screenshot attribution and trademarks.
