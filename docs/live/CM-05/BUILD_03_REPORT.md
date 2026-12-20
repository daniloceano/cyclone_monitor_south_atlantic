# CM-05 — Build 03 report (mandate 03)

Claude Code on Danilo's Mac, 2026-12-20. Mandate: [MANDATE-03.md](MANDATE-03.md).
Swell through the usual key route. **Not used:** MASTER (nothing published), the web
machine, the download machine, the MASTER entry-point menu. Nothing was written to
Danilo's usual clone's `site/public/data`. No catalogue data, phases, images or values
were changed.

**Result: all acceptance criteria met.** Site data built on Swell, all of it (3a + 3b)
copied to the Mac and verified, preview with the full data served at
**http://localhost:8765/monitor/**.

(First attempt, 2026-12-18 14:23 UTC: the satellite run was still going, 490 / 29,974
times, so the mandate stopped at its first check as instructed.)

## Satellite run (finished)

tmux `cm05sat` on Swell, catalogue code `69774f6`. Started 2026-12-18 13:23 UTC,
last time done 2026-12-19 12:20 UTC (**82,595 s ≈ 22.9 h**), index written 12:22 UTC.
**29,974 / 29,974 times, 0 failed times**, 0 failure lines in the index parts.
**0.34 TB read** (339.1 GB of HDF5 chunks, read and discarded).
`data/processed/satellite/`: **372,268 images, 6.91 GB** (371,684 from the full run +
584 from the sample, same paths).

`satellite_index.parquet`: 410,812 rows, 24,933 tracks, 201,518 crop times.

| Source | Product | Status | Rows | MB |
|---|---|---|---:|---:|
| goes16 | ir | ok | 10,957 | 254.0 |
| | | outside_disk | 4,476 | — |
| | | missing_scan | 61 | — |
| | | no_data | 3 | — |
| goes16 | wv | ok | 10,957 | 127.9 |
| | | outside_disk / missing_scan / no_data | 4,476 / 61 / 3 | — |
| goes16 | tc | ok (12 UTC only) | 5,500 | 87.7 |
| | | outside_disk / missing_scan / no_data | 2,233 / 26 / 17 | — |
| gridsat_b1 | ir | ok | 180,218 | 3,672.3 |
| | | no_data | 5,757 | — |
| | | missing_file | 46 | — |
| gridsat_b1 | wv | ok | 164,636 | 2,771.5 |
| | | not_in_file | 15,761 | — |
| | | no_data / missing_file | 5,578 / 46 | — |

The non-`ok` statuses are not run failures. They are recorded reasons: the crop is
beyond 87° view zenith (`outside_disk`), no GOES scan at the nominal hour
(`missing_scan`), the crop is all fill (`no_data`), no GridSat file for that time
(`missing_file`), or no water-vapour channel in the file (`not_in_file`, early years).

## 1. Catalogue clone (Swell)

`/home/danilocs/south-atlantic-cyclone-catalogue/` switched from branch
`cm05/satellite` to `main` and pulled: **`9ab9973`** (PRs #5–#7), clean.
`data/processed/` is git-ignored and was not changed. New file
`data/processed/MANIFEST.sha256.txt`:

| File | sha256 |
|---|---|
| `satellite_index.parquet` | `1a7e4aeab392cb9cb7778b65fe1130bf6f86a9b4c599306b1ddcfd32f21a8add` |
| `satellite_legend.json` | `17c36998b52994fa281af24a55622db72191defc1480a777f5516bd7a30dce0d` |
| `catalogue_phases.parquet` | `8403e1e2ae4a8af4a3747178d964397c1df9bce396e2f36b74884a1a133133cf` |
| `phases_log.json` | `85624c9a08744d4d2346929eee1f5b17db437672a2cb0cac2bee662d1e10d116` |

## 2. Site data (Swell)

Site clone `/home/danilocs/cyclone_monitor_site_repo/` on `main` at **`05988e7`**
(includes #17, #18, #19). Env `sacat312` (pandas 2.3.3, pyarrow 26.0.1, shapely 2.2.0).
Script `$OUT/run_build.sh`, log `$OUT/run.log`.

```text
OUT=/home/danilocs/cyclone_monitor_site_data/2026-12-20-cm05
python scripts/build_site_data_from_catalogue.py --catalogue <cat>/data/processed \
    --satellite <cat>/data/processed --old-data site/public/data --out $OUT/data   → EXIT 0 (4 min)
python scripts/compute_basin_intersections.py --data-dir $OUT/data                → EXIT 0
```

| Check | Value |
|---|---|
| Tracks / points | 25,508 / 2,468,485 |
| `with_phases` (`catalogue_stats.json`) | **25,508 = every cyclone**; `phases_source` "catalogue (CycloPhaser, params-track)" |
| `satellite.images` (`build_log.json`) | **372,268 = `ok` rows of the index** (all hard links, 6,913,435,314 B) |
| Cyclones with satellite images | 24,694 (96.8 %); per product ir 191,175 · wv 175,593 · tc 5,500 |
| Linked with old data (wind 10 m, 100 m, CPS) | 6,059 each |
| `problems` / `warnings` | **none / none** (no phase warning) |
| Log | only a NumPy `DeprecationWarning` (generic timedelta unit, builder line 305) |

`$OUT/MANIFEST.sha256.txt`: 372,403 files, sha256
`a0df4f923c325a6d6daed09b165beb386411e2e4b5207059feddbcf298af8328`.

## 3. Copy to the Mac

Destination: **`~/cm05_site_data/2026-12-20-cm05/`** (`data/` + `MANIFEST.sha256.txt`).
Transfer scripts and logs: `~/cm05_site_data/_transfer/`. Never more than 8 parallel scp
connections, retried with a pause. No connection was refused this time.

Throughput was **much better than in CM-04**: ~1 MB/s on one connection (4 MB test) and
**4–8 MB/s total with 8 connections** (CM-04: ~30 kB/s per connection).

| Step | Content | Size | Time | Verified |
|---|---|---|---|---|
| **3a** | everything outside `satellite/{ir,wv,tc}/` (JSON, details, wind, satellite index and legend) + images of 1997, 2018, 2019, 2020 | 806 MB `tar.gz`, 25 parts × 32 MB | 106 s (**7.6 MB/s**) | every part, the tarball, **37,744 / 37,744 files** against the manifest |
| **3b** | the other 38 image years (1980–2017 without 1997, plus **2021**: 29 images of 2020 cyclones that run into January 2021), one tarball per year | 6.54 GB, 334,659 files | 13:37:44 → 14:01:04 UTC, ≈ 23 min (**≈ 4.7 MB/s**) | each year: parts, tarball, all files against the manifest; `verified=38/38` |

On the Mac: 372,403 files, **the same list as the manifest** (3a + 3b = 37,744 +
334,659). 3b ran detached (`nohup`) and can be resumed: years with a `.verified` marker
are skipped.

The first 3b list missed 2021. It was found from the Swell year list and fetched in a
second pass of the same script. Transfer parts (Mac and Swell, ~16 GB) were deleted
after verification. Only scripts, logs and sha256 lists remain (Swell
`/home/danilocs/g04_scratch/cm05_03/`, 2 MB).

## 4. Preview (Mac)

A temporary copy of the site (`rsync -a --exclude node_modules --exclude public/data
site/`, site at `05988e7`) is in the session scratch folder, not in Danilo's clone.
Data in `public/data/` is hard-linked to `~/cm05_site_data/2026-12-20-cm05/data/`.

| Step | 3a data | Full data |
|---|---|---|
| `npm ci` | ok (401 packages) | — |
| `npm run lint` | no issues | no issues |
| `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build` | exit 0 | **exit 0** (80 s; `/` 16.8 kB, `/about` 12.7 kB, shared JS 104 kB) |
| `BASE_PATH=/monitor npm run test:smoke` | 5 / 5 | **5 / 5** |

**Served at http://localhost:8765/monitor/** (`python3 -m http.server 8765 --bind
127.0.0.1` on a `monitor` link to `out/`). It runs until the Mac restarts or the process
is stopped. Spot checks on the full build return 200 for images of 1985, 2010 and 2021
and for `summary.json`. After the build, `out/data` was swapped for hard links to the
same files (the Mac disk was at 97 %).

## 5. Screenshots

Headless Chrome 1440×900, `pngquant`, all < 500 kB, in [`screens/`](screens/):

| | |
|---|---|
| [01_phases.png](screens/01_phases.png) | 19950464 (July 1995): map points and vorticity timeline coloured by phase, "Lifecycle phases" legend |
| [02_sat_ir_goes.png](screens/02_sat_ir_goes.png) | 20190266, GOES-16, Infrared, timestep 29/04 00 UTC selected, colour bar |
| [03_sat_tc_goes.png](screens/03_sat_tc_goes.png) | 20190266, GOES-16, True colour, 29/04 12 UTC |
| [04_sat_wv_gridsat.png](screens/04_sat_wv_gridsat.png) | 19970326, GridSat-B1, Water vapour, 29/05 12 UTC |
| [05_about_coverage.png](screens/05_about_coverage.png) | About → "Catalogue and Coverage": phases 25,508 (100 %), satellite images 24,694 (96.8 %) |
| [05b_about_sources.png](screens/05b_about_sources.png) | About → data sources: GOES-16 ABI (2018–2020) and GridSat-B1 (1980–2017). A second image because they are not on the same screen as the table |

## 6. Sizes for publishing (MASTER space check, next mandate)

| | Files | Bytes |
|---|---:|---:|
| **Site data, total** (`data/`) | **372,403** | **7,532,835,407** (7.53 GB; `du` 7.8 GB) |
| Images (`satellite/{ir,wv,tc}/*.webp`) | 372,268 | 6,913,435,314 (6.91 GB) |
| JSON and other non-image files | 135 | 619,400,093 (619 MB) |
| …of which satellite index + legend | 42 | 12,274,118 |
| Directories | 95 | |

The site build (`out/`) adds only ~2 MB of pages and JS to this. MASTER was not
connected to.

## Swell paths

| Item | Path |
|---|---|
| Catalogue clone (`main` `9ab9973`) | `/home/danilocs/south-atlantic-cyclone-catalogue/` (+ `data/processed/MANIFEST.sha256.txt`) |
| Satellite run log | `/home/danilocs/cm05_tmp/satellite_run.log` |
| **Site data** | `/home/danilocs/cyclone_monitor_site_data/2026-12-20-cm05/` (`data/`, `MANIFEST.sha256.txt`, `run.log`, `run_build.sh`) |
| Transfer scripts and logs (parts deleted) | `/home/danilocs/g04_scratch/cm05_03/` |

## What failed or is open

- 2026-12-18: the mandate stopped at its first check (satellite run not finished), as
  written.
- `pigz` is not installed on Swell. The first 3a preparation was restarted with `gzip -1`
  (about 40 s in total).
- The first 3b year list left out `2021` (29 images). Fetched in a second pass and
  verified.
- Nothing else failed.
