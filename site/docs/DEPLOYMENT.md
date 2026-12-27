# Deployment

Run Node 24 from the site directory. Use npm ci, npm test and npm run dev. The development server builds once and listens on loopback at port 3000. Set PORT to choose another port. Restart after edits. The server uses its local origin.

## Production build

Run `npm run build`. The build replaces dist completely. Publish only that output. A local build uses http://localhost:3000 unless an origin is configured.

In Vercel, choose the folder containing package.json and vercel.json as the project root (site in the parent repository). Select Other, Node 24, build command `npm run build` and output directory `dist`. The configuration adds nosniff and strict-origin-when-cross-origin headers. No functions or secrets are required.

The build prefers SITE_URL, then VERCEL_PROJECT_PRODUCTION_URL, then VERCEL_URL. For a custom domain, configure DNS and HTTPS through the host, set SITE_URL to the bare HTTPS origin and rebuild. The build reads process environment variables directly. The .env.example file documents the variable. Preserve the existing origin for returning learners.

## Checks and troubleshooting

- A build failing origin validation needs a plain HTTP or HTTPS origin without credentials, paths, query or fragment. Enable Vercel system variables or set SITE_URL explicitly.
- Check canonical and social tags, robots.txt and sitemap.xml against the intended domain. Preview builds can point to the production domain.
- For missing files, verify the output directory, filename case and duplicate asset names. Serve over HTTP rather than opening HTML directly.
- Check /, /#issues, /contributors/, /privacy/, /credits/, /storage/, /feedback/ and /terms/. Verify the feedback destination without posting. For API errors see [GitHub integration](GITHUB-INTEGRATION.md).
