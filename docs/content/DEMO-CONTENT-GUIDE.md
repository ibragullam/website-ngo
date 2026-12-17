# Local preview

Use a local production build. Stop any running instance on the same port before starting another. In PowerShell from the project root, with the existing local PostgreSQL connection and authentication settings available, run

```powershell
$env:SITE_URL = 'http://localhost:3000'
$env:AUTH_URL = $env:SITE_URL
npm.cmd run build
$env:NGO_DEMO = 'true'
npm.cmd run start -- -H 127.0.0.1 -p 3000
```

Open [localhost](http://localhost:3000/en). Check for the visible demo label. Restart with `$env:NGO_DEMO = 'false'` for normal mode. The switch is read on the server. It does not require a rebuild. Keep the deployment setting absent or false. Never expose the local preview through a public reverse proxy.

[The guard](../../src/config/demo.ts) requires an explicit true flag, exact matching loopback Host, SITE_URL and AUTH_URL, and rejects CI and Vercel contexts. The loopback bind is essential. A Host header alone is not an authentication boundary. Preview responses set X-Robots-Tag and private cache directives. The demo sitemap contains no page entries. Requests for preview assets return 404 when disabled.

[Fixtures](../../src/data/demo/index.ts) are TypeScript samples, separate from the database. [Preview components](../../src/components/site/editorial.tsx) pass selected data to browser controls. The sample photographs are synthetic and stored under src/data/demo/images. The preview image handler accepts only enumerated WebP names. The demo homepage replaces the regular homepage while the flag is active. Internal sample panels are marked separately. Regular CMS content, account access and real recruitment actions remain operational on their own routes. Never use real applicant information during demonstrations.

Fictional listings open local preview dialogs. Videos are storyboards. Sample documents have no download action. Contact draft review stays local. No payment provider is connected. The general demo catalogue is English with language markup. The navigation, hero copy and local controls use the selected language where translated.

Run `node tests/editorial.mjs` in demo mode. Run `node tests/routing.mjs` in normal mode. Run `node tests/responsive.mjs` for the cross-section of public and sign-in pages.
