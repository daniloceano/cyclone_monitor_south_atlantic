# CM-08 — Mandate 02: measure the flagged cyclones again

For **Claude Code on Danilo's Mac** (Swell through ssh with key). Scope is only what is written here. Rules: both `AGENTS.md`.
Why: 995 of the 2,871 explosive cyclones are flagged ([RUN_01_REPORT.md](RUN_01_REPORT.md)). Method: the catalogue's `docs/explosive.md`.

Light: one process, some minutes, about 4 GB read from the public ARCO-ERA5 bucket, no CDS key. It may run while CM-06 is running.
`P=/home/danilocs/south-atlantic-cyclone-catalogue/data/processed`

1. In `/home/danilocs/cm08_tmp/catalogue` (the clone of mandate 01): `git pull` on `main` (must include PR #19). Env `sacat312`.
   `pytest -q tests/test_explosive.py` must pass. Do not touch the usual clone.
2. `nice -n 19 python scripts/explosive/make_explosive.py doubtful --processed $P`. It must report 995 flagged. Record the output.
3. The same with `compare`. It must give 2,871 in `relative.all` and 5,756 in `classic.all`; otherwise report and stop.
4. Export `docs/live/CM-08/doubtful.csv.gz` here, from `explosive_doubtful.parquet`: `track_id`, `rate_centre`, `rate_min5` (3 decimals), `confirmed`.
5. Check that `catalogue_explosive.parquet` and the older Parquet files kept their sha256.

**Do not** change the class, the method or existing data, use a CDS key, build or publish the site.

**Report:** `docs/live/CM-08/RUN_02_REPORT.md` on `main` here, and a line in TASKS.md. Then tell Danilo in Portuguese, in two or three lines.
