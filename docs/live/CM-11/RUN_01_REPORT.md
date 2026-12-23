# CM-11 — Run 01 report (mandate [MANDATE-01.md](MANDATE-01.md))

Executed by Claude Code on Danilo's Mac, Swell through ssh with key. No CDS key used;
only the public ARCO-ERA5 bucket (`storage.googleapis.com`) was read. Nothing published
on MASTER. Times in UTC (Swell's clock is UTC).

## Part A — 2026-12-21

### Swell sharing (checked before the sample and before the run)

- Load ≈ 101 on 112 cores (another user's WRF, Danilo's MPAS `atmosphere_model`).
- CM-06 running: `lec_climatology_rerun.pipeline pilot` with 5 download workers
  (run root `/p1-swell/danilocs/lec_catalogue_v1`). CM-10 running: tmux `cm10sample`
  (`make_satellite_values.py sample --workers 3 --conns 1`).
- Because CM-06 is running and the load is high, **`--conns 1`** was used for both the
  sample and the run (mandate rule). The run resumes by itself; it can be restarted later
  with `--conns 2` if Swell is quieter.

### Swell space

`df -h` on `/home` (holds `data/processed/`): 1.3 T size, 556 G used, **681 G free**
(≥ 60 GB needed). OK.

### Code and tests

- Catalogue clone `/home/danilocs/south-atlantic-cyclone-catalogue/` on `main` at
  `2438284` ("CM-11: regional ERA5 store for the site (#9)"), up to date with origin.
- `pip install -e ".[era5]"` in `sacat312`: `numcodecs 0.17.1`, `requests 2.34.2`.
- `pytest -q tests/test_era5_encoding.py`: **13 passed**.

### Plan

`make_era5_fields.py plan`: 1979-01-01T00 → 2021-01-07T00, **61,389 times, 7,675
groups, 491,112 files, read estimate 1.028 TB** — matches the expected values.

### Sample (`sample --n-groups 12 --conns 1`)

Log: `/home/danilocs/cm11_tmp/era5_sample.log` (exit 0). Result:
`data/processed/era5_sample_work/sample_run.json` (2026-12-21T18:17:23Z).

| Quantity | Value |
|---|---|
| Groups | 3652, 4350, 5047, 5745, 6443, 7140, 7838, 8535, 9233, 9931, 10628, 11326 (spread over the range) |
| Read per group | 133.7 MB (8 times) |
| Read rate per group (MB/s) | 8.7, 9.5, 9.4, 9.2, 9.3, 9.2, 8.5, 9.5, 8.9, 9.3, 10.5, 9.3 (mean ≈ 9.3) |
| Seconds per group (mean) | 16.5 |
| kB per time by field | msl 41.1 · u10 57.7 · v10 57.1 · z500 31.7 · u500 58.1 · v500 60.4 · u250 61.1 · v250 63.1 — **total 430.3** |
| Projection | store **26.4 GB**, read **1.026 TB**, run **35.1 h** at the sample rate |
| Clipped values | 0 for every field |
| Observed ranges | msl 926.9 – 1051.2 hPa · u10 −34.4 – 25.8 · v10 −22.4 – 25.7 m/s · z500 4568 – 5965 m · u500 −39.4 – 70.2 · v500 −55.5 – 63.9 · u250 −43.9 – 103.6 · v250 −74.8 – 83.7 m/s |
| `verify` | **pass: true**; 4 groups (3652, 4350, 5047, 5745), 224 files, 0 missing; max abs error equals the quantisation half-step (0.05 for msl/winds, 0.5 m for z500), allowed 0.05 / 0.5 |

### Gate

| Condition | Result |
|---|---|
| `verify.pass` true | yes |
| Nothing clipped | yes (0 everywhere) |
| Projected store ≤ 40 GB | yes (26.4 GB) |
| Projected run ≤ 72 h | yes (35.1 h with 1 connection) |

**Gate passed.**

### Full run

- Started 2026-12-21T18:18:29Z in tmux session **`cm11era5`** on Swell:
  `python scripts/era5/make_era5_fields.py run --conns 1 2>&1 | tee -a /home/danilocs/cm11_tmp/era5_run.log`
- First progress line:
  `progress {"label": "run", "groups": 7675, "done": 1, "left": 7674, "MB_s": 12.1, "eta_hours": 23.51, "last_group": 3652, "last_time": "1978-12-31T00:00:00", "at": "2026-12-21T18:18:42Z"}`
- **Projected end:** between ≈ 2026-12-22T18:00Z (rate of the first group, 23.5 h) and
  ≈ 2026-12-23T05:30Z (sample mean rate, 35.1 h) — i.e. Brasília time between about
  15:00 on 22 Dec and 02:30 on 23 Dec.
- Output: `data/processed/era5/`, work files `data/processed/era5_work/`. Check progress
  with `python scripts/era5/make_era5_fields.py progress`.

### What failed

Nothing.

## Part B — 2026-12-22/23 (steps 1–2 only; stopped at the amendment's condition (a))

### 1. Run summary

| Quantity | Value |
|---|---|
| Groups | **7,675 done, 0 failed** (`era5_work/failed.jsonl` not created; no retry needed) |
| Time range | 1979-01-01T00 → 2021-01-07T00, 61,389 times |
| `era5/` | **491,113 files** (491,112 field files = 8 × 61,389, plus `meta.json`), **26,448,859,736 bytes (26.45 GB)**, years 1979–2021 in each of `msl u10 v10 z500 u500 v500 u250 v250` |
| Mean read rate | 9.8 MB/s (`--conns 1`, from the last `progress` line) |
| Run time | 2026-12-21T18:18:29Z → 2026-12-22T23:28:22Z = **29 h 10 min** (sample projection 35.1 h) |
| Log | `/home/danilocs/cm11_tmp/era5_run.log`; tmux `cm11era5` closed by itself at the end |

Last progress line:
`{"label": "run", "groups": 7675, "done": 7675, "left": 0, "MB_s": 9.8, "eta_hours": 0.0, "last_group": 11326, "last_time": "2021-01-07T00:00:00", "at": "2026-12-22T23:28:22Z"}`

### 2. Checks

Run in tmux `cm11chk`, log `/home/danilocs/cm11_tmp/era5_checks.log`; both exit 0; results
in `data/processed/era5_checks.json` (keys `check`, `verify`, both `pass: true`).

| Check | Result |
|---|---|
| `check` (`--n-decode 2000`) | **pass**: 61,389 times, 491,112 files, 26.45 GB, 2,000 times fully decoded, 0 missing, 0 bad, 0 implausible, 0 clipped in every field, 7,675 groups done (2026-12-22T23:58:43Z) |
| `verify --n-verify 30` | **pass**: 30 random groups (4012 … 10600) re-read from the source, 1,920 files, 0 missing; max abs error = quantisation half-step (0.05 hPa / m s⁻¹; 0.5 m for z500), within the allowed values (2026-12-23T00:32:02Z). Slow (≈ 34 min) because Swell was loaded (≈ 108 on 112 cores) and the read rate fell to ≈ 2 MB/s. |

`data/processed/MANIFEST_era5.sha256.txt`:

```
a1e80df43a8b5a09803ea89a6e4d57ec5fb2f94f60d81b33e4c5a3bd16edaabc  era5/meta.json
89ee079310145140ff3ec85dc7ef2c4dc18729be5530b1779eb3e92fa31e5af0  era5_checks.json
```

### Swell paths

- Store: `/home/danilocs/south-atlantic-cyclone-catalogue/data/processed/era5/`
  (format `i16-delta-gzip/1`, `era5/{field}/{YYYY}/{YYYYMMDDHH}.i16.gz`, grid 157 × 512,
  0.703125°, 20.04° N → 89.65° S).
- Checks and manifest: `.../data/processed/era5_checks.json`, `.../data/processed/MANIFEST_era5.sha256.txt`.
- Work files: `.../data/processed/era5_work/`; sample: `era5_sample/`, `era5_sample_work/`.

### Why steps 3–6 were not done

The mandate's amendment of 2026-12-22 requires, before step 3: (a) CM-10's run finished
**and its Part B done**, with `satellite_values_index.parquet` present and checked; (b) the
site `main` with CM-12's PRs #31 and #33.

- (b) is met: PR #31 merged 2026-12-22T14:31Z, PR #33 merged 2026-12-22T15:59Z.
- (a) is **not met**. On Swell, CM-10's run seems finished: `satellite_values_index.parquet`
  was written 2026-12-22T14:52Z and tmux `cm10val` is gone. But
  [CM-10's report](../CM-10/RUN_01_REPORT.md) still says Part B is not done, and
  `satellite_values_checks.json` is still the sample's (2026-12-21T18:33Z), so the values
  have not been checked. Doing CM-10's Part B is outside this mandate.

**Next:** run "execute the mandate CM-10/01" (its Part B), then "execute the mandate
CM-11/01" again. That execution starts at step 3 (steps 1–2 above are done and must not be
redone).

### What failed

Nothing. Swell was shared throughout with CM-06 (tmux `lec-catalogue`, `lec-arco`); no job
of theirs was touched.

## Part B, steps 3–6 — 2026-12-23 (UTC), under Amendment 2

Both of the amendment's conditions were met: CM-10's Part B was done (build `2026-12-23-cm10`,
see [CM-10's report](../CM-10/RUN_01_REPORT.md)), and site `main` included PRs #31 and #33.
Steps 1–2 were not redone.

### 3. Site data on Swell

- Site clone `/home/danilocs/cyclone_monitor_site_repo/` on `main` at **`b8ee97b`** (after
  `git pull`; includes PR #26, #31, #33 and #37). Env `sacat312`.
- `OUT=/home/danilocs/cyclone_monitor_site_data/2026-12-23-cm11`, built with the mandate's
  two commands (`--catalogue`, `--satellite` and `--era5` all pointing at the catalogue's
  `data/processed`). **Both exit 0** (logs `/home/danilocs/cm11_tmp/partB/build.log`,
  `basins.log`); `build_log.json` has empty `problems` and `warnings`. The stdout log has only
  the NumPy `DeprecationWarning` (generic timedelta unit) that the CM-05 and CM-10 builds also had.
- `build_log.json`, compared with the previous build **`2026-12-23-cm10`**:

| Check | Value | Expected |
|---|---:|---|
| `era5.times` | 61,389 (1979-01-01T00 → 2021-01-07T00) | = `plan` ✓ |
| `era5.files` | 491,112 (all hard links) | 8 × 61,389 = 491,112 ✓ |
| `era5.bytes` | 26,448,856,465 | = store without `meta.json` ✓ |
| `satellite` block (images 372,268, value files 366,763, value bytes 20,555,620,554, …) | identical to `2026-12-23-cm10` | ✓ |
| `counts` (tracks 25,508, points 2,468,485, …) | identical to `2026-12-23-cm10` | ✓ |
| `inputs` hashes | identical to `2026-12-23-cm10` | ✓ |

- `$OUT/data/sources.json` contains `era5_fields` and `notable_navy`, `notable_catarina`,
  `notable_ibtracs` ✓.
- `$OUT/MANIFEST.sha256.txt`: **1,230,279 files** (all of `data/`), sorted by path.
- Against `2026-12-23-cm10`, outside `era5/` only **7 files differ** (18,435,489 bytes) and
  none is missing: `SOURCES.md`, `basin_intersections.json`, `build_log.json`,
  `catalogue_stats.json`, `summary.json`, `summary_south_america.json`, `wind/meta.json`. All
  except `build_log.json` differ only in their "generated" timestamp. `sources.json` is
  unchanged (it already had `era5_fields`).

### 4. Mac copy and preview

- Mac before: 14.0 GB free; the new data is ≈ 1.26 GB, so the 10 GB floor was safe.
- **No duplicate copy:** `~/cm11_site_data/2026-12-23-cm11/data/` was made as **hard links**
  of CM-10's verified copy (`pax -rwl`, the macOS equivalent of `cp -al`; 37,386 files, no
  space used). In the **new** tree only, the 7 changed files were unlinked and then
  replaced. CM-10's folder was not changed: its `summary.json` still has its own inode, and
  its link count fell from 4 to 3. CM-10's 1980 value crop is kept.
- Added from Swell: the 7 JSON + `era5/meta.json` (1 stream), then `era5/{8 fields}/2019/`
  and `era5/{8 fields}/1997/` (8 parallel streams, one per field; tar over ssh, no parts
  stored). **23,368 files, 1,279,508,077 bytes, 508 s, every stream exit 0.**
- **Verification:** all 23,368 new files match the Swell manifest (sha256), and so does the
  **whole new tree, 60,747 files, 0 failures**. Lists and checks are in
  `~/cm11_site_data/_transfer/`.
- Preview: a temporary copy of `site/` at `b8ee97b` (the same commit as the Swell build) in
  the session scratch folder. During the build, `public/data` held hard links of everything
  except the big folders, so Next did not copy 3.3 GB. After the build, `out/data` was
  replaced by a hard-link tree of the full copy. Mac after everything: ≈ 14.0 GB free
  (≥ 10 GB floor ✓).

| Step | Result |
|---|---|
| `npm ci` | ok (401 packages) |
| `npm run lint` | no issues |
| `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build` | ok (`/` 24.1 kB, `/about` 6.43 kB, shared JS 104 kB) |
| `BASE_PATH=/monitor npm run test:smoke` | **8 / 8 pass** (includes the CM-10 satellite-value check and the CM-12 gallery checks) |

- **Served at http://localhost:8766/monitor/** (`python3 -m http.server 8766 --bind
  127.0.0.1`, PID 77330, on a `monitor` link to `out/`). It runs until the Mac restarts or
  the process is stopped. CM-10's server on 8765 (PID 68492) was left running. Only 2019 and
  1997 have satellite images and values (plus the 1980 test crop) and ERA5 fields; other
  years show neither. The screenshot runs got no HTTP error responses.

### 5. Screenshots

Headless Chrome 1440×900 (Playwright, system Chrome), WebP, all ≤ 166 kB, in
[`screens/`](screens/). The pointer is about 1° from the track position, so the position
marker stays visible; the value label is the one the site draws.

| File | What | Readout |
|---|---|---|
| [`10_surface_2019`](screens/10_surface_2019.webp) | 20190612, 2019-09-10 12 UTC (mature, 41.2° S 43.0° W), Surface, zoomed one step on the cyclone | 18.1 m/s from NW · 992.3 hPa |
| [`11_500hpa_2019`](screens/11_500hpa_2019.webp) | same, 500 hPa | 48.4 m/s from NW · 562.7 dam |
| [`12_250hpa_2019`](screens/12_250hpa_2019.webp) | same, 250 hPa (jet) | 64.0 m/s from W |
| [`13_surface_with_satellite_2019`](screens/13_surface_with_satellite_2019.webp) | same time, GOES-16 Infrared (same time as ERA5), Surface with Colours off: isobars and arrows over the image | 18.0 m/s from NW · 992.1 hPa and 8.2 °C (281.4 K) |
| [`14_surface_1997`](screens/14_surface_1997.webp) | 19970361, 1997-06-15 00 UTC (mature, 36.0° S 57.9° W, Río de la Plata), Surface | 6.8 m/s from SW · 990.0 hPa |
| [`15_gallery_catarina_era5`](screens/15_gallery_catarina_era5.webp) | CM-12 gallery, Catarina, 2004-03-27 12 UTC (H1, 972 hPa published), ERA5 0.25° Surface | 3.1 m/s from N · 1008.5 hPa (agrees with the gallery's note that ERA5 gives ≈ 1007 hPa) |

The ERA5 low is where the track puts the cyclone, in both 2019 (984 hPa centre) and 1997
(≈ 990 hPa centre).

### 6. Sizes for publishing (`$OUT/data`, apparent sizes)

| Part | Files | Bytes |
|---|---:|---:|
| ERA5 store `era5/` (with `meta.json`) | 491,113 | 26,448,859,736 (26.4 GB) |
| Satellite value crops `satellite_values/` | 366,763 | 20,555,620,554 (20.6 GB) |
| Satellite WebP images `satellite/**/*.webp` | 372,268 | 6,913,435,314 (6.9 GB) |
| JSON and others | 135 | 622,424,676 (0.6 GB) |
| **Total** | **1,230,279** | **54,540,340,280 (54.5 GB)** |

- **New compared with the CM-10 build:** `era5/` plus the 7 changed JSON =
  491,120 files, **26,467,295,225 bytes (26.5 GB)**.
- For the joint publication (CM-12): MASTER already holds the CM-05 WebP images, so a
  sync into the existing tree uploads ≈ value crops + ERA5 + JSON ≈ **47.6 GB** (≈ 858,000
  files). MASTER was not contacted.

### What failed (steps 3–6)

Nothing. Small deviations: the Mac hard-link tree was made with `pax -rwl` because macOS
`cp` has no `-l`. Two harmless script slips were fixed and rerun: a `comm` comparison
replaced by a path-keyed one, and an ambiguous "Colours" selector.
