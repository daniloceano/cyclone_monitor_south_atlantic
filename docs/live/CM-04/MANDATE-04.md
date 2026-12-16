# CM-04 — Mandate 04: refresh the Mac preview with the antimeridian fix

For **Claude Code on Danilo's Mac**. Small mandate: no new data, no Swell processing.
Rules: this repository's `AGENTS.md`. Nothing is published; nothing is written to MASTER,
to Danilo's usual clone or to `site/public/data` of any clone.

## Context

- Mandate 03 ([BUILD_03_REPORT.md](BUILD_03_REPORT.md)) left a local preview at
  http://localhost:8765/monitor/ built from site `main` at `69ef1c0` with the data of
  `/home/danilocs/cyclone_monitor_site_data/2026-12-16-b/` (92 files, manifest
  `MANIFEST.sha256.txt`, sha256 `d45aca13…12d3b5`).
- 438 tracks that cross the ±180° meridian were drawn as horizontal lines across the
  map. Fixed on `main` (site PR #15): longitudes are unwrapped for drawing only.
- Catalogue PR #2 is merged into the catalogue `main` (content identical to branch
  `cm04/updated-database` at `1ad4156`, plus removal of three `.DS_Store` files). The
  catalogue data do not change.

## Do

1. Take site `main` (at or after `11a6622`) in a temporary copy outside Danilo's usual
   clone, as in mandate 03. Reuse the data already copied to the Mac in mandate 03 if
   they are still there and match the manifest (check sha256 of all 92 files); copy
   them again from Swell only if not (same tarball method, sha256 checked).
2. `npm ci`, `npm run lint`, `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`,
   `BASE_PATH=/monitor npm run test:smoke`.
3. Stop the old preview server you started in mandate 03 (only that one) and serve the
   new `out/` at the same address, http://localhost:8765/monitor/, left running.
4. Screenshots (headless Chrome 1440×900, < 500 kB each) into
   `docs/live/CM-04/screens/`, replacing `01_map.png` and
   `02_region_south_america_continent.png`, plus `06_antimeridian_20190361.png`: cyclone
   20190361 selected, whole track visible, one timestep selected.
5. Optional, only if quick: on Swell, switch the catalogue clone to `main` and
   `git pull` (no rebuild needed).

## Acceptance

- Build exit 0, lint clean, smoke 5/5.
- No horizontal line across the map in `01_map.png`; 20190361 drawn as one continuous
  track with its markers on the line.
- Report in `docs/live/CM-04/BUILD_04_REPORT.md` (short), committed to `main` with the
  screenshots.
