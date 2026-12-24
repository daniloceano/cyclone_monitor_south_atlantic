# CM-11 — ERA5 fields on the site: handoff

Child conversation, 2026-12-23. Status: **closed (2026-12-23): joint preview of CM-10 +
CM-11 + CM-12 accepted by Danilo** (decision card, "Aceito, pode publicar"). Publication on
MASTER is the **joint mandate written by CM-12** from Swell build `2026-12-23-cm11`
(≈ 47.6 GB to send; MASTER space checked first).

## What the front delivered

1. **One regional ERA5 store, not a crop per cyclone.** Public ARCO-ERA5 on Google Cloud
   (no CDS key), the 0.703° 6-hourly store (WeatherBench 2 conservative regrid): ≈ 1 TB to
   read instead of 7–15 TB for 0.25°. Band 90° S – 20° N, all longitudes, 1979-01-01 →
   2021-01-07, 8 fields (msl, u10, v10, z500, u500, v500, u250, v250), int16 + row
   differences + gzip (`i16-delta-gzip/1`). **61,389 times, 491,112 files, 26.45 GB** on
   Swell (`/home/danilocs/south-atlantic-cyclone-catalogue/data/processed/era5/`), run
   29 h 10 min with 1 connection, 0 failures; `check` and `verify` pass (error = step / 2).
   Catalogue PR #9, `docs/era5.md`; provenance `era5_arco_wb2_512x256` / site `era5_fields`.
2. **Site.** With a cyclone open: Off / Surface (pressure every 4 hPa + 10 m wind) / 500 hPa
   (height every 6 dam + wind) / 250 hPa (jets); banded wind colours (CM-09 palette),
   contour labels, arrows, value under the cursor; follows the timeline (nearest 6-hourly
   time); only that cyclone's files are fetched (≈ 1–2 MB per field). Site PR #26;
   builder `--era5`; About source and WeatherBench 2 reference.
3. **Measured cost of 0.7°** (vs 0.25°): central pressure 0.25 hPa shallower (median),
   10 m wind maximum 3 % lower (median). For context only; catalogue intensities unchanged.

Reports: [RUN_01_REPORT.md](RUN_01_REPORT.md); tasks and small decisions: [TASKS.md](TASKS.md);
screens: [screens/](screens/).

## What did not work / lessons

- Every ARCO chunk is global, so a browser read of ARCO is impossible in practice (GBs per
  cyclone, no CORS); the region we keep does not change the read cost, the store does.
- Swell was heavily loaded (≈ 100–108 of 112 cores, CM-06 and others): 1 connection gave
  ≈ 9.8 MB/s; `verify` fell to ≈ 2 MB/s.
- The Mac disk is the limit for previews: reuse earlier copies by hard links.

## Left open (for the queue)

- Joint publication on MASTER (CM-12's mandate).
- IDEAS I-22: more ERA5 fields (cheap; Danilo chooses which).
- Mac: preview folders `~/cm10_site_data/`, `~/cm11_site_data/` and servers on 8765/8766 can
  go after the publication; Danilo decides.
