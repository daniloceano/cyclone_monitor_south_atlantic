# CM-10 — Mandate 01: brightness-temperature values for every crop, site data, preview on the Mac

For **Claude Code on Danilo's Mac** (Swell through ssh with key, as in CM-05). Scope is
only what is written here. Rules: this repository's `AGENTS.md` and the catalogue's
`AGENTS.md`. Background: [TASKS.md](TASKS.md) (F1, format) and the catalogue's
`docs/satellite.md` § "Values instead of colours". Nothing is published on MASTER; the
download machine and the MASTER entry-point menu are not used.

This mandate has two parts. The full run takes about a day, so the first execution does
**Part A** and stops; when Danilo says "execute the mandate CM-10/01" again, check the run
and do **Part B**. Each execution skips what its report already shows as done.

**Sharing Swell with CM-06 (LEC), which has priority:** this mandate uses no CDS key (it
reads only NOAA's public archives on AWS). Before the sample and before the full run,
check whether CM-06 jobs are running on Swell (`tmux ls`, `top`/`uptime`): if they are,
use `--workers 3` instead of 6 (the run is network-bound and simply takes longer; it can
be restarted later with 6, it resumes). Never stop or slow a CM-06 job.

Code: catalogue `main` with PR #8 (`scripts/satellite/make_satellite_values.py`); site
`main` with PR #25 (viewer and builder). Env on Swell: `sacat312` (as CM-05).

## Part A — sample, then the full run

1. **Swell space:** `df -h` of the filesystem holding the catalogue clone's
   `data/processed/`. Needs ≥ 80 GB free (values ≈ 26 GB + site data links + margin). If
   less, stop and report.
2. **Catalogue clone** `/home/danilocs/south-atlantic-cyclone-catalogue/`: `git pull` on
   `main` (must include PR #8). Run `pytest -q tests/test_satellite_values.py
   tests/test_satellite.py` (must pass). Do not touch `data/processed/satellite/` or the
   CM-05 index: the new run only reads `satellite_index.parquet` and writes new files
   (`satellite_values/`, `satellite_values_index.parquet`, `satellite_values_work/`,
   `satellite_values_sample_work/`, `satellite_values_checks.json`) and adds the
   `encoding` block to `satellite_legend.json` (the colour tables in it stay identical;
   check with a diff of the `products` part before and after).
3. **Sample** (the 40 CM-05 sample cyclones):
   `python scripts/satellite/make_satellite_values.py sample --workers 6 --conns 1`, then
   `index` and `verify --n-verify 20`. Record from `satellite_values_sample_work/sample_run.json`
   the mean size per source × product, the ratio to the CM-05 WebP, clipped pixels and
   the observed min/max °C, and the `verify` result.
   **Gate:** `verify` passes (max error ≤ 0.3248 K, same no-data mask) and the projection
   (CM-05 `ok` counts × sample means) is ≤ 40 GB. If either fails, stop and report.
4. **Full run**, detached in `tmux` session `cm10val`:
   `python scripts/satellite/make_satellite_values.py run --workers 6 --conns 1`
   (log `/home/danilocs/cm10_tmp/values_run.log`). At most 6 parallel downloads, as in
   CM-05. It resumes by itself if restarted.
5. Report (see below) with Part A filled in, the run's first `progress` line and the
   projected end. Stop.

## Part B — after the run

Check `progress`: if the run has not finished, report its progress in two lines and stop.

1. **Run summary:** times done / failed (`failed.jsonl`; rerun `run` once to retry any
   failed time), files and GB per source × product × status, read volume, run time.
2. **Checks:** `index`, `check` and `verify --n-verify 60`; both must say `"pass": true`.
   `check` compares statuses with the CM-05 index: list the differences by kind (expected:
   none or a few; explain any). Write `data/processed/MANIFEST_values.sha256.txt` with the
   sha256 of `satellite_values_index.parquet`, `satellite_legend.json` and
   `satellite_values_checks.json`.
3. **Site data on Swell.** Site clone `/home/danilocs/cyclone_monitor_site_repo/` on
   `main` (`git pull`; must include PR #25):
   ```bash
   OUT=/home/danilocs/cyclone_monitor_site_data/2026-12-<DD>-cm10
   python scripts/build_site_data_from_catalogue.py \
       --catalogue <catalogue clone>/data/processed \
       --satellite <catalogue clone>/data/processed \
       --old-data site/public/data --out $OUT/data
   python scripts/compute_basin_intersections.py --data-dir $OUT/data
   ```
   Must exit 0 with no warnings. In `build_log.json`: `satellite.value_files` equals the
   `ok` rows of `satellite_values_index.parquet`, `satellite.images` equals the `ok` rows
   of the CM-05 index (the WebP images stay in this build as the fallback), counts of
   tracks unchanged from `2026-12-20-cm05`. Write `$OUT/MANIFEST.sha256.txt` (all files).
4. **Mac preview with part of the data** (the Mac disk was at 93 %, ~33 GB free: never
   copy the whole build there). First `df -h` on the Mac; stop if the copy would leave
   less than 15 GB free. Copy (≤ 8 parallel connections, parts with sha256, as in CM-05)
   only: every file outside `satellite/{ir,wv,tc}/` and `satellite_values/`, plus the
   images **and** value crops of 2018, 2019, 2020 and 1997. Destination outside Danilo's
   usual clone, e.g. `~/cm10_site_data/<same name as $OUT>/`. Preview as in CM-05
   (temporary copy of `site/` at the same commit, data in `public/data`, `npm ci`, lint,
   `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`,
   `BASE_PATH=/monitor npm run test:smoke` (**all pass**; 8 checks since PR #31)), served at
   http://localhost:8765/monitor/ (stop only a preview server you started yourself).
5. **Screenshots** (headless Chrome 1440×900, WebP or PNG < 500 kB) into
   `docs/live/CM-10/screens/`: `10_goes_ir_cursor` (a 2019 cyclone, Infrared, the pointer
   on a cold cloud top with the value label), `11_goes_ir_greyscale` (same, Colours =
   Greyscale), `12_goes_wv`, `13_goes_tc` (true colour still shown as before),
   `14_gridsat_ir_1997`, `15_about_sources` (About, satellite source entries).
6. **Sizes for publishing:** files and bytes of the whole `$OUT/data` (JSON, WebP images,
   value crops separately), for the MASTER space check in the next mandate. Do not
   connect to MASTER.

**Publication (agreed 2026-12-22 with CM-11 and CM-12):** one MASTER publication for the
three fronts, from CM-11's Part B preview, with one acceptance by Danilo; CM-11 builds its
site data only after this Part B ends, and CM-12 writes the single publication mandate.
So when Part B ends, also say in the report's last line that CM-11 can proceed.

## Do not

- Publish on MASTER, touch the web machine, the download machine or the entry-point menu.
- Delete or change the CM-05 images, their index or any catalogue data (only new files
  are written, plus the `encoding` block of the legend).
- Write to Danilo's usual clone's `site/public/data`.
- Delete anything except transfer parts you created yourself, after their content is
  verified.

## Report

`docs/live/CM-10/RUN_01_REPORT.md` on `main` here (Part A, then Part B appended):
Swell space, sample table, gate, run summary, checks (`check`, `verify`), Swell paths,
build counts, Mac copy (what, size, verified), preview address, screenshot links, sizes
for publishing, what failed. A line in [TASKS.md](TASKS.md). Then tell Danilo, in
Portuguese and in two or three lines, either that the run started (Part A) or that the
preview is ready at the local address (Part B).

## Acceptance criteria

- [ ] Part A: space checked; tests pass; sample measured; gate passed; run started in `cm10val`.
- [ ] Part B: run finished, 0 failed times; `check` and `verify` pass.
- [ ] Site data built on Swell (exit 0, value files = `ok` rows), manifest written.
- [ ] Partial data on the Mac, verified; preview with lint, build and smoke all passing; screenshots committed.
- [ ] `RUN_01_REPORT.md` and the TASKS line on `main`.
