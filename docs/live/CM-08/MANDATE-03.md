# CM-08 — Mandate 03: final class of the explosive cyclones

For **Claude Code on Danilo's Mac** (Swell through ssh with key). Scope is only what is written here. Rules: both `AGENTS.md`.
Danilo decided on 2026-12-22 that the flagged cyclones not confirmed leave the class. Rule: the catalogue's `docs/explosive.md`, "Final class".

Light: one process, no CDS key. It reads the pressure again for more windows than mandate 02 (each cyclone may have several): perhaps half an hour.
It may run while CM-06 is running. `P=/home/danilocs/south-atlantic-cyclone-catalogue/data/processed`

1. In `/home/danilocs/cm08_tmp/catalogue`: `git pull` on `main` (must include PR #20). Env `sacat312`.
   `pytest -q tests/test_explosive.py` must pass. Do not touch the usual clone.
2. In a `tmux` session `cm08final`: `nice -n 19 python scripts/explosive/make_explosive.py final --processed $P`. It starts with the number of hours to read;
   if they are more than 20,000, stop and report. If it is interrupted, give the same command again.
3. Record `explosive_final_log.json` whole. **Gate:** 25,508 cyclones, 1,124 without a window, and fewer explosive ones than 2,871. Otherwise report and do not export.
4. Export `docs/live/CM-08/explosive_final.csv.gz` here from `catalogue_explosive_final.parquet`: `track_id`, `explosive`, `rate` (3 decimals),
   `window_start`, `basis`; one row per cyclone.
5. Check that the older Parquet files kept their sha256.

**Do not** change the rule or existing data, use a CDS key, build or publish the site.

**Report:** `docs/live/CM-08/RUN_03_REPORT.md` on `main` here, and a line in TASKS.md. Then tell Danilo in Portuguese, in two or three lines.
