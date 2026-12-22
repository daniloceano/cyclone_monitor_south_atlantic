# CM-08 — Mandate 01: explosive deepening of the whole catalogue on Swell

Ready to execute. Danilo chose the pressure column of the database, with the doubtful cyclones flagged (2026-12-22).

For **Claude Code on Danilo's Mac** (Swell through ssh with key). Scope is only what is written here. Rules: this repository's
`AGENTS.md` and the catalogue's `AGENTS.md`. Method: the catalogue's `docs/explosive.md`.

Light: one process, a few minutes, about 2 GB read from the public ARCO-ERA5 bucket, no CDS key. It may run while CM-06 is running.

1. `uptime` and `df -h` of the filesystem of the catalogue's `data/processed/`. Never stop or slow another job.
2. Code **without touching the clone that running jobs use**: if `/home/danilocs/south-atlantic-cyclone-catalogue` has a job running from it,
   make a separate clone of `main` in `/home/danilocs/cm08_tmp/catalogue`; otherwise `git pull` on `main`. Env `sacat312`; add only the
   missing packages of the `explosive` extra. `pytest -q tests/test_explosive.py` must pass.
3. `nice -n 19 python scripts/explosive/make_explosive.py verify --processed /home/danilocs/south-atlantic-cyclone-catalogue/data/processed --points 300`.
   Record both tables. **Gate:** median of `mslp_minus_era5` within ±0.1 hPa and of `wind10_minus_era5_6deg` within ±0.1 m/s in both groups.
   If it fails, report and stop.
4. The same with `run` instead of `verify --points 300`. Record `explosive_log.json` whole.
5. Export for the site, from `catalogue_explosive.parquet`: `docs/live/CM-08/explosive.csv.gz` here, with `track_id`, `explosive`, `rate_relative`,
   `rate_classic_max`, `window_start`, `pressure_changes_meaning`; rates with 3 decimals. One row per cyclone (25,508).

**Do not** change the method or thresholds, change existing data, use a CDS key, build or publish the site.

**Report:** `docs/live/CM-08/RUN_01_REPORT.md` on `main` here, with the outputs, sizes and what failed; a line in TASKS.md. Then tell Danilo
in Portuguese, in two or three lines.
