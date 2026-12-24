# CM-11 — Mandate 01: regional ERA5 store on Swell, site data, preview on the Mac

For **Claude Code on Danilo's Mac** (Swell through ssh with key, as in CM-05 and CM-10).
Scope is only what is written here. Rules: this repository's `AGENTS.md` and the
catalogue's `AGENTS.md`. Background: [TASKS.md](TASKS.md) (F1) and the catalogue's
`docs/era5.md`. Nothing is published on MASTER; the download machine and the MASTER
entry-point menu are not used.

Two parts. The full run takes about half a day to a day and a half (depends on the
Swell → Google rate, measured in step 3), so the first execution does **Part A** and
stops; when Danilo says "execute the mandate CM-11/01" again, check the run and do
**Part B**. Each execution skips what its report already shows as done.

**Sharing Swell.** CM-06 (LEC) has priority and uses Danilo's CDS keys; CM-10 may be
running its satellite conversion (`tmux` session `cm10val`). This mandate uses **no CDS
key** (it reads only the public ARCO-ERA5 bucket at `storage.googleapis.com`) and runs
**one process** with **at most 2 parallel downloads** (`--conns 2`). Before the sample
and before the full run, look at `tmux ls` and `uptime`/`top`: if CM-06 jobs are running
and the load is high or their downloads are slow, use `--conns 1` (the run just takes
longer; it can be restarted later with 2, it resumes). Never stop or slow a CM-06 or
CM-10 job.

Code: catalogue `main` with PR #9 (`scripts/era5/make_era5_fields.py`); site `main` with
PR #26 (map layer and `--era5` in the site data builder). Env on Swell: `sacat312`.

## Part A — sample, then the full run

1. **Swell space:** `df -h` of the filesystem holding the catalogue clone's
   `data/processed/`. Needs ≥ 60 GB free (store ≈ 27 GB + margin; the site build uses hard
   links). If less, stop and report.
2. **Catalogue clone** `/home/danilocs/south-atlantic-cyclone-catalogue/`: `git pull` on
   `main` (must include PR #9). In `sacat312`: `pip install -e ".[era5]"` (adds
   `numcodecs`, `requests`). Run `pytest -q tests/test_era5_encoding.py` (must pass).
   The ERA5 run only reads `catalogue_points.parquet` and writes new paths (`era5/`,
   `era5_work/`, `era5_sample/`, `era5_sample_work/`, `era5_checks.json`); nothing else in
   `data/processed/` is touched.
3. **Plan and sample:**
   `python scripts/era5/make_era5_fields.py plan` (record times, groups, read estimate;
   expected 61,389 times, 7,675 groups, ≈ 1.03 TB), then
   `python scripts/era5/make_era5_fields.py sample --n-groups 12 --conns 2`.
   Record from `era5_sample_work/sample_run.json`: read MB/s per group, seconds per group,
   kB per time by field, projection (store GB, read TB, run hours), clipped counts,
   observed ranges and the `verify` block.
   **Gate:** `verify.pass` is true, nothing clipped, projected store ≤ 40 GB and projected
   run ≤ 72 h. If any fails, stop and report (Danilo decides; do not start the run).
4. **Full run**, detached in `tmux` session `cm11era5`:
   `python scripts/era5/make_era5_fields.py run --conns 2 2>&1 | tee -a /home/danilocs/cm11_tmp/era5_run.log`
   (create `/home/danilocs/cm11_tmp/` first). It resumes by itself if restarted.
5. Report (see below) with Part A filled in, the run's first `progress` line and the
   projected end. Stop.

## Part B — after the run

**Amended 2026-12-22 before Part B was executed** (agreed with CM-12; Part A unchanged):
this Part B build is the **single preview of CM-10, CM-11 and CM-12**, so Danilo gives one
acceptance and there is one publication. Before step 3: (a) CM-10's run must be finished
and its Part B done (its `satellite_values_index.parquet` present and checked — see
`docs/live/CM-10/RUN_01_REPORT.md`); if not, do steps 1–2 only, report, and stop;
(b) the site clone's `main` must include CM-12's PRs #31 and #33 (the gallery brings its
own 0.25° ERA5 files in the site repository). The smoke test then has more checks: **all must
pass** (8 at the time of writing).

Check `python scripts/era5/make_era5_fields.py progress`: if the run has not finished,
report its progress in two lines and stop.

**Amendment 2 (2026-12-23, before step 3; steps 1–2 are done and are not redone).**
CM-10's Part B is done (its `RUN_01_REPORT.md`, build `2026-12-23-cm10`), and the Mac has
only ≈ 14.8 GB free. Steps 3 and 4 change as follows; everything else stays.

- **Step 3:** the `--satellite` folder is the catalogue's `data/processed` (it now has the
  checked value crops); the previous build to compare counts with is `2026-12-23-cm10`;
  name the new one `2026-12-23-cm11` (or the day it is made). Satellite and ERA5 files are
  hard links on Swell, so the build costs almost no space there.
- **Step 4, Mac copy without duplicating:** do not copy the build again. Make
  `~/cm11_site_data/<name>/data/` as **hard links** of CM-10's verified copy
  (`cp -al ~/cm10_site_data/2026-12-23-cm10/data ~/cm11_site_data/<name>/data`; no space
  used, CM-10's folder is not changed). Then, against the new Swell manifest, replace in
  the **new** tree only the files that differ (the JSON) and add `era5/meta.json`,
  `era5/*/2019/` and `era5/*/1997/` (≈ 1.3 GB) — same streamed transfer as CM-10, every
  file checked by sha256 against the manifest. Keep CM-10's 1980 value crop (the smoke test
  opens it).
- **Space floor for this preview: 10 GB** free on the Mac after the copy, `npm ci` and the
  build (instead of 15 GB; measured need ≈ 2–3 GB). If it would go below, stop and report.
- **Preview** as before but served on **port 8766** (http://localhost:8766/monitor/);
  CM-10's preview server on 8765 is left running (not yours to stop). All smoke checks must
  pass. Add `15_gallery_catarina_era5` only if the CM-12 gallery shows that case;
  otherwise skip it and say so.
- **Step 6** also gives the size of what is new for MASTER compared with the CM-10 build
  (the ERA5 store ≈ 26.5 GB + changed JSON), for the joint publication mandate (CM-12).

1. **Run summary:** groups done / failed (`era5_work/failed.jsonl`; if any, run `run`
   once more to retry them), files and GB of `era5/`, mean read rate, run time.
2. **Checks:** `check` (default `--n-decode 2000`) and `verify --n-verify 30`; both must
   say `"pass": true` (`era5_checks.json`). Write
   `data/processed/MANIFEST_era5.sha256.txt` with the sha256 of `era5/meta.json` and
   `era5_checks.json`.
3. **Site data on Swell.** Site clone `/home/danilocs/cyclone_monitor_site_repo/` on
   `main` (`git pull`; must include PR #26). Use the newest site data build as the base
   options: the same `--satellite` folder as the latest build (it brings the CM-05 images
   and, if CM-10 has finished, its value crops), plus `--era5`:
   ```bash
   OUT=/home/danilocs/cyclone_monitor_site_data/2026-12-<DD>-cm11
   python scripts/build_site_data_from_catalogue.py \
       --catalogue <catalogue clone>/data/processed \
       --satellite <catalogue clone>/data/processed \
       --era5 <catalogue clone>/data/processed \
       --old-data site/public/data --out $OUT/data
   python scripts/compute_basin_intersections.py --data-dir $OUT/data
   ```
   Must exit 0 with no warnings. In `build_log.json`: `era5.files` = 8 × `era5.times`,
   `era5.times` = 61,389 (or the `plan` count), satellite counts and track counts unchanged
   from the previous build (name it). `$OUT/data/sources.json` must contain `era5_fields`
   and the `notable_*` entries (CM-12). Write `$OUT/MANIFEST.sha256.txt` (all files).
4. **Mac preview with part of the data** (the Mac disk was nearly full: never copy the
   whole build). First `df -h` on the Mac; stop if the copy would leave less than 15 GB
   free. Copy (≤ 8 parallel connections, parts with sha256, as in CM-05/CM-10) only: every
   file outside `satellite/{ir,wv,tc}/`, `satellite_values/` and `era5/{field}/`, plus
   `era5/meta.json`, `era5/*/2019/`, and `era5/*/1997/`, and the satellite images **and** value crops (if
   any) of 2019 and 1997 (the CM-12 gallery needs nothing from Swell). Destination outside Danilo's usual clone, e.g.
   `~/cm11_site_data/<same name as $OUT>/`. Preview as in CM-05 (temporary copy of
   `site/` at the same commit, data in `public/data`, `npm ci`, lint,
   `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`,
   `BASE_PATH=/monitor npm run test:smoke`, every check passing), served at
   http://localhost:8765/monitor/ (stop only a preview server you started yourself).
5. **Screenshots** (headless Chrome 1440×900, WebP < 500 kB) into
   `docs/live/CM-11/screens/`, base map visible: `10_surface_2019` (a 2019 cyclone at its
   mature phase, Surface, pointer near the centre with the value label),
   `11_500hpa_2019`, `12_250hpa_2019`, `13_surface_with_satellite_2019` (Infrared on,
   ERA5 Surface with Colours off: lines and arrows over the image), `14_surface_1997`.
6. **Sizes for publishing:** files and bytes of the whole `$OUT/data` and of `era5/`
   separately, for the MASTER space check in the next mandate. Do not connect to MASTER.

## Do not

- Use any CDS key, or start more than one ERA5 process.
- Publish on MASTER, touch the web machine, the download machine or the entry-point menu.
- Change or delete any existing catalogue or site data (only new paths are written).
- Write to Danilo's usual clone's `site/public/data`.
- Delete anything except transfer parts you created yourself, after their content is
  verified.

## Report

`docs/live/CM-11/RUN_01_REPORT.md` on `main` here (Part A, then Part B appended): Swell
space, plan, sample table, gate, run summary, checks, Swell paths, build counts, Mac copy
(what, size, verified), preview address, screenshot links, sizes for publishing, what
failed. A line in [TASKS.md](TASKS.md). Then tell Danilo, in Portuguese and in two or
three lines, either that the run started and when it should end (Part A) or that the
preview is ready at the local address (Part B).

## Acceptance criteria

- [ ] Part A: space checked; tests pass; sample measured; gate passed; run started in `cm11era5`.
- [ ] Part B: run finished, 0 failed groups; `check` and `verify` pass.
- [ ] Site data built on Swell (exit 0, ERA5 files = 8 × times), manifest written.
- [ ] Partial data on the Mac, verified; preview with lint, build and every smoke check passing; screenshots committed.
- [ ] `RUN_01_REPORT.md` and the TASKS line on `main`.
