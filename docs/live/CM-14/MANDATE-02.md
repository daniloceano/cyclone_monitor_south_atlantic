# CM-14 — Mandate 02: site data and preview (CM-07, CM-08 and CM-14 together)

**Status: ready, waits for its start conditions.**

For **Claude Code on Danilo's Mac**, with ssh to Swell. One preview for three fronts: Cyclone Phase
Space of the notable cases (CM-07), explosive cyclones (CM-08) and wind, waves and sea temperature
(CM-14), so that Danilo looks once and there is one publication. Nothing is published here.
Rules: `AGENTS.md`.

## Start conditions (check all; if one fails, say which in two lines and stop)

1. `docs/live/CM-14/RUN_01_REPORT.md` shows Part B done for the three stores, waves included.
2. The **data** of CM-10 and CM-11 (satellite values and ERA5 fields) are live on MASTER and Danilo has
   accepted that live site: `docs/live/CM-12/PUBLISH_MASTER.md` shows its mandate 01 as published (or the
   mandate of CM-10 that replaced it), and `docs/live/QUEUE.md` agrees. The file already exists for CM-12 alone,
   published on 2026-12-24: that is not enough.
3. Site PRs #34, #36 and #35 are merged on `main` (the child conversation of CM-14 does it after
   condition 2; do not merge them yourself).

   For that merge: order #34, #36, #35. Keep the published class and the CPS class in separate columns, the
   notice that the class of one time is not the type of the cyclone, and the entries `cps_notable`,
   `explosive_deepening` and `era5_ocean` in the registry of sources. Tell CM-07 when #34 is in.

CM-06 (LEC) has priority on Swell: look at its rate before and after, and never stop or slow its jobs.
No CDS key and no download from outside is needed.

## Do

1. **Space on Swell:** `df -h` of the filesystem of `/home/danilocs/cyclone_monitor_site_data/`. The ocean
   stores (about 11 GB) are in another filesystem, `/p1-sto-swell`, so there they are **copied**, not
   hard linked. Needed: 30 GB free. If less, stop and report.
2. **Site data on Swell.** Site clone `/home/danilocs/cyclone_monitor_site_repo/`, `git pull` on `main`,
   env `sacat312`, in `tmux`, one process:

   ```bash
   CAT=/home/danilocs/south-atlantic-cyclone-catalogue/data/processed
   OUT=/home/danilocs/cyclone_monitor_site_data/<YYYY-MM-DD>-cm14
   python scripts/build_site_data_from_catalogue.py \
       --catalogue $CAT --satellite $CAT --era5 $CAT \
       --ocean /p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue/processed \
       --old-data site/public/data --out $OUT/data
   python scripts/compute_basin_intersections.py --data-dir $OUT/data
   ```

   Both must exit 0. In `build_log.json`: `problems` and `warnings` empty; `ocean.wind025.times` and
   `ocean.waves.times` 61,392 and `ocean.sst.times` 15,348, with the number of files that `check` gave in
   the report; `satellite`, `era5` and `counts` equal to the build `2026-12-23-cm11`. `sources.json` has
   `era5_ocean`, `explosive_deepening` and `cps_notable`. Write `$OUT/MANIFEST.sha256.txt` (all files), and
   list which files outside `wind025/`, `waves/` and `sst/` differ from `2026-12-23-cm11`.
3. **Mac copy without duplicating**, as in [CM-11's report](../CM-11/RUN_01_REPORT.md), step 4 of Part B: a new
   folder `~/cm14_site_data/<same name>/data/` made of hard links of `~/cm11_site_data/2026-12-23-cm11/data/`.
   If that folder is gone, stop and report. In the **new** tree only, unlink and replace the files that
   differ, and add from Swell, checked by sha256 against the manifest:
   - `wind025/`, `waves/` and `sst/`: `meta.json` and the whole `climatology/`;
   - every field of the three stores for **1996, 1997, 2018 and 2019** (the extra year before is
     for cyclones that start in January and for waves followed back up to 72 hours).

   Measure the size on Swell first: the Mac must keep **10 GB free** after the copy, `npm ci` and the
   build. If it would not, leave out 1996 and 1997, and say so.
4. **Preview:** temporary copy of `site/` at the commit of step 2, `npm ci`, `npm run lint`,
   `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`, `BASE_PATH=/monitor npm run test:smoke`
   (every check must pass). Serve it at `http://localhost:8767/monitor/`, on 127.0.0.1 only. Do not stop
   other preview servers.
5. **The passage in the browser against Swell.** With headless Chrome, open cyclone 20190612 and one of
   1997 with waves (`?c=20190612&sat=off&era=wind&em=hours`, then `em=max`, and the same with `era=waves`).
   At three places of each, away from the edges, compare the value under the cursor with
   `passage/{store}/{YYYY}.npz` at that grid point. They must be equal within the rounding shown on the
   screen. Report a table. If they differ, report it and do not try to fix it.
6. **Time to open** (same Chrome, local server): seconds from choosing the layer until the field is drawn, and
   MB fetched, for wind `value`, wind `hours`, waves `value` and waves `hours`, on a cyclone of
   ordinary length and on the longest one of 2019.
7. **Screenshots**, 1440×900, WebP under 500 kB, in `docs/live/CM-14/screens/`: wind `value`, `compared`, `limits`,
   `max` and `hours`; waves `value`, `limits` and `hours`; sea temperature `value` and `compared`, all of
   20190612 in Portuguese at its strongest time; wind `hours` in English; one explosive cyclone with its panel;
   the gallery with the CPS diagram of Catarina. No error in the console.
8. **Sizes for the publication:** files and bytes of `wind025/`, `waves/` and `sst/` in `$OUT/data`, and of
   everything that is new against `2026-12-23-cm11`. Do not connect to MASTER.
9. **For CM-08 (read only, light):** for the nine candidates in the table of finding F10 in
   [CM-08's tasks](../CM-08/TASKS.md), print from `catalogue_points.parquet` the position and the sea level
   pressure (column `mslp`) at the published start of the fall and 24 h later. The case of 2019-01-02 has no
   published hour: give every point of 2 and 3 January. If a cyclone has no point at one of those
   times, say so. Write the table in `docs/live/CM-08/CASES_CHECK.md` and draw no conclusion: CM-08 compares
   it with the papers. If a smoke check of the explosive cyclones fails in step 4, say so to CM-08 in
   the same file.

## Do not

- Publish, or touch MASTER, the web machine or the entry point.
- Change, move or delete anything that already exists in `/p1-sto-swell/danilocs`, in the catalogue, in the
  earlier site builds or in the earlier Mac folders.
- Make `explosive.json` again: it comes with the code, from `docs/live/CM-08/explosive_final.csv.gz`.
- Write into `site/public/data` of Danilo's usual clone, or commit data.
- Delete anything except temporary files you created yourself.

## Report

`docs/live/CM-14/RUN_02_REPORT.md` on `main`: conditions, space, build counts, Mac copy, checks, the
tables of steps 5 and 6, links to the screenshots, sizes, what failed. A line in [TASKS.md](TASKS.md). Then tell
Danilo in Portuguese, in two or three lines, that the preview is ready at the local address, or what
stopped it.
