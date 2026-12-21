# CM-10 — Run 01 report (mandate [MANDATE-01.md](MANDATE-01.md))

Executed by Claude Code on Danilo's Mac, through ssh to Swell.

## Part A — 2026-12-21

### Swell state

- `/home` (`/dev/md0p4`, holds the catalogue clone's `data/processed/`): 1.3 T, 552 G used,
  **685 G free** (≥ 80 GB required) — ok.
- **CM-06 running:** the LEC pilot (`scripts.lec_climatology_rerun.pipeline pilot`, run root
  `/p1-swell/danilocs/lec_catalogue_v1`, 5 download workers) and an MPAS run (90 MPI ranks)
  were active; load average ≈ 101 on 112 cores. As the mandate says, sample and full run use
  **`--workers 3`** (not 6). No CM-06 job was touched. A `cm11era5` tmux session (CM-11) was
  also present; not touched.

### Catalogue clone

- `/home/danilocs/south-atlantic-cyclone-catalogue/` on `main`, `git pull` → `2438284`
  (includes PR #8 `f8cd742`, and CM-11 PR #9).
- `pytest -q tests/test_satellite_values.py tests/test_satellite.py` (env `sacat312`):
  **28 passed**.
- `satellite_legend.json`: copy before the run at `/home/danilocs/cm10_tmp/satellite_legend_before.json`
  (sha256 `17c36998…30dce0d`). After: `products` **identical**, only the `encoding` block
  added (`ir`, `wv`: `u8-gzip/1`, 512 × 512, nodata 0, −110 to +55 °C, step 0.649606 K).
- CM-05 `satellite_index.parquet` only read (sha256 `1a7e4aeab392…a8add`); `satellite/`
  not touched.

### Sample (40 CM-05 sample cyclones, 309 times)

`make_satellite_values.py sample --workers 3 --conns 1`: 309/309 times, **0 failed**, 523
files, 33.7 MB written, 2.23 GB read from the archives, 870 s. Log
`/home/danilocs/cm10_tmp/values_sample.log`; summary
`data/processed/satellite_values_sample_work/sample_run.json`.

| Source / product | Files | Mean size (kB) | CM-05 WebP (kB) | Ratio | Clipped px | Min °C | Max °C |
|---|---:|---:|---:|---:|---:|---:|---:|
| goes16 / ir | 122 | 99.0 | 24.6 | 4.02 | 0 | −87.37 | 38.26 |
| goes16 / wv | 122 | 55.7 | 12.6 | 4.42 | 0 | −86.29 | −4.80 |
| gridsat_b1 / ir | 144 | 61.8 | 20.6 | 3.00 | 5 | −110.42 | 67.49 |
| gridsat_b1 / wv | 135 | 43.8 | 14.1 | 3.10 | 20 | −113.96 | 5.55 |

Min/max are of the source data before encoding; the 25 clipped pixels (GridSat only, out of
the −110 to +55 °C range) are saturated at the range ends.

`index` (sample): 628 rows — goes16 ir/wv 122 ok + 48 `outside_disk` each; gridsat ir 144
ok; gridsat wv 135 ok + 9 `not_in_file` (same pattern as CM-05).

`verify --n-verify 20`: **pass** — 20/20 crops with the same no-data mask, max error
**0.3248 K** (limit 0.3248 K), mean ≈ 0.162 K; GOES and GridSat, ir and wv.

### Gate

| Check | Result |
|---|---|
| `verify` passes | yes (0.3248 K, same masks) |
| Projection (CM-05 `ok` counts × sample means) ≤ 40 GB | **20.0 GB** — goes16 ir 10,957 × 99.0 kB = 1.08 GB; goes16 wv 10,957 × 55.7 kB = 0.61 GB; gridsat ir 180,218 × 61.8 kB = 11.14 GB; gridsat wv 164,636 × 43.8 kB = 7.21 GB (366,768 files) |

**Gate passed.** (Lower than the 26 GB of F1, which was measured on fewer, GOES-heavier crops.)

### Full run — started

- tmux session **`cm10val`** on Swell, started 2026-12-21 18:33 UTC:
  `python scripts/satellite/make_satellite_values.py run --workers 3 --conns 1`,
  log `/home/danilocs/cm10_tmp/values_run.log` (ends with `EXIT=<code>`).
- 29,974 times to do (2,205 GOES-16, 27,769 GridSat-B1).
- First `progress` line:
  `{"times_total": 29974, "times_done_before": 0, "times_done": 10, "failed": 0, "files": 60, "file_bytes": 6230553, "download_bytes": 69398132, "clipped_pixels": 0, "elapsed_s": 56, "updated_utc": "2026-12-21T18:34:45+00:00", "last_time": "2018-01-06 12 goes16", "eta_h": 46.8}`
- At 18:40 UTC: 60 times, 0 failed, script ETA 54 h. That ETA extrapolates the GOES rate
  (≈ 6.5 s per time, full-disk files); GOES is processed first and is only 7 % of the times.
  The sample's mixed rate (2.8 s per time with 3 workers) gives ≈ 23 h. **Projected end:
  2026-12-22, late afternoon to night (UTC)**, later if CM-06 keeps Swell loaded; the upper
  bound is the script's 54 h (2026-12-24 morning).
- If CM-06 finishes first, the run can be restarted with `--workers 6` (it resumes).

### What failed

Nothing.

## Part B

Not done yet: run "execute the mandate CM-10/01" again after the run ends.
