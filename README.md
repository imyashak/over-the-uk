# Over the UK

How many satellites are in the sky over your UK city right now?

**Live app:** https://over-the-uk.vercel.app

A live globe of every active satellite (about 16,000), centred on the UK. Pick a city to see:

- how many satellites are at least 10° above your horizon right now
- which of them are UK-registered (OneWeb and others)
- which satellites are directly over UK soil at this moment
- when the ISS, or any satellite you tap, next passes over

Speed up time (60× or 600×) to watch the orbits move.

## How it works

- **Orbit data:** CelesTrak's GP element sets for all active satellites, fetched fresh on every page load from a public GitHub mirror ([2048lr/celestrak-mirror](https://github.com/2048lr/celestrak-mirror), refreshed every 30 minutes). Falls back to CelesTrak directly.
- **Ownership:** the OWNER field in CelesTrak's satellite catalogue (SATCAT).
- **Positions:** propagated in your browser every second with the SGP4 model via [satellite.js](https://github.com/shashwatak/satellite-js).
- **Map:** [d3-geo](https://d3js.org) orthographic projection, coastlines from [Natural Earth](https://www.naturalearthdata.com) via world-atlas.

It's one static `index.html` with no build step. Vercel deploys it automatically when `main` changes.

## Credits

Data from [CelesTrak](https://celestrak.org) (Dr T.S. Kelso). Found via the [awesome-space](https://github.com/orbitalindex/awesome-space) list.

Built by Yash Kumar with Claude, as a vibe-coding learning project.
