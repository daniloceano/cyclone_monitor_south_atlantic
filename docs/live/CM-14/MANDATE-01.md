# CM-14 — Mandate 01: wind, wave and sea temperature stores on Swell

For **Claude Code on Danilo's Mac** (Swell through ssh with key, as in CM-11). Scope is only
what is written here. Rules: this repository's `AGENTS.md` and the catalogue's. Background:
[TASKS.md](TASKS.md) and the catalogue's `docs/ocean-fields.md`. No CDS key. Nothing is
published on MASTER and no site data are built.

**When.** Part A only after the CM-11 run (`tmux` session `cm11era5`) has ended and its
Part B checks (steps 1 and 2 of its mandate) have passed. If it is still running, say so in
two lines and stop. CM-06 (LEC) has priority: never stop or slow its jobs.

**Cost.** About 360 GB read and 11 GB kept: 12 to 13 h at the 8 MB/s limit below, which is
about what CM-11 has been using next to the LEC.

Code: catalogue `main` with PR #16 (`scripts/era5/make_ocean_fields.py`), env `sacat312`.

## Part A — sample, then the run

1. **Space:** `df -h` of the filesystem of the catalogue clone's `data/processed/`; at least
   40 GB free, or stop.
2. **Clone** `/home/danilocs/south-atlantic-cyclone-catalogue/`: `git pull` on `main`. If a
   job is reading code from this clone, look at what the pull changes first; do not pull if
   it touches that job's files. `pytest -q tests/test_ocean_fields.py` must pass.
3. **Rate before:** LEC times per minute over the last hour, from
   `/p1-swell/danilocs/lec_catalogue_v1/arco/progress.json` or its log.
4. `python scripts/era5/make_ocean_fields.py plan`, then for each store
   (`wind025`, `waves`, `sst`):
   `python scripts/era5/make_ocean_fields.py sample --store <store> --n-times 24 --conns 1 --max-mb-s 8`.
   **Gate:** `verify.pass` true, `clipped` 0, projected total ≤ 20 GB kept and ≤ 48 h. If
   not, stop and report.
5. **Run**, detached in `tmux` session `cm14ocean`:
   `python scripts/era5/make_ocean_fields.py run --conns 2 --max-mb-s 8 2>&1 | tee -a /home/danilocs/cm14_tmp/ocean_run.log`
   (create the folder first). It does the three stores in turn and resumes if restarted.
6. **Rate after:** 30 minutes later, LEC times per minute again. If it fell by more than
   15 %, stop this run (only this one) and start it again with `--max-mb-s 4`; measure once
   more. If it is still down by more than 15 %, stop it and report.
7. Report Part A with the projected end. Stop.

## Part B — after the run

1. `progress`; if `failed` is not 0 in any store, `run` once more. If times are still
   missing after that, report them and stop.
2. For each store: `check --store <store>` and `verify --store <store> --n-times 30 --max-mb-s 8`.
   All must say `"pass": true`.
3. `climatology --store wind025` and `climatology --store waves` (percentiles for the whole
   year and each month) and `climatology --store sst` (daily mean 1991–2020). One at a time;
   a few GB of memory each. The SST reference is a proposal still to be confirmed by Danilo;
   it can be computed again without downloading.
4. `data/processed/MANIFEST_ocean.sha256.txt` with the sha256 of `ocean_checks.json` and of
   the `meta.json` files of the three stores and their climatologies.
5. **Return the climatologies' small part** for the cloud conversation: copy
   `wind025/climatology/` and `waves/climatology/` (about 78 files, a few MB) into
   `docs/live/CM-14/climatology/` only if the total is ≤ 15 MB; otherwise only the `_00`
   (whole year) files.
6. `du -sh` and number of files of each store, for the publication.

## Do not

Use a CDS key; run more than one download process; touch CM-06, CM-07, CM-10 or CM-11
outputs; publish; delete anything except `ocean_sample/`, which this mandate creates.

## Report

`docs/live/CM-14/RUN_01_REPORT.md` on `main` (Part A, then Part B): space, sample table, LEC
rate before and after, gate, run summary, checks, paths, sizes, what failed. Update the
`wind_025`, `waves` and `sst` items of `docs/live/data_status.json` and a line in
[TASKS.md](TASKS.md). Then tell Danilo in Portuguese, in two or three lines, what is ready.
