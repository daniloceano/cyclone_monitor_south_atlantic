# CM-05 — Run 02 report (mandate 02)

Claude Code on Danilo's Mac, 2026-12-18. Mandate: [MANDATE-02.md](MANDATE-02.md).
Everything ran on **Swell** (key access through the usual route, as in CM-04). The
download machine and the MASTER entry point were **not** used. Nothing was merged or
published.

**Result:** Part A done (phases for every track). Part B done up to the full run, which
is **running** on Swell (started 2026-12-18 13:23 UTC, projected ≈ 1 day).

## Part A — CycloPhaser

- **`use_filter`:** run **as CycloPhaser 2.1.3 reads the preset** (`use_filter: true` →
  `'auto'`), the decision recorded in the catalogue's `docs/phases.md` (PR #6). Preset
  file unchanged; `--use-filter preset` (default); `overrides` empty in the log.
- **Where:** catalogue clone `/home/danilocs/south-atlantic-cyclone-catalogue/`, `main`
  at `a8db16a` (clean), env `sacat312`, CycloPhaser 2.1.3. `pytest -q` → 47 passed.
- **Trial:** `--limit 300`: 300 tracks in 4.8 s, 0 failures.
- **Full run:** `python scripts/run_cyclophaser.py --processed data/processed --workers 32`,
  **51.6 s**. **25,508 tracks, 2,468,485 points, all labelled, 0 failures**, 0 tracks
  without a label.

| Phase | Points | % | Tracks with it | % |
|---|---:|---:|---:|---:|
| incipient | 159,667 | 6.5 | 13,496 | 52.9 |
| intensification | 823,179 | 33.3 | 24,560 | 96.3 |
| mature | 256,650 | 10.4 | 22,066 | 86.5 |
| decay | 1,017,146 | 41.2 | 24,814 | 97.3 |
| residual | 211,843 | 8.6 | 4,071 | 16.0 |

  Most common sequences: incipient > intensification > mature > decay (7,653);
  intensification > mature > decay (7,542); the four full-cycle variants together
  18,257 tracks (71.6 %). Full list of 15 in the catalogue's `docs/phases.md`.
- **Warnings:** only the expected `use_filter=True` → `'auto'` `UserWarning` (one per
  track, many variants by window length; the log keeps the 30 most frequent: 13,310
  occurrences). Nothing else.
- **5-track check:** 19850328, 19950464, 20050262, 20120733, 20190266 (one per decade),
  plus 5 tracks of the trial. In every one the labels follow time (intensification where
  `vor42` grows, mature at the peak, decay where it falls, incipient first, residual
  last). **Nothing reversed.** Plots on Swell: `/home/danilocs/cm05_tmp/trial/`.
- **Outputs (Swell, `data/processed/`):** `catalogue_phases.parquet` sha256
  `8403e1e2…b3133cf`, `phases_log.json` sha256 `85624c9a…6e10d116` (full hashes in
  `docs/phases.md`).
- **PR (docs only, not merged):** <https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/7>
  (branch `cm05/phases-results`).

## Part B — Satellite

**Code** (catalogue branch `cm05/satellite`, PR #5, now ready for review, not merged):
`src/sacatalogue/satellite/` (colour tables + legend, GOES-R navigation, rendering, HTTP
range reads of single HDF5 chunks), `scripts/satellite/make_satellite_images.py`
(`legend`, `sample`, `project`, `run`, `progress`, `index`), 19 tests on synthetic arrays
(Swell: 65 passed in total), `docs/satellite.md`, final `goes16_abi` / `gridsat_b1`
entries, 6 sample images in `docs/figures/satellite/` (11–38 kB).

**How the data are read (changes the plan of mandate 01, within this mandate's "range
reads where measurably lighter"):** nothing raw is written to disk. GOES-16: the
`ABI-L2-MCMIPF` scan starting at the nominal hour, only the 226 × 226 chunks the crops
touch (~4.8 MB per time in the sample, against ~46 MB for CMIPF 09+13 or ~355 MB for a
whole MCMIPF). GridSat-B1: only the `irwin_cdr` and `irwvp` chunks (~12 MB per time
against ~50 MB per file), from the AWS mirror (5.4 s against 19.7 s on NCEI for the
same time). 6 workers × 1 connection = 6 parallel downloads; retries with back-off;
restartable.

**Small decisions taken here (reversible, recorded in `docs/satellite.md`):**
- Source by **genesis year** (a 2017 cyclone lasting into 2018 keeps GridSat), so each
  cyclone has one look.
- GOES pixels at view zenith > **87°** left transparent: the full disk is ragged near
  the limb (fill mixed with data from ~88°). Cyclones over the Indian/Pacific Ocean get
  status `outside_disk`.
- Missing data are transparent (not grey). GridSat files without a water-vapour channel
  (some early years) → status `not_in_file` for `wv`.
- Colour tables: `ir` greys from +40 °C to −30 °C, colours below (cyan, blue, green,
  yellow, orange, red, magenta, white to −100 °C); `wv` dark brown (dry) → white → blue
  (moist), −5 to −80 °C. Written to `data/processed/satellite_legend.json` in the site's
  schema.

**Sample (40 cyclones: 20 of 2018–2020, 20 of 1980–2017 over four decades):** 309
times, 584 images; 605 s + 14 s with 6 connections (4.1 MB/s aggregate). First pass had
9 GridSat failures (1980/1985 files with an empty `irwvp`), fixed and rerun.

| | GOES-16 | GridSat-B1 |
|---|---:|---:|
| mean image `ir` / `wv` / `tc` (kB) | 24.6 / 12.6 / 13.6 | 20.6 / 14.1 / — |
| read per time (MB) | 4.8 | 12.1 |
| wall per time per worker (s) | 15.1 | 7.7 |
| CPU per time (s) | 2.4 | 1.8 |
| crops without image | 28 % `outside_disk` | 6 % of `wv` `not_in_file` |

**Projection (whole catalogue):** 29,974 times, 201,518 crops, **388,304 images,
6.8 GB**, **0.37 TB read and discarded**, **≈ 1.0 day** with 6 parallel downloads.
Free on Swell `/home`: 884.5 GB (≥ 3 × 6.8 GB; no scratch needed). **All limits hold →
full run started.**

**Full run (in progress):** tmux session `cm05sat` on Swell, started 2026-12-18
13:23 UTC, code at catalogue commit `69774f6` (same code as the PR head; later commits
are docs only). GOES first (≈ 4 h), then GridSat 2017 → 1980 (≈ 19 h). At 13:28 UTC:
40 of 29,974 times, 0 failures.

Watch it (on Swell):

```bash
cd ~/south-atlantic-cyclone-catalogue && conda activate sacat312
python scripts/satellite/make_satellite_images.py progress     # counts, failures, ETA
tail -f /home/danilocs/cm05_tmp/satellite_run.log
tmux attach -t cm05sat                                         # Ctrl-b d to leave
```

When it ends the script writes `data/processed/satellite_index.parquet` (already written
for the sample: 712 rows). If any time failed, rerun the same `run` command: it retries
those and skips the rest.

**Monitor PR (B6, not merged):** <https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/18>
(branch `cm05/sources`): `goes16_abi` and `gridsat_b1` mirrored; `data/SOURCES.md`
regenerated (it was last generated in 2026-08, so the diff also shows registry entries
changed since).

## What failed or is open

- 9 GridSat times in the first sample pass (empty `irwvp`): fixed (`not_in_file`).
- The ETA printed early in the run (~50 h) extrapolates the slower GOES times; the
  measured projection is ≈ 1 day.
- Not done (outside this mandate): copying the images and legend to the site / MASTER.
  Size to move: ~7 GB in ~390,000 files.

## PRs

| Repository | PR | Branch | Content |
|---|---|---|---|
| catalogue | [#7](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/7) | `cm05/phases-results` | Part A results (docs only) |
| catalogue | [#5](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/5) | `cm05/satellite` | Part B code, tests, docs, sources, 6 sample images |
| monitor | [#18](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/18) | `cm05/sources` | provenance mirror |
