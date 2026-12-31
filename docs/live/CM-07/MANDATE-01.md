# CM-07 — Mandate 01: Cyclone Phase Space of the whole catalogue on Swell

For **Claude Code on Danilo's Mac** (Swell through ssh with key, as in CM-11). Scope is only what is
written here. Rules: this repository's `AGENTS.md` and the catalogue's `AGENTS.md`. Method and columns:
the catalogue's `docs/cps.md`. Nothing is published on MASTER and no site data is built.

**When:** only after the CM-06 (LEC) production has finished. CM-06 has priority on Swell and on its network.
Step 1 checks it. Do not start early with fewer connections.

**Waits for its turn.** Swell is back (Danilo, 2026-12-28), but this run starts only after CM-06 has ended **and** the mother conversation has said
that it is CM-07's turn. Access follows `AGENTS.md`, section 9, which prevails over this text: one connection at a time to Swell, short
checks at least 30 minutes apart, one retry after 15 minutes.

**Connections to the public ERA5 copy, reviewed on 2026-12-28** (by the child conversation; the cause of the outage of 23 December is not known,
so this is caution, not a cure): start with **8** instead of 48, at most **16**, and never above **25 MB/s**, about a fifth of Swell's 1 Gb/s network card.
The run reuses its connections and stops by itself after 8 failed days in a row: **do not restart it automatically**.

Two executions. The first does **Part A** and stops with the run going; when Danilo says "execute the mandate
CM-07/01" again, check the run and do **Part B**. Each one skips what the report already shows as done.

No CDS key is used: the run reads only the public ARCO-ERA5 bucket (`storage.googleapis.com`).

## Part A — sample, then the full run

1. **Is Swell free?** `tmux ls`, `uptime`, and the CM-06 progress (`lec-arco`, `docs/live/CM-06/`). If its
   production, or any other run of the project, is still going, stop and report in one line. Never stop or slow another job.
2. **Output folder:** new products go to Danilo's storage area (decision of 2026-12-22). Set
   `OUT=/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue/processed` (it exists: since 2026-12-31 it holds the whole
   catalogue, checked by CM-15; write only `cps_*` paths there). Check with `df -h` that 5 GB are free (the result is under 1 GB) and
   measure the writing: 500 files of 100 kB in a test folder of your own, then remove that folder. If the area cannot be written to or this takes
   more than 60 s, use `OUT=/home/danilocs/south-atlantic-cyclone-catalogue/data/processed` instead and record why.
   Every `make_cps.py` command below takes `--out $OUT`; the track table is read from the storage area, the default of
   `config/paths.yaml` (check that `SACAT_DATA` is not set).
3. **Catalogue clone** `/home/danilocs/south-atlantic-cyclone-catalogue/`: `git pull` on `main` (must include PRs #13, #15, #17, #23 and #26).
   Env `sacat312`: `pip install -e ".[cps]"`. `pytest -q tests/test_cps.py` must pass **with no skipped test**.
4. **Plan:** `python scripts/cps/make_cps.py plan --out $OUT`. Record it all. Expected: 25,508 tracks (the 2026-12-16 build),
   first and last time inside 1979-01 to 2021-01, about 1.6 TB. `tracks_crossing_180` counts jumps between 3-hourly positions and should be
   near the 427 of CM-06. Tracks shorter than the first multiple of 3 h may be missing from the count: report how many.
5. **Sample:** `python scripts/cps/make_cps.py sample --out $OUT --days 24 --n-verify 12 --workers 2 --conns 4 --max-mb-s 25`. Record
   `cps_sample_work/sample_run.json`. If the projected time is above 36 h, remove `cps_sample_work/` (your own) and repeat once with `--workers 4 --conns 4` (16
   connections); use for the run the set-up with the shorter time, and report both.
   **Gate:** `verify.pass` is true, no failed day, projected read ≤ 3 TB, projected time ≤ 72 h. If any fails, stop and report.
6. **Full run**, detached in `tmux` session `cm07cps`:
   `python scripts/cps/make_cps.py run --out $OUT --workers W --conns 4 --max-mb-s 25 2>&1 | tee -a /home/danilocs/cm07_tmp/cps_run.log`
   (create the folder first). It continues where it stopped if started again. If the log says `STOPPED`, do not start it again: report it.
7. Report Part A with the first `progress` line and the projected end. Stop.

## Part B — after the run

1. `progress --out $OUT`. If it has not finished, report it in two lines and stop. If days failed (`cps_work/failed.jsonl`), give
   `run` once more; if some still fail, stop and report the errors.
2. `assemble --out $OUT`, then `check --out $OUT --n-verify 40`. It must print `"pass": true`. If only `outside_plausible` fails, do not change any limit:
   list the rows (track, time, position, values) in the report and stop.
3. **Comparison with the previous CPS**, full table: rows of `site/public/data/details/*.json` with `cps_original` true against
   `B`, `VTL`, `VTU` (not the means), same `track_id` and time, **only tracks whose positions are identical in both** (within the 0.01° of the
   site files). Report, for 1979–1993 and 1994–2020 apart: rows compared, share within 0.1 in the three parameters, median and
   99th percentile of the differences, share with the same class before any mean. The previous data used the ERA5 field of
   one hour before or after in many times before 1994 (catalogue `docs/cps.md`), so differences there are expected: report them, do not fix them.
   Keep the script in the report folder on Swell and paste it at the end of the report.
4. **Description for Danilo**, numbers only: times by class; cyclones that hold each class for 36 h or more (first to last of
   consecutive times); the same for the tracks CM-06 deferred at 180°; times over land above 1,000 m if a height field is at hand
   (otherwise say it was not done).
5. Write `$OUT/MANIFEST_cps.sha256.txt` with the sha256 of `catalogue_cps.parquet`, `cps_checks.json` and of the
   `catalogue_points.parquet` used. Report file sizes.

## Do not

- Use a CDS key, start a second CPS process, or start before CM-06 has finished.
- Change thresholds, radius, running mean or any other part of the method. Do not classify cyclones as a whole.
- Change or delete existing data: only `cps_*` paths are written. Leave `cps_work/` in place.
- Publish, build the site, or touch MASTER.

## Report

`docs/live/CM-07/RUN_01_REPORT.md` on `main` here: Part A, then Part B appended; the paths on Swell; what failed. Update the
`cps` entry of `docs/live/data_status.json` and a line in [TASKS.md](TASKS.md). Then tell Danilo in Portuguese, in two or three lines.

## Acceptance criteria

- [ ] Part A: CM-06 finished; tests pass with none skipped; gate passed; run going in `cm07cps`.
- [ ] Part B: no missing day; `check` passes; comparison and description in the report; manifest written.
