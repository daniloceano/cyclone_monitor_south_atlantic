# CM-14 — Run 01 report (mandate [MANDATE-01.md](MANDATE-01.md))

Executed by Claude Code on Danilo's Mac, Swell through ssh with key. No CDS key used; nothing
published. Times in UTC.

## Part A — 2026-12-23: stopped before the run, two decisions needed

**The run (step 5) was not started.** No store was downloaded, only samples.

1. **Wind: a dataset already on Swell can replace the download** (step 0), so `wind025` was not
   downloaded or sampled.
2. **Waves and sea temperature: the time gate failed** (step 4): 111 h projected with the
   sample's 1 connection, limit 72 h. With the 2 connections of the run, waves alone project
   61 h, and the total would be at most about 70 h.

### Step 0 — ERA5 already in `/p1-sto-swell/danilocs` (read only)

Headers read from the first, middle and last file of each group.

| Dataset | Size | Content | Can replace? |
|---|---|---|---|
| `ERA5_data_POM_init/era5_hourly_data_historical/` | 3,096 files, 4.1 TB | `u10`, `v10`, `msl`; global, 0.25°, hourly, 1940-01 to 2025-12, one file per month and variable | **Wind: yes.** Waves, sea temperature: no (absent) |
| `ERA5_data_POM_init/era5_hourly_data/` | 12 variables, 72 files each | wind, pressure, heat fluxes, radiation, rain, 2 m temperature and dewpoint; global, 0.25°, hourly, 2013–2018 | No: period |
| `ERA5_data_POM_init/era5_atlantic_processed/` | 552 files, 1.4 GB | `msl`, `u10`, `v10`; 1°, daily at 12 UTC, 1980–2025, 60° S – 70° N | No: grid, time step, domain |
| `ERA5_data_POM_init/era5_hourly_data_regridded/` | 12 files, 42 GB | `u10`, `v10`, `msl`; 0.25° × 0.30°, 1993 only | No: period, grid |
| `ERA5_data_POM_init/era5_monthly_data/` | 768 files, 1.4 GB | monthly `msl`, `u10`, `v10`, 1940–1961 | No: monthly |
| `ERA5_surface_wind_data_Brazil/` | 365 files, 95 GB | `u10`, `v10`, `u100`, `v100`; 0.25°, hourly, 1990–2020, 38° S – 10° N, 79–29° W; no README | No: period, domain |
| `ERA5_surface_data_South_America/` | 1,489 files, 15 GB | `msl` (62–25° S, 70° W – 0°), rain and evaporation over 2° × 2°, 1990–2020 (Atlas Vivo AV-12) | No: variables, period, domain |

**The wind candidate against the mandate's conditions**

| Condition | Found |
|---|---|
| Variable | `u10` and `v10`, not the speed itself; speed = √(u² + v²) |
| 0.25°, 6 h or finer | 0.25° (721 × 1440), hourly |
| Domain | global |
| All of 1979–2020 | 504 of 504 monthly files for each of `u10` and `v10`; 2021-01 also there, which covers the store's end |
| Known origin | CDS `reanalysis-era5-single-levels`; README and download script in the folder (`download_era_input_pom/download_era5_historical_simple.py`), ECMWF in the file attributes |

Not checked: every file was seen by name and size only (1.36 to 1.54 GB each), and only three
per variable were opened. The equality of speed and √(u² + v²) in `docs/ocean-fields.md` was
measured inside the public copy, not between it and these CDS files.

Reading the region from one file took about 2 s, for 1 or for 8 times (files are stored in blocks
of 124 times). The whole period would then take a few hours in one process: an estimate, not a
measurement. `make_ocean_fields.py` cannot read these files yet; it needs a local reader and a
provenance entry in the catalogue. It would avoid 123 GB of download.

### Step 1 — Storage

| Check | Result |
|---|---|
| Space in `/p1-sto-swell` | 319 TB free of 400 TB (≥ 40 GB needed) |
| Writing 2,000 files of 60 kB | **41 files/s** (≥ 20 needed) |
| Reading them back | 3,643 files/s, all identical; probably helped by a cache |
| Range (`plan` without `--processed`) | 1979-01-01 to 2021-01-07, as expected |

The test folder was removed. `$OUT` did not exist before and was created.

### Step 2 — Clone

`2438284` → `b40b8b0` (PR #21 included). CM-10's checks (`make_satellite_values.py`) were running
from this clone; the pull changed no satellite file. `tests/test_ocean_fields.py`: 14 passed.

### Step 3 — LEC rate before

**15.9 times per minute** over the hour to 00:45 (72 MB/s, 64 connections). At 00:52, after the
samples: 16.1 over the last hour and 17.0 over the last 10 minutes, so no slowdown was seen.

### Step 4 — Samples (24 times over the period, `--max-mb-s 8`)

| | `sst`, 1 connection | `waves`, 1 connection | `waves`, 2 connections (extra) |
|---|---|---|---|
| Times read | 24 | 24 | 21 new |
| Read per time | 0.96 MB | 3.62 MB | 3.60 MB |
| Rate | 0.5 MB/s | 0.6 MB/s | 1.0 MB/s |
| Kept per time | 69.9 kB | 44.1 kB | 43.8 kB |
| Clipped | 0 | 0 | 0 |
| `verify` | pass | pass | pass |
| Projected read | 14.8 GB | 221.9 GB | 221.1 GB |
| Projected store | 1.07 GB | 2.71 GB | 2.69 GB |
| **Projected time** | **8.5 h** | **102.6 h** | **61.3 h** |

| Gate | Result |
|---|---|
| `verify.pass` true, `clipped` 0 | yes |
| ≤ 20 GB kept | yes (3.8 GB) |
| ≤ 72 h | **no: 111 h** |

The third column is an extra measurement, to see the effect of the run's own `--conns 2`. The
8 MB/s limit was never reached: one connection delivers about 1 MB/s, and a request for 1.2 MB
took 1.3 to 1.6 s. Swell was loaded (≈ 111 on 112 cores) and CM-10's checks were downloading at
the same time, so the rate may differ later.

### Steps 5 and 6

Not done.

### Decisions needed

1. **Wind:** make `wind025` from the files on Swell (new code and provenance entry), or download
   it as planned (123 GB)?
2. **Waves and sea temperature:** accept the time measured with 2 connections (up to about 70 h),
   or allow more connections? The LEC already uses 64; the effect of more than 2 was not measured.

### Paths

- Samples: `/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue/processed/ocean_sample/`
  (4.4 MB, kept).
- Logs: `/home/danilocs/cm14_tmp/` (`plan.txt`, `sample_*.log`, `sample_waves_conns1.json`).

## Part B

Not started.
