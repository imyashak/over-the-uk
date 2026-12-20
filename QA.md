# Release checks · Orbit Watch 2.6.0

## Observing and launch tools · 20 December 2026

- `npm run verify` passed all 89 tests, 960 record views and 1,858 distinct internal targets. Regression tests include station grouping, aliases, overlap selection, elevation crossings, peaks between plot samples, saved city passes, unknown flight limits and operational suggestions.
- With the bundled catalogue and London at 05:41 UTC on 20 December, 584 records above the elevation threshold produced 573 targets. Eleven entries shared the ISS orbit. Raw catalogue records stayed searchable.
- The London NovaSAR-1 pass at 07:13:56 led to the overlapping ISS at 07:14:07. The Manchester 07:13:46 pass retained its times in a calendar export and across named-city reloads in Tonight and on the globe. The Cardiff ISS window peaked at 87.56°, shown as 88°.
- An 85 kg LEO example suggested Electron with 215 kg remaining by mass. A 24,000 kg case suggested Vulcan VC6 at 407 km and 51.6°. A V3 load of 100,001 kg reported an unknown upper limit and flight count. Inspect the destination and configuration before comparing mass figures.
- Chromium passed the full browser checks in both themes at 320, 390, 768, 820, 1024 and 1440 px. The sampled axe runs at 390 and 1440 px reported no violations. Both engines passed the mobile, local position and tracker checks. WebKit also passed the shorter route sweep in both themes. The mobile runs include the ten Duo sizes described below.

### Optional check with a second orbital implementation

Use an isolated Python environment with `skyfield==1.53`, `sgp4==2.25`, `numpy==1.26.4` and `skyfield-data==7.0.0`. After `npm ci`, run `python3 scripts/check-sky.py` from the repository root. It uses the package’s DE421 ephemeris and Skyfield’s built-in time tables. It needs no network once installed.

For the night beginning 19 December, the test checked 6,732 directions across 102 windows for four spacecraft at 21 locations. Maximum angular separation was 0.00607°. The two implementations agreed on sunlight and local darkness at every midpoint. Both use the same orbital elements. This checks the supplied times and directions. It cannot identify missed passes, verify every shadow transition or establish actual sky visibility.

Physical devices, real GPS and calendar import, screen-reader testing, field observations and seasonal comparisons remain outside these checks. No deployment was run.

## Previous checks · Orbit Watch 2.5.0

## Tonight and the mobile tracker · 19 December 2026

- The build, all 80 tests, 960 record views and 1,858 distinct internal link targets passed verification. New tests cover UK clock changes, overnight grouping, short windows, orbital sampling, bearings across north and the location of the Black Arrow player.
- Both Chromium themes passed across 28 routes at widths of 320, 390, 768, 820, 1024 and 1440 pixels. The automated axe checks at 390 and 1440 reported no violations. WebKit passed the shorter route sweep in both themes. The existing map and tracker suites passed in both engines.
- Run `npm run test:mobile` and `BROWSER=webkit npm run test:mobile` after building. These tests resize a touch-enabled window while preserving a selected satellite, then repeat with a simulated device location. The ten [iPhone Duo viewports](https://webkit.org/blog/18486/) cover the short and tall variants of the outer and inner screens in both orientations and the split window. The tests also cover four conventional phone and tablet sizes, search, filters, direct taps, pass selection, playback, calendar export and three links from Archive to the replay. A Chromium wheel test checks that scrolling settles on the globe and can carry on to Tonight.
- The general design checker still flags hero composition, copy and layout conventions, including desktop column offsets and sections taller than the viewport. The layout scan had no findings at 390, 768 and 820 pixels. The original desktop globe and hero composition are intentional.
- These are emulation and automated checks. Physical folding, dynamic toolbar and keyboard changes on Safari, real GPS accuracy and observed visibility still need field testing. No deployment was performed.

## Previous checks · Orbit Watch 2.4.5

## Identity and local pass countdown · 19 December 2026

- The static build, 75 tests and release checks passed across six HTML documents, 960 record views and 1,856 internal link targets. An isolated Vercel build also passed and put the static orbit fallback at the expected path. No deployment was run.
- Both themes passed the Chromium browser suite at 320, 390, 768, 820, 1024 and 1440 pixels. The suite checks page titles, header and footer identity, responsive fit, accessible controls, calendar and CSV exports. Chromium reported no axe violations on the pages checked. Historical release names and the existing GitHub repository links are intentional.
- Chromium and WebKit passed the local view checks at 320, 390, 820 and 1440 pixels. Tests covered simulated permission and denial, a late fix, a position outside UK map coverage, a pass starting, simulation and dated replay. The map returned to Earth via minus, keyboard, wheel or synthetic pinch. The test positions stayed out of the request URLs, address bar and browser storage. Both engines also passed the tracker checks.
- Physical GPS, touch hardware, viewing conditions, actual brightness and the appearance of browser tabs and social cards in third-party apps were outside this test. The countdown describes estimated viewing windows. Its default shortlist covers 12 spacecraft. A selection can request other catalogue entries.

## Previous checks · Over the UK 2.4.4


## Local location target · 19 December 2026

- Chromium and WebKit passed the new local-view suite at 320, 390, 820 and 1440 pixels with simulated locations. The tests exercised a selected OneWeb satellite, compass bearings, map zoom, the sky view, both themes, denied location access, a delayed fix after changing city, keyboard return and a single map download. The sample coordinates did not appear in request URLs, page URLs or browser storage.
- Both engines passed the tracker suite at 320, 390, 768 and 1440 pixels. The Chromium browser suite passed 162 default-theme route and viewport combinations plus interaction checks with no reported accessibility flags. The new local suite also ran axe at 390 and 1440 in Chromium.
- Five added unit tests cover site validation, orientation and distance, sky angles, lighting against the existing ISS calculation and the location policy. Test local behaviour with `npm run test:local` or `BROWSER=webkit npm run test:local`.
- A real phone, actual GPS quality, hosted permissions and observed spacecraft visibility still need field checks. The sample position is simulated. The map has no street-level detail.

## Previous checks · Over the UK 2.4.3

## Satellite logo · 19 December 2026

- The shared home links, favicon and 1200 × 630 link preview use the same satellite and open O. The small icon cut widens the gaps between the body and panels. PNG dimensions and the adaptive SVG rule are checked during verification.
- The header and footer matched at 32 viewport widths from 320 to 1600 pixels in Chromium and WebKit in both themes. The checks measured the available space beside the menu, navigation, theme toggle and footer columns. The footer home link returned to the flyover.
- Both themes passed 648 layout checks across 27 views, six widths and two engines. The page checks now compare the size, weight, icon colours and home links of the header and footer. The 108 Chromium axe scans reported no violations under the selected rules.
- `npm run verify` passed all 67 tests and checked 47 build files, 960 record views and 1,856 internal targets. The share card was regenerated and inspected. Browser tab chrome, installation on a physical device, Firefox, screen readers and the hosted site remain unverified.

## Previous checks · Over the UK 2.4.2

## Flyover typography · 19 December 2026

- The interface now uses the same locally hosted Manrope variable font across pages. Main headings share the Flyover weight of 650, tracking of −0.063 em and line height of 1.06 on phones or 1.1 on wider screens. Heading size responds to the space available. At 390 CSS pixels, the Flyover, Globe and Black Arrow headings all measured 42 pixels. Flyover measurements also matched the previous build at 1440 pixels.
- The browser suite checks the loaded font, the computed family on controls and text, and the weight, tracking and line height of visible primary headings. Both themes passed the 648 layout checks across 27 views, six widths and two engines, Chromium and WebKit. The 108 Chromium axe scans found no violations under the selected rules. Chromium tracker checks passed at four widths.
- WebKit at 320 pixels showed the payload presets on one line and space between the Stories links. The artwork retains the lettering on the rockets and clock face.
- `npm run verify` passed 67 tests and checked 45 build files, 960 record views and 1,854 internal targets. The isolated local Vercel build passed with one font file and its licence. No hosted deployment, physical devices, Firefox or screen readers were tested.

## Previous checks · Over the UK 2.4.1

## Black Arrow replay · 19 December 2026

- The title uses the same typeface as the Satellite globe heading. The launch date is part of the introduction. One description changes with each of the six chapters. On landscape phones the buttons and timeline move beside the scene.
- `scripts/controls.js` checks the heading, date, shared typeface and screen position across all six chapter selections. The journey test checks the elapsed and total replay time at the Waxwing chapter.
- Chromium touch emulation at 320×568, 390×844, 560×320, 667×375, 844×390, 932×430 and 1440×900 kept the scene, slider and all buttons visible during six chapter selections after centring the player.
- `npm run verify` passed all 67 tests and checked 53 build files, 960 record views and 1,858 internal targets. The local Vercel build passed, including the heading, fallback CSV and absence of a static file at the live orbit endpoint.
- Chromium and WebKit passed 648 layout checks across both themes, six widths and 27 views. The 108 Chromium axe scans found no violations under the selected rules. The replay interaction tests passed in both themes. The full navigation journeys ran in dark mode.
- Physical devices, screen readers, Firefox and the hosted site remain unverified for this revision.

## Previous checks · Over the UK 2.4.0

## Site-wide light mode · 19 December 2026

- The header switch selects light or dark across all pages, including the missing-page view. A new browser starts in dark mode. A saved choice applies before the stylesheet loads. The globe and rocket comparison follow a site change and retain their own lighting controls.
- `npm run verify` passed 67 tests and checked 53 build files, 960 record views and 1,858 distinct internal targets. The Chromium tracker tests passed at 320, 390, 768 and 1440 pixels.
- Chromium and WebKit passed 648 layout checks across 27 views, six widths and two themes. The 108 Chromium axe scans at 390 and 1440 pixels found no violations under the selected rules. Use `THEME=light npm run test:browser` to repeat the light pass, adding `BROWSER=webkit` for WebKit.
- Both engines exercised the menu, sliders, playback and theme switching with keyboard and touch input. The theme checks in `scripts/themes.js` cover stored settings, separate scene controls, navigation, reloads, city, scrubber, fairing height, playback state and blocked local storage. The full data and navigation journeys ran in dark mode.
- A separate Chromium check found no overlapping header groups at 26 widths from 320 to 1600 pixels. Theme changes propagated between two open tabs.
- Verification was local. Physical devices, screen readers, Firefox and the hosted site remain unverified for this revision.

## Previous checks · Over the UK 2.3.2

## Mobile navigation, sliders and playback · 19 December 2026

- Chromium and WebKit both reproduced the original mobile menu at 175 pixels wide in a 521-pixel viewport. It now spans the full width under the header. Coverage was checked at 320, 390, 430, 521, 667, 768 and 780 pixels, including landscape. Crossing into desktop navigation releases the page. Escape returns focus to the menu button.
- The Black Arrow player groups Play, reset, elapsed time, the timeline and six chapter controls with the flight. Each named stop selects the corresponding keyframe. The clock measures 18 seconds of illustrated playback. The shared slider behaviour holds an active replay while dragging, resumes on release and leaves paused and keyboard-selected frames still.
- The OneWeb player preserves progress through speed changes. The payload launch and orbit controls support pause and scrubbing. Calculator scales show the selected value and remain stable during a drag, including custom quantities and heights above the usual slider range.
- On a 390-pixel Chromium touch emulation, dragging the Electron quantity from 59 to 134 moved the document zero pixels. A vertical swipe over the same grip scrolled 99 pixels and preserved 134. The globe allowed a vertical swipe through the canvas. Touch scrubbing worked on the flyover and Black Arrow.
- `npm run verify` passed all 67 tests, covering 52 build files, 960 record views and 1,857 internal targets. The Chromium tracker checks passed at four widths. A separate 390- and 1440-pixel motion check showed all 40 launch icons appearing after the rocket cleared the scene.
- Chromium and WebKit exercised 27 views at six widths each. The 54 standard Chromium axe scans found no violations under the selected rules. The browser suite now includes `scripts/controls.js` with animation enabled and pointer drags. Run `CONTROLS_ONLY=1 npm run test:browser` to repeat those interaction checks separately.
- The checks were local. Physical devices, screen readers, Firefox and the hosted site remain unverified for this revision.

## Previous checks · Over the UK 2.3.1

## Public and specialist review fixes · 19 December 2026

- The flyover, globe and calendar now agree on the predicted ISS sighting window. A London regression covers a pass that emerges from shadow after its peak. With the fixed test elements the visible stretch is 05:40:50–05:44:03 UTC on 20 December. A separate Belfast case checks the lower opening elevation. These are model results for a fixed dataset.
- Globe search recognises public names and catalogue numbers. The results distinguish the 10° cut-off, a possible sighting and a pass. Mobile visitors can browse the full Archive and Stories section menus.
- Provider filters preserve all six additional satellite links on flights 2024-149, 2025-276 and 2026-227. The archive separates operating status, orbit-feed membership and documented UK construction, and explains the limits of coverage.
- The Black Arrow replay gives Waxwing ignition a chapter. Ship and Booster have separate illustrations. OneWeb text follows the selected launch and readers can adjust playback speed. Payload comparisons distinguish evidence and orbit assumptions. The fairing tool explains sample dimensions and preserves custom ones.

### Verification

- `npm run verify` passed all 67 tests and checked 52 files, 960 record views and 1,857 internal targets. A separate local Vercel production build passed its checks and placed the backup CSV at `/api/snapshot.csv`, leaving `/api/orbits.csv` for the live function.
- Chromium and WebKit covered 27 views at 320, 390, 768, 820, 1024 and 1440 CSS pixels. The interaction tests cover calendar export, search, filters, records, mobile navigation, replay, tools, dated data and feed failure. The separate Chromium tracker suite passed at 320, 390, 768 and 1440 pixels.
- The 54 standard Chromium axe scans reported no violations under the selected rules. Additional checks covered the pass schedule, selected ISS, historical search and zoomed illustration states. With motion enabled at 390 and 1440 pixels, the first 40 Starship payload symbols cleared the exhaust. Pause and replay also passed.
- These are local checks. Firefox, physical devices, screen readers and the hosted deployment remain unverified for this revision. The earlier automated Stories design assessment is recorded below and was not repeated.

### Human retest

The original reviews used two independent AI agents. Give new participants the following tasks without guiding them through the interface. Record where they hesitate, what they expect each number to mean and what answer they give.

1. First-time visitor — Choose a nearby location. When and in which direction would you look for the ISS? Save the sighting and compare the calendar entry with the globe.
2. Space specialist — Reconstruct flight 2024-149. Identify the launch provider, explain the UK connection for each listed satellite and show which sources support its operating status.

## Previous checks · Over the UK 2.3.0

## Full redesign · 19 December 2026

The flyover remains the entry point. The globe now has a saved daylight setting. The new Black Arrow sequence, Archive, Stories and Tools are available from the same build. Image credits and data sources are in [About](/about/).

- All 62 Node tests passed. The build checker verified 52 files, 960 record views and 1,842 distinct internal targets.
- Chromium and WebKit passed 324 layout checks across 27 views at 320, 390, 768, 820, 1024 and 1440 CSS pixels. Neither browser reported page errors. The Chromium tracker suite also passed at 320, 390, 768 and 1440 pixels.
- The interaction checks covered city selection, the pass calendar and playback, globe themes, UK launch directory filters, vehicle comparisons, OneWeb replay, story navigation, payload, fairing and cost tools, plus dated, damaged and unavailable orbit data.
- Across 54 Chromium axe scans at 390 and 1440 pixels there were no reported violations under the selected rules. Manual testing on physical devices and with screen readers remains useful.
- Firefox could not open its test profile for this build. Run the Firefox suite in a working Playwright environment before claiming coverage.
- These checks ran locally. Verify the staged deployment, orbit feed timestamp and fallback before assigning the production domain.

### Stories design review

GATE: OPEN 20 (rounds used up)

After three rounds the design checker reported 20 open findings and six warnings. No waivers were applied. It treats Stories as a software landing page. The chapter uses its own headline, a photograph extending to the page edges and a map with an inset site description. Several findings apply to this same map and text alignment. Inspect the chapter at desktop width and the privacy link at 390 pixels when reviewing the design. These findings are separate from the functional and accessibility checks above.

| Rule | Element and viewport width |
| --- | --- |
| copy-headline | h1#st-map "OneWeb’s six launch sites"  [1440] |
| moment-none | (the page)  [1440] |
| hero-screen | main#main > div.space-stories "Stories Launch mapSpace historyManufactu"  [1440] |
| section-height | footer.closing "Over the UKAn independent guide to Brita"  [1440] |
| section-height | main#main > div.space-stories "Stories Launch mapSpace historyManufactu"  [1440] |
| one-section | main#main > div.space-stories "Stories Launch mapSpace historyManufactu"  [1440] |
| one-section | article#map > div.st-lead "OneWeb / 2019–2026 OneWeb’s six launch s"  [1440] |
| one-heading | div#st-fact > h2 "Kourou"  [1440] |
| container-edges | main#main > div.space-stories > div.wrap "Stories Launch mapSpace historyManufactu"  [1440] |
| container-edges | article#map > div.st-lead "OneWeb / 2019–2026 OneWeb’s six launch s"  [1440] |
| container-edges | article#map > div.st-lead > div.st-cover  [1440] |
| container-edges | div#st-fact > p.st-eyebrow "French Guiana"  [1440] |
| container-edges | div#st-fact > h2 "Kourou"  [1440] |
| split-pair | article#map > div.st-spread.st-places "Kourou Baikonur Vostochny Sriharikota Fl"  [1440] |
| off-grid | footer.closing > div.wrap > div.byline > a:nth-of-type(2) "Privacy & use"  [390] |
| edge-left | div.space-stories p.st-eyebrow "French Guiana"  [1440] |
| edge-left | div.space-stories h2 "Kourou"  [1440] |
| edge-left | div.space-stories p.st-total "6 satellites on this flight"  [1440] |
| edge-left | div.space-stories p.st-vehicle "Soyuz rocket · Arianespace"  [1440] |
| edge-left | div.space-stories p.st-copy "A French factory, a South Americ"  [1440] |

---

## Previous checks · 2.1.1

## Rocket illustrations and scale comparison · 19 December 2026

The gallery, comparison views and Black Arrow replay were tested locally. There was no public deployment. The previous release’s full browser matrix is recorded separately below.

- All 54 Node tests passed. The build checker verified 39 files, 960 archive views and 1,832 distinct internal targets. The Cloudflare Worker dry run succeeded with the assets and orbital data bindings.
- At 320, 390, 768, 1024 and 1440 CSS pixels in Chromium, all 18 rockets shared the tower’s baseline. Rendered heights matched the ratio to the 96 m tower to within half a CSS pixel. Both paging directions, keyboard focus updates, provider search and the five replay chapter controls passed at each width.
- The default, Starship and SaxaVord comparisons loaded at 390 and 1440 pixels. The Starship day and night switch worked on both. The 16 layout checks recorded no horizontal overflow, browser exceptions or HTTP error responses.
- Six axe scans covered the scale chart, Black Arrow and Starship at 390 and 1440 pixels. No violations were reported for the WCAG 2.0 and 2.1 A and AA tags. These checks do not establish full accessibility conformance.
- The illustrations convey relative size and flight stages. The scenery, service arm motion and trajectory are illustrative. Updated release stills and videos are in the launch kit.

### Automated design review

The rocket directory finished its third review with **14 open findings and 7 warnings**. No waivers were applied. The checker treats the directory as a promotional landing page. The chart and searchable list share the page so readers can compare rockets and open records directly.

| Open checks | Count | Observation |
| --- | ---: | --- |
| cta, moment-none | 2 | No hero call to action or preset animation section. |
| off-grid | 1 | Navigation and list metadata use their own alignment. |
| hero-screen, section-height, one-section | 4 | The scrolling archive and footer do not fill exact viewport multiples. |
| one-heading | 1 | The directory contains a page heading and a subheading for the searchable list. |
| container-edges | 5 | The archive wrapper, navigation and centred tower labels differ from the expected promotional grid. |
| no-visual | 1 | At 390 pixels, the checker measures the inline artwork at 11% of the whole directory, below its 25% target. |

---

## Prior release · 2.1.0

Tested locally on 18 December 2026. The site is prepared for publication. There was no production deployment, account change, public post or push to the original repository.

## Checks completed

| Check | Result |
| --- | --- |
| Node tests | 54 passed. Includes propagation, pass timing, shadows, UK filters, launch records, maps, tools, damaged files, a long-running offline tab and Worker cache behaviour. |
| Release inventory | 38 files, 960 archive detail views and 1,831 distinct internal targets checked. External editorial links were not exhaustively revalidated in this run. |
| Reproducibility | Clean installation from the lock file and a second independent build produced identical public files. The temporary test origin check in 2.0 verified sitemap generation. The release has no hard-coded deployment host. |
| Browser layouts | 27 page states at 1440, 1024, 820, 768, 390 and 320 CSS pixels in Chromium, WebKit and Firefox. All 486 combinations passed the heading, overflow, off-screen control, console and HTTP checks. |
| Interaction tests | Passed in all three engines. Included calendar export, flyover playback, time scrubbing, city change, satellite selection, globe movement, zoom, filtering, orbit updates with the selected spacecraft preserved, launch-to-satellite navigation, rocket comparison, provider maps, stories, calculator validation, mobile menu, missing pages and failed feeds. |
| Accessibility | Zero axe violations in the 54 Chromium scans using WCAG 2.0 and 2.1 A and AA tags at 1440 and 390 pixels. The reduced-motion setting starts the globe paused. These automated tests do not establish full conformance. Physical-device testing and a human screen-reader session remain useful. |
| Performance | On the tools page the local performance check reported no failures, zero layout shift, no long tasks and one warning about the intrinsic width of the vector star field on mobile. Compressed scripts totalled 248,357 bytes across all routes. The separate orbit feed is 2.52 MB before compression. These are local measurements. |
| Packages | The 2.1 build retains the dependency versions of 2.0. A clean local installation from the lock file used the offline npm cache. |
| Cloudflare | Wrangler dry run bundled the script and recognised ASSETS and ORBITS. The 2.1 local runtime passed with empty KV. The tests also simulate updates, corrupt downloads and upstream failure. Confirmed HTTP status codes, headers, absolute share metadata, hashed script caching, orbit retrieval, explicit backup and the 404 page. The scheduled job was tested using fixture downloads. Its first real execution in the target Cloudflare account is still to be verified. |

## Specific checks in 2.1

- Exercised Black Arrow from staging to orbit, the restart control, timeline scrubbing, day and night, keyboard zoom, the London skyline and rocket search by vehicle and provider. The archive review also rendered 4,896 ordered lineups in isolation and checked zoom labels for each vehicle.
- Played or stepped through the OneWeb story, restored a saved flight after reload, reset it and followed the mission link. The orbital player was checked at 400 km and near a geostationary orbit.
- Tested changing a Starship target, moving to another vehicle and restoring the choice, downloading the capacity CSV, importing a small Sun-synchronous load for pricing, validating an invalid budget and preserving the quantity of 49 through the fit tool. Checked cutaway projection, rotation, cross-section and three face orientations.
- For a 150 kg payload repeated 40 times with 250 kg of hardware per flight, the 1,300 kg RFA ONE reference permits seven items per batch by mass. The regression test expects six flights with five items in the last flight, making 7,500 kg across the campaign.
- Checked each vehicle’s capacity reference or absence of a verified figure. Blue Origin and Rocket Lab blocked some automated requests to their websites with HTTP 403. Their public pages were available through web search. A successful response from every external site cannot be guaranteed.

## First-visit review

Two additional AI reviewers evaluated the revised screens from a phone visitor’s and a space enthusiast’s perspectives. The reviews used local screenshots, source and model checks. Independent browser tests exercised their findings. Human usability testing remains outstanding.

- The selected vehicle now appears next to its OneWeb flight count. Black Arrow has a changing caption inside the player. The phone version of the mass and fit calculators shows the answer beside the controls.
- Distinguishing current mass from cumulative campaign mass, showing the hardware in amber and remembering configurations resolved the main comparison problems. The filter and export test each reference in its own right.
- A visitor can now test all three orientations of one box. The first sample button offers a wider load. A suborbital mission has its own playable experiment. SSO pricing is a separate example unless the imported payload is eligible.
- The original launch review also clarified replay clocks, scope of the global satellite count, motion preferences and navigation focus. These interactions remain in the browser regression suite.

## Design checker

**The tools page finished with 20 open findings and 10 warnings after three rounds. No waivers were applied.** The first run had 27 findings. Changes included visible range and filter labels, stronger text contrast and keyboard focus feedback. The remaining findings describe design decisions outside the automated browser checks.

| Open rule | Count | Area to review |
| --- | ---: | --- |
| heading-scale | 2 | The question and calculated mass are larger than the page title. |
| off-grid | 2 | The comparison rows are inset, and the preset controls have widths that adapt to the phone. |
| tilt | 1 | The launch vehicle points along its illustrated ascent. |
| moment-none | 1 | The checker does not recognise the custom launch and payload interaction as one of its preset effects. |
| hero-screen, section-height, one-section | 5 | The calculator, list and footer flow vertically with their content and the available screen. |
| one-heading | 1 | The tools title, active calculator question and comparison heading share the page. |
| container-edges, row-lines, split-pair, edge-left | 8 | A form and a wider drawing share a row. Their captions, result table and controls follow local column boundaries. |

The first release’s homepage check recorded 27 open design findings and 13 warnings. The 2.1 design pass focused on the updated tools. Retaining the hero and globe was an explicit design choice.

## After publication

1. Open the HTTPS origin in a clean phone browser. Check the city selector, one pass, the globe, a launch record and one calculator.
2. Check the social preview from the public host and verify the share image resolves. If the Pages upload is being used, set SITE_URL and rebuild before relying on link previews.
3. Compare current and backup timestamps after a scheduled run. Check the Worker logs and upstream availability if they do not diverge. Avoid a manual fetch loop.
4. Keep the bundled file recent across releases. The Worker cache updates the globe. The 18 December 2026 archive remains an explicitly dated edition until reviewed.
