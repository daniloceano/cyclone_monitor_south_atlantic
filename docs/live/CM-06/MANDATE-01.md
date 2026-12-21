# CM-06 — Mandate 01: corrected LEC for the new catalogue (prepare, pilots, full run)

For **Claude Code on Danilo's Mac** (Swell through ssh with key, as in CM-05 and CM-10).
Scope is only what is written here. Rules: this repository's `AGENTS.md`, the
catalogue's `AGENTS.md`, and the "Data and version-control policy" of
`daniloceano/lec-climatology-rerun`. Background: [TASKS.md](TASKS.md) (L1, L2), the
rerun's `README.md`, `SCIENTIFIC_NOTES.md`, `scripts/lec_climatology_rerun/README.md` and
`docs/technical/lec_climatology_rerun_audit.md`.

**Priority:** this front has priority on Swell and may use **all** of Danilo's CDS keys.
CM-10 (`tmux` session `cm10val`) and CM-11 use no CDS key: never stop them, but they yield
to this run.

**Secrets:** the keys stay in `/p1-swell/danilocs/cds-keys` (mode `0600`). Never print,
copy, log or commit a key value; report only counts and labels `key-NNN`.

**Never touch:** the validated corrected run root `/p1-swell/danilocs/lec_climatology_corrected_v2/`
(read only), its `tmux` session `lec-climatology` if it exists, the legacy article data
under `/p1-swell/danilocs/paper_energy_patterns/`, the catalogue's `data/processed/`
(read only), and MASTER.

This mandate has two parts. The first execution does **Part A** (up to the start of the
full run) and stops. Every later "execute the mandate CM-06/01" does **Part B** (progress
check) and appends to the report.

## Part A — code, preparation, pilots, start

### A1. Checks before anything

- `tmux ls`, `uptime`, free RAM; `df -h /p1-swell`. Need ≥ 2 TB free on `/p1-swell`
  (ERA5 buffer is small, but per-cyclone results for ~25k cyclones must fit with margin).
  If less, stop and report.
- Number of lines in the keys file (`wc -l`, never `cat`).
- Old run root exists and its `state.sqlite3` shows 3,820 `COMPLETE` (read-only query,
  `sqlite3 -readonly`). Record its `config.json` (it holds no secrets) for the comparison in A3.

### A2. Code: catalogue mode in `lec-climatology-rerun`

Server checkout `/p1-swell/danilocs/lec-climatology-rerun` (code only; the run roots are
separate). `git fetch`, branch **`cm06/catalogue-population`** from `origin/main`. Same
environment `lec-climatology-rerun`. Keep every existing behaviour of the article mode
unchanged (its tests must still pass); add, do not rewrite.

1. **`scripts/lec_climatology_rerun/prepare_catalogue.py`** — freezes the catalogue
   population into a new run root:
   - Inputs (paths passed explicitly; sha256 of each and the catalogue commit recorded in
     `provenance.json`): Swell catalogue clone
     `/home/danilocs/south-atlantic-cyclone-catalogue/data/processed/catalogue_points.parquet`,
     `catalogue_cyclones.parquet`, `old_to_new_ids.csv` (check where `match_old_catalogue.py`
     wrote it; the catalogue's `docs/provenance.md`), and `catalogue_phases.parquet`
     (recorded for provenance only; see 3).
   - Population: every `track_id` of `catalogue_cyclones.parquet` (count read from the
     data, never typed).
   - Track files exactly like the article mode: only points at exact 3-hour UTC times
     (hour divisible by 3, no rounding), sorted, duplicates dropped, `time;Lat;Lon`,
     `%Y-%m-%d-%H%M`, 6 decimals, longitude −180..180 as stored in the catalogue `lon`
     column. Fewer than 2 points → `FAILED_FINAL` with reason `TOO_SHORT`, not an error.
   - Same CDS envelope rule as the article mode. **Antimeridian:** count tracks with a jump
     > 180° in longitude between consecutive points. Check (code and, if needed, one pilot)
     whether the pinned toolkit and the envelope rule handle them correctly. If they do
     not, put them in tier 9 (`DEFERRED_ANTIMERIDIAN`, not run) and report the count; do
     not change the toolkit or the box to make them fit.
   - **Priority tier** (new manifest/SQLite column `priority`, integer, default 0 for the
     article mode): 1 = `genesis_region` in ARG, LA-PLATA, SE-BR; 2 = any other
     `genesis_region`; 3 = `genesis_region` null; 9 = deferred. The scheduler picks
     `ORDER BY priority, lifecycle_hours` (article mode unaffected: all 0).
   - **Reuse (criterion L2):** for each new track with `status == matched` whose old id is
     `COMPLETE` in the old run root: compare the new track file byte-for-byte with the old
     run's track file for the old id, and the run configurations (toolkit commit, box,
     levels, flags, ERA5 product and time step; everything except paths, population and
     worker counts). If both are identical: copy (never move or link) the old validated
     integrated and pressure-level outputs into the new run root under the new
     `track_id` (file names adapted, contents unchanged), validate them with the same
     validator, mark `COMPLETE`, and record `reused_from_old_id` plus the old files'
     sha256 (new column or a `reuse.csv` in the run root). Report counts: matched,
     COMPLETE in old run, identical track, reused, and the reasons for the rest
     (time differs / position differs / number of points differs).
2. **Lifecycle windows in catalogue mode.** The LEC is computed per timestep for the
   whole track; phase aggregation is a later, separate decision (Q3). So catalogue mode
   does not require the article's frozen windows or four canonical phases. Find out
   whether the pinned toolkit needs a `periods.csv` (or runs its own CycloPhaser) to
   finish; whatever it does there **must not change** the per-timestep integrated or
   pressure-level terms (check it in the toolkit code and on one pilot). Its own phase
   output, if any, is kept but marked as not used. Validation in catalogue mode = all
   article-mode checks except the ones on `periods.csv`.
3. **Keys and workers.** Run `preflight_keys.py` on the new run root over **all** key
   lines. Download ceiling = authorised accounts − 3 (spares for cooldown); initial
   downloads = min(16, ceiling); compute workers 8, raise up to 16 only if
   `DOWNLOADED` keeps piling up; backpressure = 2 × ceiling. Report the number of
   authorised / unlicensed / failing accounts (no values).
4. **Monitor:** add per-tier counts (`COMPLETE`, active, failed, pending) and a per-tier
   ETA to `monitor.py` (catalogue mode), plus one line with the total GB downloaded so
   far. Also write it every 30 min to `<run root>/logs/status.txt`.
5. **Tests:** for catalogue preparation (3-hour selection, tiers, reuse identity with a
   synthetic old run, antimeridian count) and the scheduler order. `pytest -q` passes,
   old tests included.
6. Commit, push the branch, open a PR on `lec-climatology-rerun` (title
   `CM-06: catalogue population mode`), body with what changed and test results. Do not
   merge it. Production runs from this branch checkout.

### A3. Prepare the new run root

`RUN=/p1-swell/danilocs/lec_catalogue_v1` (must not exist; if it does, stop and report).
Run `prepare_catalogue.py` with the same LEC configuration as the old run (diff the two
`config.json` files: only paths, population and worker counts may differ; write the diff
in the report). New detached toolkit worktree at the same pinned commit
`d38cda7e37d8e8a3a937a5919640a94bef19e34a` inside the new run root; never `git pull`
the toolkit. Then `pipeline provision`.

### A4. Pilots (gate)

Pilots: shortest, median and a long track with a small envelope (as the article mode
chooses them), one tier-3 track at the highest latitude, one track with the largest
envelope below the 99th percentile, and **two tracks reused under L2, recomputed from
scratch** under a separate pilot id (their results do not replace the reused ones).

**Gate:** every pilot `COMPLETE` and validated, and for the two recomputed reused tracks
the integrated and pressure-level terms equal the reused ones (report the maximum
absolute and relative difference per term; expected 0 or floating-point noise ≤ 1e-9
relative). If the gate fails, do not start production: stop and report. If only the
reuse comparison fails, start production with reuse switched off (reused ones back to
`PENDING`) and report it.

### A5. Start the full run

`approve-production`, then in a new `tmux` session **`lec-catalogue`** (never
`lec-climatology`), from the branch checkout, logging to `$RUN/logs/scheduler.log`,
exactly as the rerun README's "Start/resume" but with the new run root. Wait ~1 h, then
record the monitor output: rates, active downloads, keys in cooldown, measured median
download and compute time, GB per cyclone, projected end per tier.

### A6. Report and stop

## Part B — each later execution

Run the monitor (read only). If the scheduler is not running and the run has not
finished, find out why (log tail, last events), restart it once with the same command if
the cause is transient (CDS outage, Swell reboot), and report. `retry-failures` once per
execution when there are `FAILED_RETRYABLE`. If a stop line has been recorded in
[TASKS.md](TASKS.md) (T3), set the tiers beyond it to `PENDING` excluded from scheduling
(do not delete anything) and say so. Append to the report: date, counts per tier, failed
by category, GB downloaded, keys healthy, projected end. When every scheduled cyclone is
`COMPLETE`, run `validate_run` (catalogue mode) and report its result.

## Do not

- Change equations, the toolkit commit, box, levels, flags or time step.
- Write into the old run root, the legacy article data or the catalogue's `data/processed/`.
- Delete anything except ERA5 files of validated `COMPLETE` cyclones (the existing
  `cleanup_era5_after_complete` behaviour) and transfer parts you created.
- Publish on MASTER, touch the web machine or the download machine.

## Report

`docs/live/CM-06/RUN_01_REPORT.md` on `main` of the site repository (Part A, then each
Part B appended): A1 checks, PR link, config diff, population and tier counts, antimeridian
finding, reuse counts and reasons, toolkit-periods finding, key preflight counts, pilot
table (id, tier, timesteps, envelope, download s, compute s, GB, result), gate result,
first monitor output and projected end, Swell paths, the command Danilo can run from the
Mac to see progress (an `ssh swell ... monitor` one-liner), what failed. A line in
[TASKS.md](TASKS.md) (T2). Then tell Danilo, in Portuguese and in two or three lines,
that the run started and when it is expected to end (or why it did not start).

## Acceptance criteria

- [ ] A1 checks recorded; ≥ 2 TB free.
- [ ] Branch and PR on `lec-climatology-rerun`; `pytest -q` passes (old and new tests).
- [ ] New run root prepared; config diff shows only paths, population and worker counts.
- [ ] Keys preflighted; counts only in the report.
- [ ] Pilot gate passed (including the reuse comparison, or reuse switched off and reported).
- [ ] Production running in `lec-catalogue`; first monitor output and ETA in the report.
- [ ] `RUN_01_REPORT.md` and the TASKS line on `main`.
