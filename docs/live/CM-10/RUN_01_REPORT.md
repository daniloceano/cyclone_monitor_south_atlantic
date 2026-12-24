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

## Part B — 2026-12-23 (UTC)

### 1. Run summary

- tmux `cm10val` finished with `EXIT=0`; last `progress` update 2026-12-22T14:49:49Z.
- **29,974 / 29,974 times done, 0 failed** (`satellite_values_work/failed.jsonl` empty; no
  retry needed).
- 366,763 value files, **20.56 GB** (20,555,620,554 bytes); 325.7 GB read from the NOAA
  archives on AWS and discarded; run time 72,961 s = **20 h 16 min** with 3 workers (CM-06
  kept running the whole time).

| Source / product / status | Rows | GB |
|---|---:|---:|
| goes16 ir ok | 10,957 | 1.133 |
| goes16 ir outside_disk / missing_scan / no_data | 4,476 / 61 / 3 | — |
| goes16 wv ok | 10,957 | 0.611 |
| goes16 wv outside_disk / missing_scan / no_data | 4,476 / 61 / 3 | — |
| gridsat_b1 ir ok | 180,216 | 11.393 |
| gridsat_b1 ir no_data / missing_file | 5,759 / 46 | — |
| gridsat_b1 wv ok | 164,633 | 7.419 |
| gridsat_b1 wv not_in_file / no_data / missing_file | 15,761 / 5,581 / 46 | — |

Index: 403,036 rows (same as the CM-05 `ir` + `wv` rows).

### 2. Checks

- `index`: written, 403,036 rows.
- `check`: **`"pass": true`**. `files_ok` 366,763 = files on disk, 0 missing, 0 size
  mismatch. **Status differences with CM-05: 5, all of one kind** (CM-05 `ok` → now
  `no_data`), all GridSat, same archive file in both runs:
  19800516 1980-08-04 12 ir, 19800818 1980-12-16 00 ir, 19820463 1982-07-24 00 wv,
  19850249 1985-04-27 12 wv, 19950111 1995-02-23 00 wv. **Explanation:** the five CM-05
  WebP images (3–11 kB) were opened and contain no satellite pixel at all — fully
  transparent, only coastlines and grid lines — so the new `no_data` is the correct status
  and those 5 CM-05 rows were `ok` for empty images. Both codes use the same rule (no finite
  value in the crop → `no_data`); the cause of the CM-05 rows was not investigated further
  (it does not affect the values).
- `verify --n-verify 60`: **`"pass": true`** — 60/60 crops with the same no-data mask,
  max error 0.3248 K (limit 0.3248 K), GOES and GridSat, ir and wv.
- Legend: `products` still identical to the copy taken before Part A; only `encoding` added.
- **Clipping (to note, not a failure):** 6,997,829 pixels in 5,808 crops are outside −110 to
  +55 °C and are saturated at the range ends — all GridSat (4,383 ir crops, 1,425 wv),
  none in GOES. Observed source range −219.9 to +80.9 °C; 42 crops have a minimum below
  −150 °C (29 ir, 13 wv), which looks like GridSat artefacts rather than real cloud tops.
  Encoding as designed (F1); whether such crops deserve a flag is a question for the child.
- `data/processed/MANIFEST_values.sha256.txt` (Swell):
  - `634e08bb627d5fe6b3bcaaee6f8afebd8778e5f23e5a7f9e9bcfee978239a37b  satellite_values_index.parquet`
  - `da277616da553f8b766060c1292124a37e28629e9472c94ccbb9512c171f30cf  satellite_legend.json`
  - `9eaaab486104de03d264f0f57ad7b6b1a494d144f9873f6e1a4becc6956f9b76  satellite_values_checks.json`

Logs: `/home/danilocs/cm10_tmp/partB/checks.txt`.

### 3. Site data on Swell

- Site clone `/home/danilocs/cyclone_monitor_site_repo/` on `main` at `9b2f0fa` (includes
  PR #25, #31, #33); env `sacat312`.
- `OUT=/home/danilocs/cyclone_monitor_site_data/2026-12-23-cm10`, built with the mandate's
  two commands: **both exit 0** (logs `/home/danilocs/cm10_tmp/partB/build.log`,
  `basins.log`). `build_log.json`: `problems` and `warnings` empty. The stdout log has only
  the NumPy `DeprecationWarning` (generic timedelta unit) that the CM-05 build also had.
- `build_log.json` counts:

| Check | Value | Expected |
|---|---:|---|
| `satellite.value_files` | 366,763 (ir 191,173, wv 175,590)¹ | `ok` rows of `satellite_values_index.parquet` = 366,763 ✓ |
| `satellite.value_bytes` | 20,555,620,554 | = run ✓ |
| `satellite.images` | 372,268 (ir 191,175, wv 175,593, tc 5,500) | `ok` rows of the CM-05 index (same as `2026-12-20-cm05`) ✓ |
| `counts` (tracks 25,508, points 2,468,485, …) | identical to `2026-12-20-cm05` | ✓ |

¹ ir 191,173 = 10,957 + 180,216; wv 175,590 = 10,957 + 164,633 (the 5 `no_data` above
explain the 2 + 3 fewer than the images).
- `$OUT/MANIFEST.sha256.txt`: 739,166 files (all of `data/`).

### 4. Mac copy and preview

- Mac before the copy: **17.87 GB free**. The mandate's selection (everything outside the
  satellite folders + images and values of 1997, 2018, 2019, 2020) is 3.52 GB, which would
  have left 14.35 GB, under the mandate's 15 GB floor. **Safest option taken (child's
  autonomy rule, reversible): only 2019 and 1997** — the years every screenshot needs, the
  same cut CM-11 made — **2.08 GB, 37,385 files**, plus one 1980 value crop (60 kB) that
  the smoke test opens (first crop of the first year). After the copy: 15.4 GB free.
- Destination: `~/cm10_site_data/2026-12-23-cm10/data/` (outside Danilo's clone).
- Transfer: tar streamed over ssh in 6 parallel connections, **no parts stored** (the
  CM-05 part files would have needed twice the space). One stream (1997 ir) ended early;
  the 6,175 missing files were re-streamed. **All 37,385 + 1 files match the Swell
  manifest (sha256)**. Nothing to delete afterwards (no parts); lists and logs in
  `~/cm10_site_data/_transfer/`.
- Preview: temporary copy of `site/` (at `917e637`, which differs from `9b2f0fa` only in
  `docs/live/`) in the session scratch folder; `public/data` and, after the build, `out/data`
  hard-linked to the copy (as in CM-05).

| Step | Result |
|---|---|
| `npm ci` | ok (401 packages) |
| `npm run lint` | no issues |
| `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build` | exit 0 (`/` 24.1 kB, `/about` 6.43 kB, shared JS 104 kB) |
| `BASE_PATH=/monitor npm run test:smoke` | **8 / 8** (the satellite-values check needed the 1980 crop above; without it 7/8, a consequence of the partial copy) |

- **Served at http://localhost:8765/monitor/** (`python3 -m http.server 8765 --bind
  127.0.0.1`, PID 68492, on a `monitor` link to `out/`); runs until the Mac restarts or
  the process is stopped. Only 2019 and 1997 have satellite images and values; other
  years show no satellite image. The only 404s are `/favicon.ico` (server root) and
  `data/era5/meta.json` (this build has no ERA5; CM-11 adds it).
- Mac now: 14.8 GB free (the copy plus `node_modules` and the build cache).

### 5. Screenshots

Headless Chrome 1440×900 (Playwright, system Chrome), WebP, all < 130 kB, in
[`screens/`](screens/):

| File | What |
|---|---|
| [`10_goes_ir_cursor`](screens/10_goes_ir_cursor.webp) | 20190192, 2019-03-25 12 UTC, Infrared, pointer on the cold top: **−80.8 °C (192.4 K)** = value of that crop pixel |
| [`11_goes_ir_greyscale`](screens/11_goes_ir_greyscale.webp) | same, Colours = Greyscale: same readout, −80.8 °C |
| [`12_goes_wv`](screens/12_goes_wv.webp) | same, Water vapour: −80.1 °C = crop value |
| [`13_goes_tc`](screens/13_goes_tc.webp) | same, True colour (WebP image as before) |
| [`14_gridsat_ir_1997`](screens/14_gridsat_ir_1997.webp) | 19970700, 1997-10-29 12 UTC, GridSat Infrared: −84.0 °C (coldest pixel of the 7×7 around the aimed pixel; one crop pixel is 0.67 screen px at this zoom) |
| [`15_about_sources`](screens/15_about_sources.webp) | About: "Satellite 2018–2020" (GOES-16 ABI) and "Satellite 1980–2017" (GridSat-B1) entries |

Checks made while taking them: the value under the pointer is the same in every colour map
(Enhanced / Greyscale / Enhanced), and the site's crop box equals the box of the values
index (centre = track position at the image time). In headless Chrome the last of a series
of quick pointer moves was sometimes not delivered, so the label showed a value from a few
pixels earlier. An extra settle move fixed it. This is a test-harness effect, not a site
issue.

Observations for the child (no action taken): the satellite sources sit in the About
group titled "Lifecycle phases and underlying reanalysis", whose title does not mention
satellites; "Zoom to image" did not change the zoom for the 1997 crop (the map was
already at that zoom).

### 6. Sizes for publishing (`$OUT/data`, apparent sizes)

| Part | Files | Bytes |
|---|---:|---:|
| Value crops `satellite_values/**/*.u8.gz` | 366,763 | 20,555,620,554 (20.6 GB) |
| WebP images `satellite/**/*.webp` | 372,268 | 6,913,435,314 (6.9 GB) |
| JSON and others | 135 | 622,424,382 (0.6 GB) |
| **Total** | **739,166** | **28,091,480,250 (28.1 GB)** |

On MASTER the CM-05 images are already published, so the new upload is the value crops
plus the changed JSON (≈ 21.2 GB) if they are synced into the existing tree; MASTER was not
contacted.

### What failed

Nothing blocking. Deviations: the Mac copy was reduced to 2019 and 1997 (space floor); one
transfer stream was cut and resumed; 1 extra value crop (1980) copied for the smoke test.

**CM-10 Part B is done: CM-11 can proceed** (its Part B step 3, the single site-data build
with satellite values + ERA5 for the joint preview).
