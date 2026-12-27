# OpenCodeX for Vercel

This is the complete Vercel edition of OpenCodeX with Google Forms. It includes all nine course levels, Byte, GitHub screenshots, Quick Checks, the issue board and PR verification, badges, certificate PDF and image export, LinkedIn sharing, contributor heart, feedback and legal pages.

## Deploy

1. Extract the ZIP. Open the folder containing `package.json` and `vercel.json`.
2. Put its contents in a new Git repository and import it into Vercel. Select **Other** as the framework preset. Use the directory containing `vercel.json` as the project root. The included configuration runs `npm run build` and serves `dist`.
3. Choose Node.js 24 and deploy. The site is static. No database, server functions or API keys are required.
4. Open `/contributors/` and click **Finish** to check the form. If you use a custom domain, set the optional Vercel variable `SITE_URL` to its origin (for example, `https://learn.example.org`) and redeploy. Otherwise the build uses Vercel’s production domain for the course links and SEO metadata.

## Feedback

**Finish** opens the [Google Form](https://forms.gle/rnA7nrcwFiRD2TU2A) in a new tab. The existing `/feedback/` address also has a link to the same form. No course data is added to either link. Manage responses in the form owner’s Google Forms account. To change the destination, update the link in `views/contributors.html`, `views/feedback.html` and `test/site.test.js`.

## Local development

Run these commands with Node.js 24 from the project root.

```sh
npm ci
npm test
npm run dev
```

Open http://localhost:3000. Restart the development server after edits. Run `npm run build` to generate the static site in `dist/`.

## What stays connected

- Level 8 and the contributor heart use [silven-mohan/OpenCode](https://github.com/silven-mohan/OpenCode). Issue claiming and challenge tests run in that repository’s GitHub Actions. Its repository history, workflows and secrets stay on GitHub. You do not need a GitHub token for the website. The public API has rate limits. The issue board can fall back to the bundled snapshot.
- The GitHub repository, issue numbers and validation checks are linked. Keep them together if you later change the practice project.
- Learner progress and the PR verification code are saved in the browser for each origin. A new Vercel domain starts with fresh progress. Existing learners should finish active contributions and save certificates on the original site first.
- LinkedIn sharing depends on the receiving device. The fallback provides an image and a caption to copy.
- The course owner and contact information remain in the credits and legal pages. Review them if someone else runs the deployment.

