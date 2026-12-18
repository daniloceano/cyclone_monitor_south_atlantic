# CM-05 — Mandate 03: site data with phases and satellite, preview on the Mac

For **Claude Code on Danilo's Mac** (Swell through ssh with key, as in CM-04 and runs
01–02). Scope is only what is written here. Rules: this repository's `AGENTS.md` and the
catalogue's `AGENTS.md`. Background: [RUN_02_REPORT.md](RUN_02_REPORT.md). Nothing is
published on MASTER in this mandate; the download machine and the MASTER entry-point menu
are not used.

## Before anything

On Swell, check the satellite run (`tmux` session `cm05sat`,
`python scripts/satellite/make_satellite_images.py progress`). **If it has not finished,
stop here** and report its progress and the projected end in two lines (no report file
needed). If it finished, record in the report: images per source × product × status,
total GB, failures and their causes, run time.

## Do

1. **Catalogue clone on Swell:** `git pull` on `main` (PRs #5–#7 merged). Do not rebuild
   or change anything in `data/processed/`. Write `MANIFEST.sha256.txt` of
   `data/processed/satellite_index.parquet`, `satellite_legend.json`,
   `catalogue_phases.parquet` and `phases_log.json` (the images are covered by the site
   output manifest below).
2. **Site data on Swell.** Site clone `/home/danilocs/cyclone_monitor_site_repo/` on
   `main` (`git pull`; PRs #17–#19 merged). With a Python env that has pandas (<3), pyarrow
   and shapely:
   ```bash
   OUT=/home/danilocs/cyclone_monitor_site_data/2026-12-<DD>-cm05
   python scripts/build_site_data_from_catalogue.py \
       --catalogue <catalogue clone>/data/processed \
       --satellite <catalogue clone>/data/processed \
       --old-data site/public/data --out $OUT/data
   python scripts/compute_basin_intersections.py --data-dir $OUT/data
   ```
   Must exit 0. Check in `build_log.json` / `catalogue_stats.json`: `with_phases` equals the
   number of cyclones; `satellite.images` equals the `ok` rows of the index; no warning
   about phases. Write `$OUT/MANIFEST.sha256.txt` (all files) and keep `run.log`.
3. **Copy to the Mac, in two steps** (Swell → Mac is ~30 kB/s per connection; the entry
   point refuses bursts of connections, so **at most 8 parallel connections**, retried
   with a pause, never more):
   - **3a (fast, for a first look):** everything except `satellite/` **plus** the images of
     2018–2020 (GOES era) and of one GridSat year (1997). Tarball in parts, parallel,
     sha256 per part and per file, as in CM-04 mandate 03.
   - **3b (the rest, detached, may run overnight):** the remaining images by year, each
     year one tarball in parts, resumable (skip years already verified), log with
     progress. Report the measured throughput and the projected end.
   Destination: a folder outside Danilo's usual clone, e.g.
   `~/cm05_site_data/<same name as $OUT>/`.
4. **Preview** as in CM-04 (temporary copy of `site/`, data from 3a in `public/data`, `npm
   ci`, lint, `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`,
   `BASE_PATH=/monitor npm run test:smoke` 5/5), served at http://localhost:8765/monitor/
   (stop only a preview server you started yourself). When 3b ends, put the full data in
   and rebuild the preview the same way.
5. **Screenshots** (headless Chrome 1440×900, < 500 kB each) into
   `docs/live/CM-05/screens/`: `01_phases.png` (a cyclone of the 1990s selected: timeline
   coloured by phase, phase legend), `02_sat_ir_goes.png` (a 2019 cyclone, Infrared, one
   timestep selected), `03_sat_tc_goes.png` (same cyclone, True colour at 12 UTC),
   `04_sat_wv_gridsat.png` (a 1997 cyclone, Water vapour), `05_about_coverage.png` (About,
   "Catalogue and Coverage" table and the data sources with GOES-16 and GridSat-B1).
6. **Sizes for publishing:** total size of the site data (JSON and images separately) and
   file count, for the MASTER space check in the next mandate. Do not connect to MASTER.

## Do not

- Publish on MASTER, touch the web machine, the download machine or the entry-point menu.
- Write to Danilo's usual clone's `site/public/data`.
- Change catalogue data, phases, images or any value.
- Delete anything except transfer parts you created yourself after their content is
  verified on the Mac.

## Report

`docs/live/CM-05/BUILD_03_REPORT.md` on `main` here: satellite run summary, Swell paths,
build counts, transfer (3a done, 3b progress or done, throughput), preview address,
screenshot links, sizes for publishing, what failed. A line under "Done" in
`docs/live/CM-05/TASKS.md`. Then tell Danilo, in Portuguese and in two or three lines,
that the preview is ready at the local address.

## Acceptance criteria

- [ ] Satellite run finished and summarised.
- [ ] Site data built on Swell (exit 0, phases for every cyclone, satellite index matches), manifest written.
- [ ] 3a on the Mac and verified; 3b running detached (or done) with throughput reported.
- [ ] Preview served with lint, build and smoke 5/5; screenshots committed.
- [ ] `BUILD_03_REPORT.md` and the TASKS line on `main`.
