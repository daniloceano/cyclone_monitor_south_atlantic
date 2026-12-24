# CM-11 — ERA5 fields on the site

Opened 2026-12-21 with Danilo's authorisation ([DECISIONS.md](../DECISIONS.md)); opening
prompt from the mother conversation. Rules: [AGENTS.md](../../../AGENTS.md) (autonomy rule
of 2026-12-15). No interview: nothing scientific or of taste needed Danilo before the
visual acceptance. Background: [IDEAS.md](../IDEAS.md) I-21.

**Goal:** when a user opens a cyclone, the site shows ERA5 fields around it, fetching only
that cyclone's times, without a crop per cyclone, so that adding fields later is cheap.

**Sharing Swell:** CM-06 (LEC) has priority and uses all of Danilo's CDS keys. This front
uses **no CDS key** (public ARCO-ERA5 copy on Google Cloud) and keeps its Swell run small
(few connections, one process). CM-10 (satellite as data) also edits the cyclone map: this
front adds its own component and control and touches the shared map file only to mount it.

**Out of scope:** LEC (CM-06), satellite (CM-10), CPS (CM-07), explosive cyclones (CM-08).
Fields beyond the initial ones go to `IDEAS.md`.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Measure the source and choose store, resolution and packing | done 2026-12-21 (in the cloud) | F1. The throughput Swell → Google is still to be measured (mandate 01, part A). |
| T2 — Catalogue code: build the regional store (run, check, verify), provenance | done 2026-12-21 | Catalogue PR [#9](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/9) (merged after CI): `scripts/era5/make_era5_fields.py`, `docs/era5.md`, registry `era5_arco_wb2_512x256`. Tested in the cloud on June 2019 (120 times): 25 MB/s with 2 connections, `check` and `verify` pass. |
| T3 — Site: field selector, map synced with the timeline, value under the cursor, legend | done 2026-12-21 | Site PR [#26](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/26) (merged after CI, lint, static build, smoke 6/6 and a look in headless Chromium with real June 2019 fields: [screens/](screens/)). Control top-left: Off / Surface / 500 hPa / 250 hPa; colours, lines, arrows, opacity; value under the cursor. Site build `--era5`. Provenance `era5_fields`, About. CM-10's satellite component not touched. |
| T4 — Mandate 01 (Swell): measure throughput, full run, checks, site data, Mac preview | done 2026-12-23 (Part A, Part B 1–6) | [MANDATE-01.md](MANDATE-01.md): Part A (sample, gate, start the run), Part B (checks, site data with satellite + ERA5, partial Mac preview). Part A ([RUN_01_REPORT.md](RUN_01_REPORT.md)): 681 GB free, tests pass, sample ≈ 9.3 MB/s with `--conns 1` (CM-06 running, load high), gate passed (store 26.4 GB, 35.1 h, nothing clipped, verify pass); run started 18:18Z in tmux `cm11era5`, end expected 22 Dec 18:00Z – 23 Dec 05:30Z. Part B: run finished 2026-12-22T23:28Z in 29 h 10 min, 7,675 groups, 0 failed, 491,112 field files, 26.45 GB; `check` (2,000 decoded) and `verify` (30 groups) pass; `MANIFEST_era5.sha256.txt` written. Stopped before step 3: amendment condition (a) not met (CM-10's run seems finished on Swell but its Part B has not been done and its values are unchecked); (b) met (PRs #31, #33 merged). Steps 3–6 (Amendment 2, 2026-12-23): build `2026-12-23-cm11` on Swell exit 0, ERA5 491,112 = 8 × 61,389, satellite and track counts identical to `2026-12-23-cm10`, manifest 1,230,279 files; Mac tree hard-linked from CM-10's copy + 1.28 GB new (60,747 files sha256-verified); lint ok, build ok, smoke 8/8; preview http://localhost:8766/monitor/; screenshots 10–15 (15 = Catarina in the gallery); new for MASTER vs CM-10 build 26.5 GB. |
| T5 — Danilo's visual acceptance, MASTER space check, publication | accepted 2026-12-23 | Joint preview CM-10 + CM-11 + CM-12 accepted (decision card). Publication on MASTER: one joint mandate written by CM-12 from build `2026-12-23-cm11` (MASTER space checked first). |

## Findings

### F1 — Source, resolution and size (measured in the cloud, 2026-12-21)

The public ARCO-ERA5 bucket (`gs://gcp-public-data-arco-era5`, read over plain HTTPS from
`storage.googleapis.com`, no key) holds several Zarr stores. Every chunk is **global**, so
the cost is set by how many bytes a chunk holds, not by the region we keep.

| Store | Grid | Chunk | Read per 6-hourly time (msl, u10, v10, z/u/v with 13 levels) | 1979-01-01 → 2021-01-07 |
|---|---|---|---|---|
| `ar/full_37-1h-0p25deg-chunk-1.zarr-v3` | 0.25°, hourly | 1 h, 37 levels | ≈ 250 MB | ≈ 15 TB |
| `ar/1959-2022-6h-1440x721.zarr` | 0.25°, 6-hourly | 1 time, 13 levels | ≈ 118 MB (z 28.9 MB, msl 2.2, u10 3.3) | ≈ 7.3 TB |
| `ar/1959-2022-6h-512x256_equiangular_conservative.zarr` | **0.703°**, 6-hourly, conservative (area-weighted) regrid of ERA5 0.25° (WeatherBench 2) | **8 times**, 13 levels | **≈ 16.7 MB** (134 MB per 8 times) | **≈ 1.03 TB** |

Download from the cloud container: 7–23 MB/s per connection. **Chosen: the 0.703° store**
(seven times less to read; no further interpolation by us). Cost of the coarser grid,
measured on 8 times of June 2019 against the 0.25° store:

- central pressure of 183 cyclone minima (20–70° S, < 995 hPa): 0.703° is **shallower by
  0.25 hPa (median)**, 0.74 hPa (90th percentile), 2.6 hPa at most;
- maximum 10 m wind in 10° boxes (255 boxes > 15 m/s): **0.5 m/s lower (median, 3 %)**,
  1.4 m/s (90th percentile), 6.6 m/s at most.

Good enough to see the cyclone's structure; the site says the fields are ERA5 at 0.7°,
area-averaged, and does not replace the catalogue's own intensity values.

**Domain:** catalogue tracks reach every longitude (0–360°) and 86.5° S to 6.7° S (catalogue
build report), so the store keeps the **whole band 90° S – 20° N, all longitudes** (512 ×
157 points): no "outside the domain" case, no cut through a cyclone.

**Packing:** each field and time is one file of 16-bit integers, `value = offset + step ×
n`, differenced along each row and gzip-compressed (the browser inflates and undoes the
difference). Steps: pressure 0.1 hPa, geopotential height 1 m, wind 0.1 m/s (error ≤ half a
step). Measured on the same sample, per time: msl 42 kB, u10/v10 59 kB each, z500 32 kB,
u/v 500 and 250 ≈ 61 kB each — **≈ 440 kB per time for the 8 fields, ≈ 27 GB in total**
(61,000 times). A cyclone of 4 days needs ≈ 1–2 MB per field shown. Adding a field later
costs ≈ 2–4 GB of storage and, when it is in a store chunk already read, no extra read.

**Initial fields:** mean sea level pressure, 10 m wind (u, v), 500 hPa geopotential height
and wind, 250 hPa wind. Units as ERA5 except: pressure in hPa (Pa / 100) and geopotential
height in m (z / 9.80665).

## Small decisions taken by the child (reversible)

- 2026-12-21: site display. Wind speed in 9 discrete bands of the CM-09 wind palette
  (surface from 10 m/s by 5; 500 hPa from 20 by 10; 250 hPa from 30 by 10, jets);
  pressure contours every 4 hPa (1000 hPa thick), 500 hPa height every 6 dam (564 dam
  thick); arrows point where the wind blows to. Window = whole track + 15°, fixed while
  the cyclone is open. Default: Off (the satellite image is shown first); the choice is
  kept between cyclones. Nearest 6-hourly time to the selected timestep (≤ 3 h, noted).

- 2026-12-21: 0.703° conservative store (F1) instead of 0.25° (7× the read) — the
  opening prompt left the resolution to the child after measuring.
- 2026-12-21: whole band 90° S – 20° N instead of a South Atlantic box (tracks leave it).
- 2026-12-21: one small binary file per field and time (same pattern as the satellite
  values of CM-10) rather than Zarr in the browser: no extra library, no codec to port.
