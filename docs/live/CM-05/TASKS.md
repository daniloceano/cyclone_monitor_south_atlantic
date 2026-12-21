# CM-05 — Life cycle (CycloPhaser) and satellite imagery

Opened 2026-12-17 with Danilo's authorisation (see [DECISIONS.md](../DECISIONS.md)).
Scope: [QUEUE.md](../QUEUE.md) § "CM-05 — proposed scope". Rules: [AGENTS.md](../../../AGENTS.md)
(autonomy rule of 2026-12-15).

Out of scope: LEC (CM-06), CPS (CM-07), explosive cyclones (CM-08), recomputing wind,
deleting old data or the Swell safety copy, moving the site to GitLab (IDEAS I-17).
Anything new goes to [IDEAS.md](../IDEAS.md).

## Decisions already taken (not reopened)

- CycloPhaser with the existing configuration for TRACK, calibrated for the Gramcianinov database.
- Satellite products: true colour, enhanced infrared, water vapour, at 6-hour steps.
  Candidate code: [`Victorrani/sat_goes`](https://github.com/Victorrani/sat_goes) (MIT; credit due).
- Processing lives in the catalogue repository; the site reads the catalogue build
  (route Swell → Mac → MASTER).

## Interview (one question at a time; scientific or product questions only)

| # | Question | Answer |
|---|---|---|
| 1 | Satellite period: GOES-16 era only (2018–2020 in this catalogue) or also 1980–2017 with GridSat-B1 (IR + water vapour, no true colour)? | **Decided by Danilo (decision card, 2026-12-17): GOES + GridSat.** GOES-16 ABI (true colour, enhanced IR, water vapour) for 2018–2020; GridSat-B1 IR + water vapour for 1980–2017 (no true colour before 2018). |
| 2 | Satellite quantity: every 6-hour step or key life-cycle moments only; true colour only at 12 and 18 UTC? | **Decided by Danilo (thread, 2026-12-17): one time every 12 h, at 00 and 12 UTC**, for every cyclone (GOES and GridSat). IR and water vapour at both times; true colour only at 12 UTC (00 UTC is night). Estimate ~22 GB of web images (~2 GB GOES 2018–2020, ~20 GB GridSat 1980–2017), to be measured. Extra image at the intensity peak: offered, not chosen; not done (can be added later). |
| 3 | Life cycle where the new CycloPhaser run differs from the old phases of the 6,059 linked cyclones | **Decided by Danilo (thread, 2026-12-17): show only the new phases and set the old ones aside.** No comparison is made (this replaces the comparison foreseen in the opening prompt). |

## Findings

### F1 — The CycloPhaser TRACK configuration (2026-12-17)

Found by reading the published package, not yet the file itself. CycloPhaser **2.1.3**
(latest on PyPI, checked 2026-12-17; Python ≥ 3.12) documents in
`cyclophaser/determine_periods.py` that its defaults are the calibration preset
**`params-track`**, stored in the CycloPhaser repository at
`research/labels/configs/cyclophaser_params-track.yaml`, with one exception: the package
default `boundary_padding="reflect"`, while `params-track` sets `"edge"`. Only
`params-track` has measured scores, calibrated on **hourly 850 hPa relative vorticity
along South Atlantic TRACK (Gramcianinov) tracks** (51-track calibration set). The
catalogue's `vor42` is hourly T42 850 hPa vorticity from the same tracking, so it matches
the calibration input. The mandate must load that YAML verbatim (not re-type it), record
its sha256 and the package version, and pass it explicitly.

### F2 — Satellite: coverage and size estimate for the 25,508-cyclone catalogue (2026-12-17)

Facts checked:
- The catalogue covers genesis years **1979–2020** (last point 2021-01-07), so the
  GOES-16 ABI era (operational from late 2017) covers only **2018–2020: 1,852 cyclones
  (7 % of the catalogue)**.
- **GridSat-B1** (NOAA CDR, v02r01): January 1980 to present, 0.07° grid, IR window
  (CDR quality), water vapour (usable, with gaps and calibration issues), visible (low
  quality). No true colour. About 3 TB for the whole record; THREDDS allows subsetting by
  time and area. Use governed by the NOAA CDR use agreement; cite Knapp et al. (2011).
  Source: [NCEI product page](https://www.ncei.noaa.gov/products/gridded-geostationary-brightness-temperature).
  1979 cyclones (575) would have no images either way.

Estimate (from the build report: 2,468,485 hourly points for 25,508 tracks ≈ 97 h per
cyclone ≈ 17 six-hourly steps; image size **assumed** ~50–60 kB for a ~30°×30° WebP crop,
to be measured on Swell):

| Option | Six-hourly steps | Images | Web images | Raw to download and discard |
|---|---|---|---|---|
| A. GOES only, 2018–2020, 3 products | ~31,000 | ~93,000 (~78,000 useful: true colour is night at 00/06 UTC) | ~5 GB | ~4,400 times × channels; hundreds of GB unless subset |
| B. A + GridSat IR + WV for 1980–2017 | + ~395,000 | + ~790,000 | + ~40 GB (total ~45 GB) | GridSat subset per time; ~57,000 times |
| C. Key moments only (e.g. one per phase, ~4–5 per cyclone), A + B | ~115,000 | ~230,000 | ~12 GB | same downloads as A + B for those times |

**Download route (Danilo, 2026-12-17):** raw satellite data are downloaded on a
download machine on the Swell network (faster than through the Mac) and passed to Swell
there. Access needs the authenticator (two-factor), as for the MASTER web machine, so the
mandate starts after Danilo opens the session. Host details stay out of this public
repository. Still open: the copy of the finished web images from Swell to MASTER
(today through the Mac, ~30 kB/s per connection); the mandate checks, by inspection only,
whether that machine is a faster way out.

Transfer: Swell → Mac measured at ~30 kB/s per connection (CM-04): 5 GB ≈ 2 days on one
connection; 45 GB ≈ 17 days (fewer with parallel connections, to be measured). MASTER
free space not yet verified.

## Coordination

- **CM-09 (visual adjustments) opened in parallel (2026-12-18).** The MASTER publication of CM-05 includes CM-09's site changes: **one publication only**. Mandate 03's preview and the publishing mandate take site `main` at that time; check with CM-09 that its PRs are merged (or explicitly left out) before publishing. **Update 2026-12-18:** CM-09 closed (Danilo accepted its preview); its changes are on `main` (PR #20). After publishing, also check the map legend above the attribution, the wind legend in the quadrants and the About source menus ([CM-09 handoff](../CM-09/HANDOFF.md)).

## In progress

| Task | Since | Notes |
|---|---|---|
| — | | Nothing in progress (T10 done: republished; Danilo checks Clear and ‹ / › on MASTER → front closes). |

## Done

| Task | Date | Result |
|---|---|---|
| T10 — Clear bug fix + Mandate 05 (code-only republish, Mac clean-up) | 2026-12-21 | Danilo accepted the site on MASTER and reported the old bug: after **Clear** the map stops taking clicks. Cause: with Leaflet's canvas renderer the empty timestep-marker canvas (z 650) stays over the map. Fixed in [PR #23](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/23) (merged, CI green; checked in headless Chromium). Danilo also asked that ‹ / › re-centre the map on each satellite image: [PR #24](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/24) (checked in headless Chromium, zoom kept). [MANDATE-05.md](MANDATE-05.md): republish code only (data unchanged) and delete the Mac copies (Danilo agreed). **Done (Claude Code, 2026-12-21):** commit `21eaf2d` built on the web machine (lint, build, smoke 5/5), `.prev` = accepted CM-05 site as hard links, published; out vs live identical (372,453 files; sha256 of all 185 non-image files); URLs 200; on the live site ‹ / › re-centre and a map click selects a cyclone after Clear (headless Chrome). Mac: preview and `2026-12-20-cm05` deleted, 8.8 GiB freed (24.7 → 33.5 GiB). [PUBLISH_MASTER.md](PUBLISH_MASTER.md) § Republish. Next: Danilo's check → front closes. |
| T9 — Mandate 04, publication on MASTER (with CM-09) | 2026-12-21 | [PUBLISH_MASTER.md](PUBLISH_MASTER.md). Commit `8d7d542`; data `2026-12-20-cm05` copied over Danilo's single shared session (9 tar pieces, 7.86 GB, ≈ 6.4 MB/s, sha256 9/9), all 372,403 files checked against the manifest on the web machine; lint, build, smoke 5/5; `.prev` = CM-04 publication; published with hard links (used space fell 0.55 GB); out vs live identical (372,453 files; sha256 of 185 non-image files + 2,000 images); URLs 200; live `total_tracks` 25,508. WebP served without Content-Type (works in Chrome; Apache not changed). Mac clean-up listed, not done. Next: Danilo's visual check on https://master.iag.usp.br/monitor/. |
| T8 — Satellite image on the map (Danilo's request to Claude Code, 2026-12-20) | 2026-12-20 | [PR #21](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/21), merged by the child after review (CI green, coastlines checked on screens 06–07). Stars mark times with an image; the image is re-projected to Mercator and laid on the map; control top right (product, ‹ ›, opacity, hide, zoom). Lint, build, smoke 5/5; local preview at http://localhost:8765/monitor/ already shows it. Screens 06–08. Registry text fixed in PR #22 (merged). Next: Danilo's visual acceptance, then [MANDATE-04.md](MANDATE-04.md) (publication, with CM-09). |
| T7 — Mandate 03, build 03 | 2026-12-20 | [BUILD_03_REPORT.md](BUILD_03_REPORT.md). Satellite run done (29,974 times, 0 failures, 372,268 images, 6.9 GB, 22.9 h). Site data on Swell `2026-12-20-cm05` (exit 0; phases 25,508/25,508; satellite 372,268 = index `ok`; no warnings). 3a + 3b on the Mac, verified against the manifest (372,403 files; 4.7–7.6 MB/s with 8 connections). Preview (full data) at http://localhost:8765/monitor/: lint, build, smoke 5/5; screenshots in `screens/`. To publish: 7.53 GB in 372,403 files. |
| T1 — Opening | 2026-12-17 | Atlas `active` (checked with the Atlas Vivo reader: valid, no warnings), front folder, queue line. |
| T2 — Interview | 2026-12-17 | Three answers above. |
| T5 — Site: new phases for every cyclone; satellite viewer | 2026-12-17 | Site PR #17 merged. Build script reads `catalogue_phases.parquet` (old phases dropped) and `--satellite`; `SatelliteViewer` (IR / WV / true colour, synced with the timeline). Checked on a synthetic catalogue (headless Chromium). Child's small decision: water vapour = GOES ch09 (6.9 µm), closest to GridSat's 6.7 µm, so both eras read alike. |
| T4 — Mandate 01 | 2026-12-18 | Stopped at its own conditions ([RUN_01_REPORT.md](RUN_01_REPORT.md)): loader refused the preset's layout; the download machine needs a new login. B1 (satellite provenance) done in catalogue PR #5 (draft). Child's decisions: loader fixed (catalogue PR #4 merged, `4056021`; also `--use-filter preset|false`); **satellite downloads move to Swell** (measured 1.6–1.7 MB/s per connection, no login needed), download machine not used. `use_filter`: answered (see T6). |
| T6 — Mandate 02 reviewed | 2026-12-18 | Phases for all 25,508 tracks (0 failures); satellite code, sample (584 images, 12–25 kB) and full run started on Swell (`tmux cm05sat`). Child checked the 6 sample images (good), fixed the catalogue CI (satellite extra not installed), merged catalogue PRs #5, #7 and site PR #18; site PR #19 (colour bar by value) merged. |
| T3 — CycloPhaser code in the catalogue | 2026-12-17 | Catalogue PR #3 merged (`ec29510`): `phases.py`, `run_cyclophaser.py`, tests, `docs/phases.md`, sources entry. Sign: `-vor42` with `hemisphere="southern"` (checked). |
| T4a — Mandate 01, run 01 | 2026-12-18 | [RUN_01_REPORT.md](RUN_01_REPORT.md). Part A stopped at A1: `load_params` refuses the verbatim `params-track` layout (`metadata`/`filter_params`/`phase_params`); loader fix proposed. Part B stopped after B1 (provenance done): the download machine needs a new login; Swell can download directly (~1.6–1.7 MB/s). Draft catalogue PRs #4, #5. |
| T4b — Mandate 02, run 02 | 2026-12-18 | [RUN_02_REPORT.md](RUN_02_REPORT.md). Part A: phases for all 25,508 tracks (preset as 2.1.3 reads it), 0 failures, 5-track check ok; catalogue PR #7. Part B: satellite code, tests, legend, sample of 40 cyclones (584 images); projection 388,304 images, 6.8 GB, ≈ 1 day → full run started on Swell (tmux `cm05sat`); catalogue PR #5, monitor PR #18. |
