# Orbit Watch · 2.6.0

Track spacecraft from 21 UK locations or your device position and follow them back to the launches, vehicles, companies and sites that put them in orbit. Choose Tonight to plan a sighting, or open the globe to explore the catalogue. Archive, Stories and Tools cover launches, historical flights and payload comparisons.

## Start locally

Use Node.js 22.16 or newer. In a release folder containing `dist/`, run `npm run preview` and open [the preview](http://127.0.0.1:4173). The Git checkout contains source files. The downloadable package also contains the compiled site. Use HTTP at the site root. Opening `index.html` directly cannot load the orbital worker and root-relative assets.

For development or a fresh checkout, run the following commands from the folder containing `package.json`.

```sh
npm ci
npm run verify
npm run preview
```

`npm run dev` builds and serves the site. Rebuild after changing source files. The included preview server listens on the loopback address only. Set `PORT` to choose another port. Deploy only the contents of `dist/` as public files. The build replaces `dist/` each time.

## Preview locally and choose a hosting target

This branch keeps the tracker from version 2.2 and adds the launch archive, stories, calculators and Black Arrow replay. The sun or moon in the header changes the whole site. Dark is the initial theme. Your browser remembers the site theme, selected city and globe lighting. The globe and rocket scenes follow a site change. Their own lighting controls still work independently.

Automatic Vercel Git deployments are disabled for `codex/full-site-redesign` in [the branch configuration](https://vercel.com/docs/project-configuration/git-configuration). Review this build locally before publishing. The setting applies only to this branch. For a public site, choose one source of automatic orbit updates to avoid duplicate requests to CelesTrak.

| Host | Build and routing | Orbit catalogue |
| --- | --- | --- |
| Vercel | `node scripts/build-vercel.js` with `vercel.json` | Production function checks for updates on demand, at most once per three hours under normal cache operation. |
| Cloudflare Workers | `npm run deploy` after the account checks below | Scheduled refresh every three hours using Workers KV. |
| Cloudflare Pages or another static host | `npm run build` then serve `dist/` | Bundled snapshot only. |

### Vercel

For a future deployment, confirm the intended project, Git source and production branch in Vercel. Use the repository root. The build wrapper runs the standard build before moving the fallback CSV to `dist/api/snapshot.csv`. This prevents static files from shadowing the live route. The wrapper uses the Vercel hostname for share links unless `SITE_URL` supplies a canonical HTTPS origin. Run `npm run build` again before using the local static preview after testing the wrapper.

In production, `/api/orbits.csv` uses [Vercel’s runtime cache](https://vercel.com/docs/runtime-cache) and a single function region. The function serves a validated copy and reports its retrieval time in `X-Orbits-As-Of`. A failed download leaves the previous usable record or the bundled file in place. The browser can request `/api/orbits.csv?snapshot=1` independently when the function is unavailable. Previews always use the bundled data.

An upstream HTTP error pauses requests via the runtime cache. Investigate the project’s function logs and the [CelesTrak usage policy](https://celestrak.org/usage-policy.php) before clearing that cache. Cached data can be evicted. After a future release, check the home page, the data timestamp and the backup route on the intended host.

### Cloudflare Workers

Use the Worker for a public tracker. It serves the static files, sets the absolute share image URL and reads a shared KV namespace. A scheduled job checks for fresh orbital elements at 00:23, 03:23, 06:23 and every three hours thereafter in UTC. This avoids a request to CelesTrak from every visitor. No third-party API key or client token is required.

1. Install the locked dependencies with `npm ci`. Run `npm run dry-run` to validate the build and preview Wrangler’s bindings.
2. Authenticate with `npx wrangler login` and confirm the target account with `npx wrangler whoami`. Review `name` in `wrangler.jsonc` before the first deploy. An existing Worker of that name in the selected account may be replaced.
3. Run `npm run deploy`. This runs verification before Wrangler publishes. The configuration requests a Workers KV binding called `ORBITS` through [automatic provisioning](https://developers.cloudflare.com/workers/wrangler/configuration/#automatic-provisioning). Keep the namespace ID if Wrangler writes it to the configuration. If that feature is disabled in the account, create a namespace in the dashboard and set its ID on the ORBITS binding.
4. Open the resulting workers.dev URL and test a station pass. Run `npm run test:worker -- https://YOUR-HOST` using the actual origin, first after deployment and again after the next scheduled run. The current response should eventually have a newer `X-Orbits-As-Of` timestamp than the `?snapshot=1` response. Check the Worker’s scheduled events, errors, KV usage and request limits in the dashboard.
5. For a custom domain, attach the domain to this Worker in Cloudflare and deploy with `SITE_URL=https://YOUR-HOST npm run deploy`. Replace YOUR-HOST with the real domain. This builds canonical links, absolute preview metadata, robots.txt and a sitemap. Leave SITE_URL unset for a host-independent build. Deploy at the domain root.

If the scheduled download fails, the last good KV copy remains available. On a new deployment with an empty namespace, the site serves the included file until the first successful refresh. Check access to the upstream feed and the job logs before announcing live updates. A Worker deployment can be rolled back using [Cloudflare’s version history](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/). Preserve the previous release and avoid deleting the namespace during a rollback.

## Publish a snapshot with Pages

The separate Pages ZIP has `index.html` at its root. Use [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) to upload that ZIP or the `dist` folder. This version works without a Worker or database. It cannot run the scheduled refresh. The orbit view switches to a labelled historical replay after 72 hours. For a fixed deployment with reliable social previews, rebuild with `SITE_URL=https://YOUR-HOST npm run verify` and upload that `dist` folder.

To update a static release, run `npm run refresh` followed by `npm run verify` and re-upload the compiled files. This fetches the current [CelesTrak active GP catalogue](https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=csv), validates it and updates both the file and retrieval time. Keep those changes together. Respect the [CelesTrak usage policy](https://celestrak.org/usage-policy.php). Reuse recent data, request compressed data and avoid duplicate refresh jobs.

## What updates and what stays dated

- **Orbit data.** The included CSV was retrieved on 19 December 2026 at 13:23:22 UTC. It contains 16,954 rows, including six-digit catalogue numbers. The Cloudflare scheduled job checks format, size, sample rows, ISS recency and unexpected shrinkage. The browser validates the file and propagates usable elements using satellite.js in a dedicated worker. Element age, missing fields and propagation failures can reduce the plotted total. No background location tracking is used.
- **Time.** Calculations are in UTC. The interface uses Europe/London including summer time. Playback is an accelerated preview of a pass. The globe has its own clock. A tab checks for updated files every three hours while visible. After 72 hours without fresh data it falls back to dated replay and hides calendar export. A wrong device clock can also trigger replay.
- **Viewing conditions.** Rising and setting times refer to a 10° threshold above the selected horizon. A possible ISS sighting requires a sunlit station while the local Sun is below −6°. We check at one-second intervals across the full pass, refine shadow and twilight crossings, and use the predicted viewing interval for the preview, the globe and calendar exports. The schedule also lists geometric passes. Earth shadow is approximated by a cylinder. Atmospheric effects, buildings, cloud and manoeuvres can change visibility. These are predictions. No camera or radar observations are being streamed.
- **Map.** The hero uses a fixed night view to make Britain legible. The interactive globe rotates and supports dark and light modes. Height is compressed for display. The land test uses a simplified Natural Earth boundary and can differ near coasts. The separate launch map groups 32 selected missions into nine launch areas. A mission can be UK-linked through the payload, provider or place of departure.
- **Archive.** The 18 December 2026 edition contains 882 satellite records, 32 launches, 18 launch vehicles, 14 providers and 14 sites. Its historical status counts are fixed. The CAA documents are August 2026 editions. A licence, UK catalogue code, registration, place of manufacture and launch provider describe different relationships. The globe’s UK labels use the edition’s known IDs and designators. New spacecraft can appear in the global catalogue before they are researched for UK inclusion. A catalogue listing does not prove current service.
- **Editorial maintenance.** Check the [CAA registers](https://www.caa.co.uk/space/about-the-space-team/licences-granted-and-registers-of-space-objects/), catalogue, provider handbooks and sources on the relevant detail pages when issuing a new edition. Update `content/snapshot.json`, `content/highlights.json`, `content/tags.json`, `src/archive-orbits.json`, `src/archive-model.js`, stories, dates, tests and related copy together. Reconcile both object identifiers, group payloads by launch, review for losses or re-entry and verify register page links. Never infer manufacture from the owner field. Updating the GP file alone leaves this edition intact.
- **Payload comparisons.** The 18 rocket profiles have 45 sourced mission figures across four destinations. The calculator uses integer tenths of a kilogram, whole payloads and a new adapter or dispenser for each flight. One flight is a mass-only result. The suggestion compares published configurations of operational vehicles. It prioritises fewer flights, then lower rated mass. Its reference condition matters because orbit and recovery requirements differ. A minimum and a flown example cannot rule out a heavier load. There is no single comparable SR75 limit in this edition.
- **Starship.** The [SpaceX presentation, slide 25](https://content.spacex.com/cms-assets/FINAL_Documents%20and%20Updates/SpaceX%20IPO%20Roadshow%20Presentation.pdf#page=25) gives a minimum target of 100 t for V3 reusable and 200 t for a future vehicle. These are design expectations. The [Flight 14 record](https://www.spacex.com/launches/starship-flight-14/) describes an actual deployment. Neither mass figure is inferred from that flight.
- **Fairings.** The rotatable model compares one centred box against two Rocket Lab Electron outlines, a simplified test cylinder within the Falcon barrel or the figure 4 envelope in the [March 2020 Starship concept guide](https://web.mit.edu/2.70/Reading%20Materials/SpaceX%20%20Starship_users_guide_v1.pdf#page=3). Camera rotation is independent of the box orientation. A positive result only establishes geometric clearance in the chosen model.
- **Costs and periods.** Pricing is an editable US-dollar example for a shared flight to Sun-synchronous orbit. The budget tool rounds affordable mass down to the nearest tenth within 0.1 to 300 kg. The orbit player models a prograde circular equatorial orbit with an Earth-fixed reference point.
- **Illustrations.** Black Arrow replays its final flight in six illustrated chapters over 18 seconds, or 54 seconds at read-along speed. The replay clock measures playback time. The directory uses one height scale alongside [Parliament’s 96 m Elizabeth Tower](https://www.parliament.uk/about/living-heritage/building/palace/big-ben/facts-figures/). The gallery shows a common baseline and a moving dimension line. The Woomera replay interprets the hardware and paintwork visible in [the R3 launch photograph](https://journal.sciencemuseum.ac.uk/article/black-arrow-r4-the-object-behind-the-screen/). The drawings are schematic. The OneWeb story uses all 21 profiled flights in chronological order.

## Local map and pass countdown

On the globe, press the target under the zoom controls or focus the globe and press Home. The map opens on the chosen city while the browser requests one position. With permission the globe uses that position for the horizon, look angles, range, lighting and passes. If the request is denied or times out, it labels the city fallback. The map opens with 24 km on its short side and can zoom to 12 km. At the opening scale, minus, pinch in or wheel out on the focused map returns directly to Earth. Escape works at either scale. The separate button beside a satellite name takes you back to its position on the globe.

The north-up map shows simplified UK geography, ground positions and an arrow for the viewing direction. Outside coverage, directions and the forecast still work. Above me lists targets at or above 10° elevation, highest first. It groups station records with identical orbital elements and epoch. Search and All keep individual records available. The visibility filter can narrow the list to sunlit spacecraft in a dark sky or to the ISS in those conditions. The default forecast prioritises sunlit intervals with the Sun more than 6° below the observer’s horizon among 12 featured spacecraft over the next 24 hours. It favours windows of at least a minute when available. When a satellite is selected, the countdown follows that object’s next pass within 48 hours, including passes in daylight and shadow. It uses the first suitable interval when one exists. After the start, the timer counts down to the end and the arrow follows the current bearing. Times follow the globe clock and use Europe/London. These are predictions. We do not model apparent magnitude, local obstacles or clouds.

Use HTTPS or loopback for device positioning. Both hosting configurations permit same-origin geolocation. The site keeps the fix in page memory, passes it to the local orbit worker and excludes coordinates from URLs, storage and network requests. Clipboard links identify the satellite and may include a chosen city. A city change or reload returns the globe to a city centre. Flyover keeps its separate UK city.

The site loads one static map file on first local use. To regenerate it, save [GeoNames GB.zip](https://download.geonames.org/export/dump/GB.zip) and the [Natural Earth 1:10m GeoJSON layers](https://github.com/nvkelso/natural-earth-vector/tree/master/geojson) in one source directory. Keep GB.zip intact. Remove the ne_10m_ prefix from land, urban_areas, lakes, rivers_lake_centerlines and roads, retaining the .geojson extensions. Run `python3 scripts/local-map.py /path/to/source-directory` from the repository root. UK place labels are filtered and rounded from GeoNames under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the attribution in About and the build notices.

## Tonight above you

Open Tonight in the navigation or scroll past the globe to plan a sighting. The separate More ISS passes button opens the full station schedule. Tonight uses your selected city or the device location you shared with the tracker. Changing the city updates Flyover, the globe and Tonight. Changing the globe simulation speed leaves the observing plan on UK time.

The orbit worker checks two days of passes for 12 featured spacecraft. It groups the sunlit intervals in darkness from noon to noon in Europe/London, including the morning after midnight. Once the last morning window ends, the guide offers the coming evening. It favours windows of at least one minute. When available, the initial recommendation favours the ISS. The list stays chronological until you change its order. Highest uses the peak inside each sunlit interval. Likely visible is an ISS-only shortcut using illumination geometry. It does not predict apparent magnitude. The 14-second preview follows the predicted elevation and compass bearing. Drag across the plot or use the arrow keys for a particular time. Calendar entries use the predicted start and end of that interval. The dated replay has no live countdown or calendar export.

Preview on globe pauses at the selected interval and traces its path over the observer. For a named city, a saved link identifies the spacecraft and start time. A forecast refresh accepts an unambiguous shift of up to 90 seconds. A link outside the current forecast shows a notice. A device position and its pass key stay out of the link. Use a named city to share a sighting.

An optional offline comparison with Skyfield is described in [QA.md](QA.md). The website does not require Python.

## Tracking on a phone

Scroll from Flyover to the globe or choose Explore Earth. The page settles near the tracker and lets you scroll on to Tonight. Reduced motion disables scroll snapping and the relative movement of the stars and Earth. Search, filters and the satellite list open from the bottom. Choose a result to see it on Earth, then tap its name to reopen details. On short landscape displays the controls occupy the lower right beside the map.

The mobile suite checks changes in available space, including the [iPhone Duo sizes published by WebKit](https://webkit.org/blog/18486/). It uses simulated location and browser viewports. Test a real keyboard, Safari toolbar changes and folding on a physical device before public release.

## Quick tour

| Path | Activity |
| --- | --- |
| `/#globe` | Track a satellite, use a local map or search the catalogue |
| `/#tonight` | Preview possible sightings and save a pass to your calendar |
| `/stories/#black-arrow` | Follow Black Arrow R3 from Woomera to Prospero’s release. The old `/#black-arrow` link redirects here |
| `/archive/?tab=vehicles` | Compare rocket heights with Elizabeth Tower and search by rocket or provider |
| `/archive/?compare=electron,starship,falcon-9&select=starship` | Compare heights and switch between night and day |
| `/archive/?vehicle=starship` | Inspect Starship and Super Heavy separately |
| `/tools/` | Choose an orbit, vary the load, animate the first batch and export a CSV |
| `/tools/?vehicle=rfa-one#capacity` | Follow 40 payloads across six illustrative flights |
| `/tools/?vehicle=skylark-l#capacity` | Explore a suborbital experiment |
| `/tools/?vehicle=starship#fit` | Rotate the box, find its best orientation and check the cross-section |
| `/tools/#cost` | Drag along the price plot or set a budget |
| `/tools/#orbit` | Compare one day at 400 km with one at geostationary altitude |
| `/stories/#map` | Play the OneWeb deployment record |

## Project map

| Location | Purpose |
| --- | --- |
| `src/home.js`, `flyover.js`, `tracker.js`, `globe.js` | Home, pass player and interactive Earth |
| `src/tonight.js`, `night-model.js`, `mobile.js` | Night guide, chart sampling and mobile tracker behaviour |
| `src/compute.js`, `engine.js`, `orbits.js`, `feeds.js` | Worker messages, prediction, propagation and feed validation |
| `src/archive*.js`, `skyline.js`, `westminster.js`, `flight-map.js`, `content/` | Search, rocket drawings, regional map, profile records and provenance |
| `src/stories*.js`, `flight.js`, `woomera.js`, `about.js` | Story maps, Black Arrow and source notes |
| `src/capacities.js`, `payload*.js`, `tools*.js`, `lab.js` | Provider references, models, visualisations and export |
| `public/` | Artwork, local fonts, data, security headers and preview image |
| `api/orbits.js`, `vercel.json`, `scripts/build-vercel.js` | Vercel orbit cache, static fallback and route configuration |
| `worker.js`, `wrangler.jsonc` | Cloudflare application, schedule and storage bindings |
| `scripts/`, `tests/` | Build pipeline, local server, browser journeys, data checks and tests |

## Verification

```sh
npm run verify
npx playwright install chromium webkit firefox
npm run test:tracker
npm run test:mobile
BROWSER=webkit npm run test:mobile
npm run test:local
BROWSER=webkit npm run test:local
npm run test:browser
BROWSER=webkit npm run test:browser
THEME=light npm run test:browser
THEME=light BROWSER=webkit npm run test:browser
BROWSER=firefox npm run test:browser
```

For a faster pass over navigation and replay controls, run `CONTROLS_ONLY=1 npm run test:browser`. It uses real pointer drags with motion enabled, checks keyboard shortcuts and verifies that time stops during a drag.

Browser tests launch a temporary local server and write screenshots and axe findings to `qa/`. Set `QA_DIR` per browser to keep separate runs. Chromium runs the automated accessibility checks. Use `JOURNEYS_ONLY=1` for just the interactions. For a Cloudflare smoke test, run `npx wrangler dev --local --port 8797` and, in another terminal, `npm run test:worker`. No deployment is needed.

`node scripts/coast.js` regenerates the UK land outlines. `node scripts/stories-maps.mjs` rebuilds the map backgrounds. The header, footer and share card use the Orbit Watch wordmark with an open O and a blue dot in `src/brand.js` and `src/brand.css`. The build makes the adaptive SVG favicon, PNG fallback and touch icon. Run `npm run social` after building and installing Chromium to render the share card when the logo changes. Rebuild to copy changed artwork into `dist/`.

## Credits and intended use

Photography comes from the [NASA Image and Video Library](https://images.nasa.gov/). The [data guide](src/about.js) credits the individual images, including work by Mike Fossum, Reid Wiseman, Terry Virts and Frank Michaux. The photographs illustrate the subjects discussed in each chapter.

Created for Yash Kumar’s [Orbit Watch](https://github.com/imyashak/over-the-uk). Data sources and reference dates appear on the site. Preserve the generated `/licences.txt` and the attribution links for CelesTrak, the CAA, Natural Earth, Three Globe, satellite.js, Manrope, Space Grotesk, Instrument Sans, IBM Plex Mono and Source Serif 4. The site is an independent educational guide. It is unsuitable for operational tracking, flight design or collision avoidance.
