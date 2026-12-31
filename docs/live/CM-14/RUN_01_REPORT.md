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

### Decisions needed (settled the same day: Parts A2 and A3 of the mandate)

1. **Wind:** make `wind025` from the files on Swell (new code and provenance entry), or download
   it as planned (123 GB)?
2. **Waves and sea temperature:** accept the time measured with 2 connections (up to about 70 h),
   or allow more connections? The LEC already uses 64; the effect of more than 2 was not measured.

### Paths

- Samples: `/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue/processed/ocean_sample/`
  (4.4 MB, kept).
- Logs: `/home/danilocs/cm14_tmp/` (`plan.txt`, `sample_*.log`, `sample_waves_conns1.json`).

## Part A3 — 2026-12-23: comparison passed, wind run started

### Step 1 — Code

Catalogue clone `b40b8b0` → `57ac9e8` (PR #22). No job was running from the clone, and the pull
changed only CM-14 files. `h5py` 3.16.0; `tests/test_local_wind.py`: 5 passed.

### Step 2 — Template

`/p1-sto-swell/danilocs/ERA5_data_POM_init/era5_hourly_data_historical/{var}_{year}_{month:02d}_hourly.nc`

All 1,010 files it needs exist (`u10` and `v10`, 1979-01 to 2021-01). They are only read.

### Step 3 — Comparison with the public copy (24 times over the period)

**Gate passed:** largest difference **0.00061 m/s** (allowed 0.01), points without data equal at
all times. Result in `$OUT/ocean_checks.json`, `wind025` → `compare_local`.

| Time (UTC) | Max (m/s) | Mean (m/s) | | Time (UTC) | Max (m/s) | Mean (m/s) |
|---|---|---|---|---|---|---|
| 1979-01-01 00 | 0.00054 | 0.000186 | | 2000-12-03 12 | 0.00049 | 0.000170 |
| 1980-10-29 06 | 0.00049 | 0.000173 | | 2002-10-01 18 | 0.00061 | 0.000211 |
| 1982-08-27 12 | 0.00050 | 0.000173 | | 2004-07-30 00 | 0.00055 | 0.000192 |
| 1984-06-25 00 | 0.00052 | 0.000179 | | 2006-05-28 12 | 0.00052 | 0.000178 |
| 1986-04-23 06 | 0.00050 | 0.000172 | | 2008-03-25 18 | 0.00050 | 0.000173 |
| 1988-02-19 12 | 0.00050 | 0.000173 | | 2010-01-22 00 | 0.00055 | 0.000191 |
| 1989-12-17 18 | 0.00056 | 0.000195 | | 2011-11-20 06 | 0.00049 | 0.000170 |
| 1991-10-16 00 | 0.00058 | 0.000199 | | 2013-09-17 12 | 0.00058 | 0.000202 |
| 1993-08-13 06 | 0.00057 | 0.000197 | | 2015-07-16 18 | 0.00060 | 0.000209 |
| 1995-06-11 18 | 0.00048 | 0.000168 | | 2017-05-14 06 | 0.00050 | 0.000172 |
| 1997-04-09 00 | 0.00055 | 0.000191 | | 2019-03-12 12 | 0.00057 | 0.000196 |
| 1999-02-05 06 | 0.00053 | 0.000181 | | 2021-01-07 18 | 0.00049 | 0.000168 |

### Step 4 — Run

- Started 2026-12-23 02:10:18 in `tmux` session `cm14wind`, one process; log
  `/home/danilocs/cm14_tmp/wind_run.log`, command in `/home/danilocs/cm14_tmp/wind_local.sh`.
- Progress:

| At | Month done | Times done (of 61,392) | Failed | `eta_hours` |
|---|---|---|---|---|
| 02:11:32 | 1979-01 | 124 | 0 | 10.03 |
| 02:12:38 | 1979-02 | 236 | 0 | 9.63 |
| 02:13:45 | 1979-03 | 360 | 0 | 9.53 |
| 02:14:54 | 1979-04 | 480 | 0 | 9.53 |
| 02:16:09 | 1979-05 | 604 | 0 | 9.68 (limit 24) |
| 02:40:36 | 1981-02 | 3,160 | 0 | 9.29 |

- **Projected end: 2026-12-23, about 12:00 UTC** (09:00 in Brasília).

### Step 5 — LEC rate

| | Times per minute, last 60 min | last 30 min |
|---|---|---|
| Before (02:06) | 16.6 | 16.9 |
| 31 minutes after the start (02:41) | 16.7 | 16.3 |

At most 4 % lower, within the 15 % allowed: the run goes on.

## Part A2 — 2026-12-23: sea temperature and waves started

### Run

- Started 2026-12-23 10:17:51 UTC in `tmux` session `cm14ocean`, beside the wind run
  (`cm14wind`): `sst` first, then `waves`, `--conns 2 --max-mb-s 8`, always with `--store`.
  Log `/home/danilocs/cm14_tmp/ocean_run.log`, command in `/home/danilocs/cm14_tmp/ocean_run.sh`.
- The catalogue clone was not pulled; it was already at `57ac9e8` (Part A3).

| At | `sst` times done (of 15,348) | Failed | MB/s | `eta_hours` |
|---|---|---|---|---|
| 10:20:50 | 200 | 0 | 1.1 | 3.74 |
| 10:23:04 | 400 | 0 | 1.2 | 3.23 |
| 10:25:41 | 600 | 0 | 1.2 | 3.20 |
| 10:49:54 | 3,000 | 0 | 1.5 | 2.20 |

### LEC rate

| | Times per minute, last 60 min | last 30 min | last 10 min |
|---|---|---|---|
| Before (10:17) | 15.6 | 15.5 | 15.7 |
| 32 minutes after the start (10:50) | 15.2 | 14.9 | 14.6 |

Against the 16 of the mandate: 7 % lower over the last 30 minutes, 9 % over the last 10, within
the 15 % allowed (13.6), so the run goes on with 2 connections. The last three periods of 10
minutes were 15.4, 14.8 and 14.6. The rate **was not measured with the waves**, which start only
after the sea temperature.

### Projected end

- Sea temperature: 2026-12-23, about 13:00 UTC (10:00 in Brasília).
- Waves: no measurement of this run yet. From 61 h (yesterday's sample) down to about 41 h (if
  they read at the 1.5 MB/s seen now): between 2026-12-25 06:00 and 2026-12-26 02:30 UTC.
- Wind, at 10:50: 57,460 of 61,392 times, 0 failed, end about 11:30 UTC.

## Part B — wind (`wind025`), 2026-12-23: done, all checks pass

Only the wind. The sea temperature was checked later (next section);
the waves run was not touched. Commands one at a time in `tmux` session `cm14windB`, 13:50 to
15:20 UTC; log `/home/danilocs/cm14_tmp/partb_wind.log`, commands in `partb_wind.sh` beside it.
`verify` read 30 fields from the public copy while the waves were downloading.

### 1. Run

61,392 of 61,392 times, 0 failed; 02:10:18 to 11:21:34 UTC (9 h 11 min), exit 0.

### 2. Checks (`$OUT/ocean_checks.json`)

| Check | Result |
|---|---|
| `check` | **pass**: 61,392 files, 7.13 GB, 2,000 times decoded, 0 missing, 0 bad, 0 clipped, no point without data |
| `verify --n-times 30 --tolerance 0.01` | **pass**: largest difference 0.0506 m/s (allowed 0.06 = 0.05 of rounding + 0.01) |

### 3. Climatology

Percentiles 90, 95 and 99 for the whole year and each month, 1979–2020, 61,364 times; 39 files
and `meta.json`. In every file set p90 ≤ p95 ≤ p99 at all points; values from 0.8 to 29.7 m/s.
Whole-year values beside the preliminary ones of [TASKS.md](TASKS.md) F5, whose exact points are
not recorded, so the places are only approximately the same:

| Place (point used here) | p90 / p95 / p99 (m/s) | Preliminary |
|---|---|---|
| Santos basin (25° S 44° W) | 9.9 / 10.9 / 12.6 | 10.3 / 11.2 / 12.7 |
| Rio Grande do Sul shelf (32.5° S 51° W) | 11.0 / 12.2 / 14.7 | 11.8 / 13.1 / 15.7 |
| Open ocean (40° S 30° W) | 14.2 / 15.5 / 18.0 | about 14 / 15.5 / 18 |

### 4. Passage of each cyclone

42 files, one per year of genesis (1979–2020): **25,508 cyclones, 0 without any place**,
488,896,232 places, `times_missing` empty in every year. The line of each year is in the log.

### 5. Manifest

`$OUT/MANIFEST_ocean.sha256.txt`, wind only for now:

```
e1d3c56d7a7f5dec58863b669f2342304040264d11ba458fe6a38225815dda31  ocean_checks.json
2cc037598fc5ef067a13cb4c800669b00127c8c649e77e0c2ee1da03f7d50701  wind025/meta.json
97114f5ab9c90c4b016e7cc4c0a4cabdf456e5b518c39ee61b055796ef78b6de  wind025/climatology/meta.json
d13721d41e4b7c477f57a07dac4e008da9dbb500f811eec8cbb79082e65b94a5  passage/wind025/meta.json
```

`ocean_checks.json` changes when the other stores are checked, so the manifest must be made again
then.

### 6. Climatology returned

[`climatology/wind025/`](climatology/wind025/): 40 files, 3.5 MB, sha256 equal to Swell's.

### 7. Sizes

| Folder in `$OUT` | Files | Bytes |
|---|---|---|
| `wind025/ws10/` | 61,392 | 7,127,855,043 |
| `wind025/climatology/` | 40 | 3,522,010 |
| `wind025/` (with `meta.json`) | 61,433 | 7,131,378,081 |
| `passage/wind025/` | 43 | 1,141,282,452 |

Bytes include the folder entries.

### LEC rate with the waves running

| At (UTC) | Last 60 min | Last 30 min |
|---|---|---|
| 13:50 | 13.8 | 14.2 |
| 22:50 | 15.8 | 16.0 |

At 13:50, before these checks started, it was 14 % below 16 over the hour, close to the 15 %
limit; at 22:50 it was back to normal.

### What failed

Nothing in the wind.

## Part B — sea temperature (`sst`), 2026-12-24 UTC: done, all checks pass

Only the sea temperature; the waves run was not touched and nothing was read from `waves/`.
Commands one at a time in `tmux` session `cm14sstB`, 00:45:47 to 00:51:17 UTC (evening of
23 December in Brasília); log `/home/danilocs/cm14_tmp/partb_sst.log`, commands in `partb_sst.sh`
beside it. Catalogue clone at `57ac9e8`. `verify` read 30 fields from the public copy while the
waves were downloading. The passage step does not apply to this store.

### 1. Run

15,348 of 15,348 times (daily, 12 UTC, 1979-01-01 to 2021-01-07), 0 failed; 2026-12-23 10:17:51 to
13:12:20 UTC, exit 0.

### 2. Checks (`$OUT/ocean_checks.json`)

| Check | Result |
|---|---|
| `check` | **pass**: 15,348 files, 1.07 GB, 2,000 times decoded, 0 missing, 0 bad, 0 clipped; 61,275 points without data (land) in every time decoded |
| `verify --n-times 30` | **pass**: largest difference 0.025 °C (allowed 0.025, the rounding), 0 differences in the land mask |

### 3. Climatology

Daily mean 1991–2020, 10,958 times, 366 files and `meta.json`: mean of the 11 days centred on each
day, then a 31-day running mean; warming trend kept.

- The land mask is the same in the 366 days; the largest change from one day to the next is 0.25 °C,
  31 December to 1 January included.
- 5 January computed again separately from the 1,230 daily files of its window: largest difference
  0.025 °C, the rounding.

| Place | Mean (°C) | Warmest | Coldest |
|---|---|---|---|
| Santos basin (25° S 44° W) | 24.6 | 27.0, 6 March | 22.5, 24 August |
| Rio Grande do Sul shelf (32.5° S 51° W) | 19.3 | 24.2, 11 February | 14.3, 2 August |
| Open ocean (40° S 30° W) | 15.1 | 18.0, 24 February | 12.7, 10 September |

**Caveat: values too cold for sea water beside the Antarctic Peninsula.** The climatology goes down to
−3.45 °C (66° S 64.25° W), below the freezing point of sea water (about −1.9 °C). It is below
−1.9 °C at some time of the year at 55 points, all between 62° and 69.75° S and 58.25° and
72.25° W. The daily fields have such values too (down to −3.9 °C in the 56 days looked at, 1979 to
2018). `verify` finds the store equal to the public copy, so they appear to come from the source and
not from this processing. Nothing was changed. The warmest value, 33.05 °C, is in the southern Red
Sea (15.75° N 39.25° E).

### 4. Manifest

`$OUT/MANIFEST_ocean.sha256.txt` made again, wind and sea temperature:

```
9fa99cccb2eaf90c39bf2eb587fb9de6174ce14a0788321641512f615473a6d8  ocean_checks.json
2cc037598fc5ef067a13cb4c800669b00127c8c649e77e0c2ee1da03f7d50701  wind025/meta.json
e593e71a33981ce6c6a20889606f274b41597cb04a7bc775bf6a03ab6f4b0c08  sst/meta.json
97114f5ab9c90c4b016e7cc4c0a4cabdf456e5b518c39ee61b055796ef78b6de  wind025/climatology/meta.json
015b38df525e18ba50561f13aed36489cda01becdb00290b254bc53664b08828  sst/climatology/meta.json
d13721d41e4b7c477f57a07dac4e008da9dbb500f811eec8cbb79082e65b94a5  passage/wind025/meta.json
```

The three wind `meta.json` files have the same sha256 as before. The manifest must be made again
after the waves.

### 5. Sizes

| Folder in `$OUT` | Files | Bytes |
|---|---|---|
| `sst/sst/` | 15,348 | 1,067,164,847 |
| `sst/climatology/` | 367 | 19,592,941 |
| `sst/` (with `meta.json`) | 15,716 | 1,086,758,784 |

Bytes include the folder entries. The climatology (19.6 MB) stays on Swell: the mandate asks to
return only those of wind and waves.

### LEC rate

16.3 times/min over the 60 minutes before 00:44 UTC, before these checks started: normal.

### Still to do

Part B of `waves`: 20,000 of 61,392 times at 00:47 UTC, 0 failed, projected end about 2026-12-25
01:00 UTC.

### What failed

Nothing in the sea temperature.


## Part A4 — first connection, 2026-12-29: `finish_waves.sh` in place and working

One ssh call, 12:59:02 to 12:59:11 UTC, exit 0. **The waves run had already ended by itself** at
08:24:13 UTC with failed times, so the script went straight to repeating them.

### Exception to AGENTS.md § 9

At a first attempt, a little before, two watchers of the MPAS project were found on this Mac, connecting
to Swell every 10 and 15 minutes, so no connection was made and Danilo was told. **Danilo then
authorised an exception for this connection only:** the two watchers go on, and a terminal window open
to MASTER may stay. The connection was made just after one watcher's query, with 254 s until the
next query of either, after checking that no other connection existed. Nothing of MPAS was stopped, on the
Mac or on Swell.

### Waves run (`cm14ocean`)

| | |
|---|---|
| Last `progress` line | 56,164 of 61,392 times done, **5,228 failed**, 0 left, 2026-12-29 08:24:13 UTC |
| Speed in its last hour / 3 h / 12 h | 1,691 / 1,817 / 2,160 times per hour, no new failure |
| Errors in `failed.jsonl` | 5,228 lines, all of one kind: `ConnectionError(MaxRetryError('HTTPSConnectionPool(host='storage.googleapis.com…` |
| First and last error | 2026-12-24 01:39:17 and 2026-12-28 16:16:21 UTC, about 1,130 on each full day |

The run was no longer going, so this is its speed at the end, not a speed measured at the connection.

### The script

- Copied to `/home/danilocs/cm14_tmp/finish_waves.sh` (sha256 equal to the repository's) and started in
  `tmux` session `cm14finish` at 12:59:06 UTC, clone at `57ac9e8`, no `git pull`.
- State: `waiting for the run that is going`, then `repeating the missing times, attempt 1`, both 12:59:06.
  Its download process was alive 6 s later, the only one; no time had been finished yet, so that the
  repetition works is **not confirmed**.
- Before the start: 318 TB free, `catalogue_points.parquet` present, no earlier `cm14finish`.
- `lec-arco` and `lec-catalogue` were there before and after and were not touched. The LEC rate was not measured.

### Projection

At those speeds the 5,228 times take 2.4 to 3.1 h: about **15:25 to 16:05 UTC** (12:25 to 13:05 in
Brasília) if the first attempt is enough. The tests, checks, climatology and passage come after; their
duration for the waves was not measured (Part B of the wind took 1 h 30 min, without the test of every file).

### Connections

Mine is closed and no ssh to Swell was left on the Mac when it ended. Next: the second connection, when
the mother conversation says so.

## Part B — waves (`waves`), 2026-12-29: done, all checks pass

Made on Swell by [`finish_waves.sh`](finish_waves.sh), without anyone connected, from 12:59:06 to 17:14:29 UTC (state `DONE`). Read in the second connection,
one ssh call, 18:34:26 to 18:34:29 UTC, shared with [CM-15](../CM-15/RUN_01_REPORT.md) under Danilo's exception of the same day; read only. Log
`/home/danilocs/cm14_tmp/finish_waves.log`, catalogue clone at `57ac9e8`. Step 10 of [mandate 02](MANDATE-02.md) was not done here.

### 1. Run

**61,392 of 61,392 times** (6-hourly, 1979-01-01 to 2021-01-07), 0 failed, 0 left. The 5,228 times lost in the outage were made at the first attempt, 12:59:06 to
16:12:47 UTC, about 1,620 per hour. This confirms the repetition that was left open in the first connection.

### 2. Checks (`$OUT/ocean_checks.json`)

| Check | Result |
|---|---|
| Every file opened (`gzip -t`) | **whole**: waves 184,176, wind 61,431, sea temperature 15,714; 0 unfinished files |
| `check` | **pass**: 184,176 files, 2.7 GB, 2,000 times decoded, 0 missing, 0 bad, 0 clipped |
| `verify --n-times 30` | **pass**: largest difference 0.025 m in height, 0.05 s in period, 1° in direction (the rounding allowed), 0 differences in the points without data |

Points without data change with time: 16,200 to 22,728 of 53,671 for height and direction, 16,197 to 22,738 for period. Sea ice is the probable reason, not
checked. The three fields do not have exactly the same extremes, so a point may have height without period, or the opposite.

### 3. Climatology

Percentiles 90, 95 and 99 of the significant height for the whole year and each month, 1979–2020, 61,364 times; 39 files and `meta.json`. In every file set the points
with data are the same and p90 ≤ p95 ≤ p99 at all of them; values from 0.05 to 12.55 m. Points with data: 38,113 for the whole year, from 33,577 (September) to 38,105 (March) by month.

| Place (point used here) | p90 / p95 / p99 (m) |
|---|---|
| Santos basin (25° S 44° W) | 2.70 / 3.00 / 3.70 |
| Rio Grande do Sul shelf (32.5° S 51° W) | 2.85 / 3.25 / 4.25 |
| Open ocean (40° S 30° W) | 4.65 / 5.30 / 6.75 |

### 4. Passage of each cyclone

42 files, one per year of genesis (1979–2020): **25,508 cyclones, 1,510 without any place** (5.9 %; with the wind there was none), 31,218,428 places.

`times_missing` is empty in every year but 2020: 9 times, 2021-01-08 00 to 2021-01-10 00 UTC, **all after the end of the store (2021-01-07 18 UTC), as expected**. The line
of each year is in the log. Why the 1,510 have no place was not looked into: with this rule, no wave beyond p95 could be traced back to them.

A `FutureWarning` of pandas (`to_pydatetime`, line 443 of `make_ocean_fields.py`) has no effect on this result.

**Checked in the cloud (child conversation, 2026-12-29).** The same code was run for the 175 cyclones of 2009 of the site's previous data, with these
percentiles and the prototype's waves: 4 had no place. In all four, no wave within 1000 km of the centre was beyond the p95 of its place at any 6-hourly time;
they are of October to January, when waves are lower, and p95 is of the whole year. So an empty result is what the rule gives, not a failure, for those four. The
1,510 were not checked one by one. The percentiles were also compared with the preliminary ones of the prototype (made another way): north of 55° S they
agree within 0.05 m at p90 and p95, and 0.15 m at p99, for 95 % of the points; south of it they differ by up to several metres, probably because of the sea ice (not checked), and the ones from Swell are used.

### 5. Manifest

`$OUT/MANIFEST_ocean.sha256.txt`, now the three stores:

```
09e4d23a1aeed35c4e52bfe19c0700c89cf350f3e933c02dd25cd47726bebb2c  ocean_checks.json
2cc037598fc5ef067a13cb4c800669b00127c8c649e77e0c2ee1da03f7d50701  wind025/meta.json
1738d78bf2bf223d462d0e2dc6806f48cb1bea6d5e65f1c7138ed29adb4c5e98  waves/meta.json
e593e71a33981ce6c6a20889606f274b41597cb04a7bc775bf6a03ab6f4b0c08  sst/meta.json
97114f5ab9c90c4b016e7cc4c0a4cabdf456e5b518c39ee61b055796ef78b6de  wind025/climatology/meta.json
b49aba6eb012d1a855dfb13d1c890dc756f0de3c553eabf3ddf8b7022d71f687  waves/climatology/meta.json
015b38df525e18ba50561f13aed36489cda01becdb00290b254bc53664b08828  sst/climatology/meta.json
d13721d41e4b7c477f57a07dac4e008da9dbb500f811eec8cbb79082e65b94a5  passage/wind025/meta.json
c258491c9d1eca06661255f5a5dc5c1d5531628d0cc0933a94547223016b1841  passage/waves/meta.json
```

The five `meta.json` files of wind and sea temperature have the same sha256 as before.

### 6. Climatology returned

[`climatology/waves/`](climatology/waves/): 40 files, 0.6 MB, sha256 equal to Swell's. With the wind, 80 files and about 4 MB.

### 7. Sizes

| Folder in `$OUT` | Files | Bytes |
|---|---|---|
| `waves/hs/` | 61,392 | 866,500,453 |
| `waves/tp/` | 61,392 | 909,764,881 |
| `waves/mwd/` | 61,392 | 924,419,986 |
| `waves/climatology/` | 40 | 606,193 |
| `waves/` (with `meta.json`) | 184,217 | 2,701,292,959 |
| `passage/waves/` | 43 | 83,560,500 |

Bytes include the folder entries.

### LEC rate

15.3 times per minute between 13:48 and 18:34 UTC, a period that includes the whole of these checks; close to the 16 of the first report.

### What failed

Nothing in the waves. **Part B is done for the three stores**, so condition 1 of [mandate 02](MANDATE-02.md) is met.
