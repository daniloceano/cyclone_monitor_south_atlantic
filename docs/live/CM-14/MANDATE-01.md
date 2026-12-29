# CM-14 — Mandate 01: wind, wave and sea temperature stores on Swell

For **Claude Code on Danilo's Mac** (Swell through ssh with key, as in CM-11). Scope is only
what is written here. Rules: this repository's `AGENTS.md` and the catalogue's. Background:
[TASKS.md](TASKS.md) and the catalogue's `docs/ocean-fields.md`. No CDS key. Nothing is
published on MASTER and no site data are built.

**State 2026-12-23:** the condition below is met: the CM-11 run ended and steps 1 and 2 of its
Part B passed ([report](../CM-11/RUN_01_REPORT.md)). Part A can start.

**When.** Part A, from step 1, only after the CM-11 run (`tmux` session `cm11era5`) has ended and its
Part B checks (steps 1 and 2 of its mandate) have passed. If it is still running, say so in
two lines and stop. CM-06 (LEC) has priority: never stop or slow its jobs.

**Cost.** About 360 GB read and 11 GB kept: 12 to 13 h at the 8 MB/s limit below, which is
about what CM-11 has been using next to the LEC.

**Where.** Products go to the storage area, not to the clone (decision of 2026-12-22):
`OUT=/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue/processed`. Every command below
takes `--processed $OUT --start 1979-01-01 --end 2021-01-07`; the dates are given because
`catalogue_points.parquet` is not in that folder. **Do not move, change or delete anything
that already exists in `/p1-sto-swell/danilocs`.**

Code: catalogue `main` with PR #16 (`scripts/era5/make_ocean_fields.py`), env `sacat312`.

## Part A — sample, then the run

0. **ERA5 already there (read only; can be done before CM-11 ends).** Inventory of
   `ERA5_surface_data_South_America`, `ERA5_surface_wind_data_Brazil` and
   `ERA5_data_POM_init` in `/p1-sto-swell/danilocs`: size, number of files, variables,
   period, time step, grid, domain (from the headers of a few files spread over the period)
   and origin (README, scripts, file attributes). A dataset can replace a download only if it
   has the variable at 0.25° (waves 0.5°), every 6 h or finer, over 20° N – 75° S,
   100° W – 40° E, for all of 1979–2020, with known origin. If one does, stop and report
   before downloading that store. If none does, write why in the report and go on.
1. **Storage:** `df -h` of `/p1-sto-swell`; at least 40 GB free, or stop. The stores are
   about 260,000 small files, so also time, in a new folder under `$OUT` that you then
   remove, writing and reading back 2,000 files of 60 kB. Below 20 files per second either
   way, stop and report. The range check: `python scripts/era5/make_ocean_fields.py plan`
   without `--processed`, on the clone, must give 1979-01-01 to 2021-01-07.
2. **Clone** `/home/danilocs/south-atlantic-cyclone-catalogue/`: `git pull` on `main`. If a
   job is reading code from this clone, look at what the pull changes first; do not pull if
   it touches that job's files. `pytest -q tests/test_ocean_fields.py` must pass.
3. **Rate before:** LEC times per minute over the last hour, from
   `/p1-swell/danilocs/lec_catalogue_v1/arco/progress.json` or its log.
4. `python scripts/era5/make_ocean_fields.py plan`, then for each store
   (`wind025`, `waves`, `sst`):
   `python scripts/era5/make_ocean_fields.py sample --store <store> --n-times 24 --conns 1 --max-mb-s 8`.
   **Gate:** `verify.pass` true, `clipped` 0, projected total ≤ 20 GB kept and ≤ 72 h
   (raised from 48 h on 2026-12-23: Swell was loaded and the CM-11 checks read at 2 MB/s). If
   not, stop and report.
5. **Run**, detached in `tmux` session `cm14ocean`:
   `python scripts/era5/make_ocean_fields.py run --conns 2 --max-mb-s 8 2>&1 | tee -a /home/danilocs/cm14_tmp/ocean_run.log`
   (create the folder first). It does the three stores in turn and resumes if restarted.
6. **Rate after:** 30 minutes later, LEC times per minute again. If it fell by more than
   15 %, stop this run (only this one) and start it again with `--max-mb-s 4`; measure once
   more. If it is still down by more than 15 %, stop it and report.
7. Report Part A with the projected end. Stop.

## Part A2 — waves and sea temperature (added 2026-12-23, after [report 01](RUN_01_REPORT.md))

The report's two questions are settled: the **wind comes from the files already on Swell**
(Part A3, below, only when it is written here), and the **61 to 70 h measured with 2 connections
are accepted** for the rest. This replaces step 5 of Part A; do not repeat steps 0 to 4.

1. `git pull` of this repository; `tmux ls`: no `cm14ocean` session may exist. Do not pull the
   catalogue clone for this part (its code is already the right one).
2. In `tmux` session `cm14ocean`, with `OUT` and the options of "Where" above:
   ```bash
   for s in sst waves; do
     python scripts/era5/make_ocean_fields.py run --store $s --processed $OUT \
         --start 1979-01-01 --end 2021-01-07 --conns 2 --max-mb-s 8
   done 2>&1 | tee -a /home/danilocs/cm14_tmp/ocean_run.log
   ```
   Never run it without `--store`: that would also download the wind. If it stops, the same
   command goes on from where it was.
3. After 30 minutes, the LEC rate as in step 3 of Part A. More than 15 % below the 16 times per
   minute of the report: stop this run (only this one), start it with `--conns 1`, measure
   again; if it is still that low, stop it and report.
4. Add to the report: start, first `progress` lines, LEC rate, projected end. Stop.

## Part A3 — wind from the files already on Swell (added 2026-12-23)

Needs catalogue PR #22 on `main`. It can run beside Part A2 and downloads only the few times
used for the comparison. The files in `/p1-sto-swell/danilocs/ERA5_data_POM_init/` are **read
only**.

1. `git pull` of this repository and of the catalogue clone (look at what changes first, as in step 2 of
   Part A; the sea temperature or wave run already going keeps the code it has loaded, and the
   new code is compatible with it). `python -c "import h5py"` must work in `sacat312`;
   `pytest -q tests/test_local_wind.py` must pass.
2. Write the path of the monthly files as a template with `{var}` (`u10`, `v10`), `{year}` and
   `{month:02d}`, in single quotes, and check it against the names in
   `era5_hourly_data_historical/`. If the names cannot be written this way, stop and report them.
3. **Compare with the public copy:**
   `python scripts/era5/make_ocean_fields.py wind-local --wind-files '<template>' --compare 24 --processed $OUT --start 1979-01-01 --end 2021-01-07`.
   **Gate:** `"pass": true` (largest difference ≤ 0.01 m/s, same points without data). If not,
   stop and report the table; do not change the tolerance.
4. **Run**, in `tmux` session `cm14wind`: the same command without `--compare 24`, with
   `2>&1 | tee -a /home/danilocs/cm14_tmp/wind_run.log`. One process. After five months, use the
   `eta_hours` of `progress`: more than 24 h, stop and report. It skips the times already done if
   started again.
5. LEC rate 30 minutes later, as in Part A2; if it fell by more than 15 %, stop `cm14wind` and
   start it again when Part A2 has ended.
6. Report: template, comparison table, first `progress` lines, projected end, LEC rate. Stop.

## Part A4 — finish the waves without staying connected (2026-12-28)

**Only when the mother conversation says that it is this front's turn.** [AGENTS.md § 9](../../../AGENTS.md#9-access-to-swell)
prevails over everything here. The [check of 2026-12-28](../SWELL_CHECK_2026-12-28.md) found the run `cm14ocean` alive, so **it is not
started again, stopped or touched**. 5,228 times failed during the outage; they have no file, or not all three, and the
same command makes them again.

[`finish_waves.sh`](finish_waves.sh) does the rest by itself on Swell: it waits for the run to end, repeats the failed times (up to
three attempts), tests that every file of the three stores is whole, and does steps 1 to 5 and 7 of Part B for the waves.
It stops at the first problem and changes nothing after it. Tested in the cloud on the year 2009, with missing times and with a
damaged file.

**First connection (one ssh call; the run may still be going):**

1. `pgrep -af make_ocean_fields`, `tmux ls`, `progress --store waves --processed $OUT`. No `cm14finish` session may exist.
   If `cm14ocean` has disappeared before the end of the run, start the script all the same: it goes on from
   the files that exist.
2. Copy `finish_waves.sh` to `/home/danilocs/cm14_tmp/` through the same call and start it in `tmux` session `cm14finish`, from the
   catalogue clone (no `git pull` there), in `sacat312`:
   ```bash
   OUT=/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue/processed LOG=/home/danilocs/cm14_tmp \
       bash /home/danilocs/cm14_tmp/finish_waves.sh 2>&1 | tee -a /home/danilocs/cm14_tmp/finish_waves.log
   ```
3. See that `finish_waves.state` says that it is waiting or working.
4. In the same call, read only: the **speed now**, from the `progress` lines of `ocean_run.log` (each has `done` and `at`): times done
   per hour in the last hour, and the end it gives for what is left plus the failed times; and the errors of
   `$OUT/ocean_work/waves/failed.jsonl`: how many of each kind (first 80 characters of `error`), first and last `at`.
5. **Close the connection**, the shared one too (`ssh -O exit <alias>`), and see that no ssh to Swell is left on the Mac.
   Write the result in `RUN_01_REPORT.md` on `main` (without addresses), tell Danilo in three lines and stop.

**2026-12-29: to be made by CM-15, in the second connection of [its mandate 01](../CM-15/MANDATE-01.md), if Danilo approves it. No other CM-14 connection is planned for this.**

**Second connection, when the mother says so (one ssh call):** read `finish_waves.state`. If its last line is not `DONE`, bring the
state, the last 40 lines of the log and stop. If it is `DONE`, bring the log and `waves/climatology/` (step 6 of Part B),
and write the report of Part B for the waves. Close the connection in the same way.

## Part B — after the run

**By store (2026-12-23):** a store that has ended can be done while the others still run: for
it, all the steps below (step 4 only for wind and waves), one command at a time. The manifest is
updated each time. Report it and leave the rest for the next execution. Never run `check` or
`climatology` on a store that is still being filled.

1. `progress`; if `failed` is not 0 in any store, `run --store <store>` once more (`wind025`:
   `wind-local` again, never `run`). If times are still
   missing after that, report them and stop.
2. For each store: `check --store <store>` and `verify --store <store> --n-times 30 --max-mb-s 8`
   (for `wind025` add `--tolerance 0.01`).
   All must say `"pass": true`.
3. `climatology --store wind025` and `climatology --store waves` (percentiles for the whole
   year and each month) and `climatology --store sst` (daily mean 1991–2020). One at a time;
   a few GB of memory each. The SST reference was decided by Danilo
   on 2026-12-22.
4. **Passage of each cyclone** (needs catalogue PR #21 on `main`; the points come from the
   clone, read only): `passage --store wind025 --points data/processed/catalogue_points.parquet`,
   then the same with `--store waves`. Without `--start` and `--end`. No download; in the cloud
   2009 took half a minute per store. Report the printed lines: cyclones, those without any place,
   and `times_missing` (expected only for times after the end of the stores, 2021-01-07 18 UTC).
5. `$OUT/MANIFEST_ocean.sha256.txt` with the sha256 of `ocean_checks.json` and of
   the `meta.json` files of the three stores, their climatologies and `passage/`.
6. **Return the climatologies' small part** for the cloud conversation: copy
   `wind025/climatology/` and `waves/climatology/` (about 78 files, a few MB) into
   `docs/live/CM-14/climatology/` only if the total is ≤ 15 MB; otherwise only the `_00`
   (whole year) files.
7. `du -sh` and number of files of each store, for the publication.

## Do not

Use a CDS key; run more than one download process; touch CM-06, CM-07, CM-10 or CM-11
outputs; publish; delete anything except `ocean_sample/`, which this mandate creates.

## Report

`docs/live/CM-14/RUN_01_REPORT.md` on `main` (Part A, then Part B): inventory, space and
speed of the storage area, sample table, LEC
rate before and after, gate, run summary, checks, paths, sizes, what failed. Update the
`wind_025`, `waves` and `sst` items of `docs/live/data_status.json` and a line in
[TASKS.md](TASKS.md). Then tell Danilo in Portuguese, in two or three lines, what is ready.
