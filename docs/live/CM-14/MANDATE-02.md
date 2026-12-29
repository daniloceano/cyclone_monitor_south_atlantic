# CM-14 — Mandate 02: site data and preview of wind, waves and sea temperature

**Status: ready, all start conditions met on 2026-12-29.** It needs two connections to Swell, which start only with Danilo's
authorisation in the message that hands this mandate over. Changed on 2026-12-29 for T6c (wind of the cyclones only at 10 m) and T6d (one window for satellite and ERA5).

For **Claude Code on Danilo's Mac**, with ssh to Swell. Preview of the CM-14
layers only. The CPS of the notable cases (CM-07) and the explosive cyclones (CM-08) are published before it, by
CM-07 (Danilo, 2026-12-24, [DECISIONS.md](../DECISIONS.md)); they appear here because they are part of the site. Nothing is published here.
Rules: `AGENTS.md`; its § 9 (access to Swell) prevails over every step here, and long work runs in `tmux`.

## Start conditions (check all; if one fails, say which in two lines and stop)

1. `docs/live/CM-14/RUN_01_REPORT.md` shows Part B done for the three stores, waves included.
2. The **data** of CM-10 and CM-11 (satellite values and ERA5 fields) are live on MASTER and Danilo has
   accepted that live site: `docs/live/CM-12/PUBLISH_MASTER.md` shows its mandate 01 as published (or the
   mandate of CM-10 that replaced it), and `docs/live/QUEUE.md` agrees. The file already exists for CM-12 alone,
   published on 2026-12-24: that is not enough.
3. Site PR #35 is merged on `main`, which includes `756f67d` (CM-10, time steps clickable again). The child conversation of CM-14 does it after condition 2, with #35
   brought up to date after #34 and #36; do not merge it yourself. The registry of sources keeps `cps_notable`,
   `explosive_deepening` and `era5_ocean`.
4. Site PR #43 (T6c) is merged on `main` (met: `3ab7d82`), and so is the one of T6d (one window for satellite and ERA5): `site/src/components/FieldsWindow.tsx` exists.

CM-06 (LEC) has priority on Swell: look at its rate before and after, and never stop or slow its jobs.
No CDS key and no download from outside is needed.

## Two connections to Swell, no third one

Danilo's MPAS project logs into Swell every 10 to 15 minutes. As in [CM-15's mandate 01](../CM-15/MANDATE-01.md), each
connection starts right after a watcher's query has ended, with no other session connected; never stop, change or read anything of MPAS.

- **Connection A, short:** read-only check (space, `tmux`, LEC rate), then one script, written and syntax-checked on the Mac before,
  starts in `tmux` and does alone everything of steps 1, 2, 8, 9 and 10 that is on Swell, stops at the first failure, and writes a state file,
  a log and its duration. It also prepares the list of files step 3 needs, with their size. Close at once.
- **Connection B, at least 30 minutes later** (when the script should have ended): state, log, results, `passage/wind025/` and `passage/waves/` of 1997 and 2019
  for step 5, and the files of step 3, in one transfer limited to 20 MB/s. If the script has not ended, bring the log only, stop and tell Danilo.
  A transfer that is cut follows § 9: wait 15 minutes, resume once, then stop.

Everything else is done on the Mac.

CM-15's copy (`tmux` session `cm15copy`) may be running: it only reads the current data and changes no path. Leave it, and leave its folder
`cm15_tmp/` and its temporary git worktree. Never have a connection open at the same time as one of CM-15.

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
   the report; `satellite`, `era5` and `counts` equal to the build `2026-12-23-cm11`,
   except the wind: `counts.with_wind10` must equal `counts.tracks` (every cyclone) and `with_wind100` no longer exists.
   There is no `wind/` folder in the new build. A warning "points without a 10 m wind" is not a failure: report its number. `sources.json` has
   `era5_ocean`, `explosive_deepening` and `cps_notable`. Write `$OUT/MANIFEST.sha256.txt` (all files), and
   list which files outside `wind025/`, `waves/` and `sst/` differ from `2026-12-23-cm11`.
3. **Mac copy without duplicating**, as in [CM-11's report](../CM-11/RUN_01_REPORT.md), step 4 of Part B: a new
   folder `~/cm14_site_data/<same name>/data/` made of hard links of `~/cm11_site_data/2026-12-23-cm11/data/`.
   Leave `wind/` out of the new tree (the old one keeps it).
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
   20190612 in Portuguese at its strongest time; wind `hours` in English; the map with `v=wind10` and no cyclone open (tracks coloured by the
   10 m wind); the panel of 20190612 with the chart "Vento mais forte em volta do ciclone" and the wind of the chosen time. Nowhere
   may "100 m" or values by quadrant appear, except in the history paragraph of the About page. No error in the console.
   Also one with satellite and the ERA5 Surface layer together, and one with the side menu hidden.
   The layers are chosen in the window "Satélite e ERA5": check there that the arrows change the satellite and the ERA5 times.
   Also: with a time chosen, a click on another time step of the track opens it, with no layer, with wind and with waves.
8. **Sizes for the publication:** files and bytes of `wind025/`, `waves/` and `sst/` in `$OUT/data`, and of
   everything that is new against `2026-12-23-cm11`. Do not connect to MASTER.
9. **For CM-08 (read only, light):** for the nine candidates in the table of finding F10 in
   [CM-08's tasks](../CM-08/TASKS.md), print from `catalogue_points.parquet` the position and the sea level
   pressure (column `mslp`) at the published start of the fall and 24 h later. The case of 2019-01-02 has no
   published hour: give every point of 2 and 3 January. If a cyclone has no point at one of those
   times, say so. Write the table in `docs/live/CM-08/CASES_CHECK.md` and draw no conclusion: CM-08 compares
   it with the papers. If a smoke check of the explosive cyclones fails in step 4, say so to CM-08 in
   the same file.

10. **The low wind points (read only, light; same connection as step 2).** Skip it if `docs/live/CM-14/LOW_WIND_POINTS.md` already exists. In `explosive_verify.csv` take every row with
   `wind10_minus_era5_6deg` below −0.05 (7 expected). For each, print from `catalogue_points.parquet` the hour of the row and
   the 3 hours before and after: `track_id`, `time`, `lat`, `lon`, `wind10`, `wind10_lon_source`, `wind10_lat_source`,
   `source_file`, `time_shifted` and `time_repaired`, and the difference of the row. Write it in `docs/live/CM-14/LOW_WIND_POINTS.md`
   with no conclusion: the child compares it with the public ERA5 in the cloud. Do not download ERA5 for this. If the site is ready first, this does not hold the preview.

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
