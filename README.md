# Over the UK

[Watch a flyover](https://over-the-uk.vercel.app/) · [Explore the globe](https://over-the-uk.vercel.app/#globe)

Pick a UK city to see when the International Space Station or another satellite will pass above it. Play the pass, check its direction and peak height, or save the time to your calendar. Switch the globe between dark and light, rotate Earth, speed up time and select a spacecraft to follow its orbit.

The tracker uses published orbital elements to calculate positions on your device. The UK filters distinguish spacecraft above British land from records with a UK registration or ownership link. A satellite above the horizon can still be invisible. The [data guide](https://over-the-uk.vercel.app/about/) explains visibility, coverage and limitations.

## Run the tracker

Use Node.js 22.16 or later. From a fresh checkout, run the following commands.

```sh
npm ci
npm run verify
npm run preview
```

Open [localhost](http://127.0.0.1:4173/). Set `PORT` to select another port. For a local rebuild and preview together, use `npm run dev`. This release replaces the original single HTML file with a build that emits the website in `dist/` and a dedicated browser worker for orbit calculations.

`npm run verify` rebuilds the site and runs the orbit and server tests offline. To run the optional browser checks, install a Playwright browser with `npx playwright install chromium`, then run `npm run test:browser` after the build. Set `BROWSER=webkit` or `BROWSER=firefox` to test those engines after installing them. The script uses a temporary local server unless `TEST_URL` names a running site. Chromium checks include automated accessibility scans.

## Hosting

The original site used Vercel’s Git integration with `main` as its production branch. The repository now includes `vercel.json` for the build, security headers, orbit function and routes. With the repository root selected in Vercel, the build runs `node scripts/build-vercel.js` and publishes `dist/`. The wrapper uses the deployment hostname for shared links. Set `SITE_URL` to override the canonical HTTPS origin.

The production function at `/api/orbits.csv` uses a single region and [Vercel’s runtime cache](https://vercel.com/docs/runtime-cache). On the first request after three hours, it checks [CelesTrak’s active GP catalogue](https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=csv). Requests share a compressed, validated copy of the data. The `X-Orbits-As-Of` header identifies when the returned file was retrieved. Failed downloads retain the last usable file or the bundled snapshot and its original date. The cache is temporary and can be evicted.

An upstream HTTP error pauses refreshes in the cache. Review the function logs and [CelesTrak’s usage policy](https://celestrak.org/usage-policy.php) before clearing that cache. The browser can request the static backup directly via `/api/orbits.csv?snapshot=1` even if the function fails. After 72 hours without fresh data, the tracker labels the view as a historical replay and disables calendar export.

Local and preview builds use the bundled catalogue. For static hosting, run `npm run build` and publish the contents of `dist/` at the domain root. This path needs no server function and cannot refresh the feed automatically. Run `npm run refresh` when a new snapshot is needed, then `npm run verify`. Keep `public/api/orbits.csv` and its retrieval date in `src/feeds.js` together. Coordinate downloads with any production refresh and respect the provider’s minimum interval.

## Credits

Built by Yash Kumar. Orbital elements and satellite catalogue data come from [CelesTrak](https://celestrak.org/). [satellite.js](https://github.com/shashwatak/satellite-js) provides SGP4 propagation. Earth imagery is from [Three Globe](https://github.com/vasturiano/three-globe), with boundaries from [Natural Earth](https://www.naturalearthdata.com/). The build includes third-party notices in `/licences.txt`.
