# CM-14 — Low 10 m wind points of the track database

Step 10 of [mandate 02](MANDATE-02.md): the rows of `explosive_verify.csv` with `wind10_minus_era5_6deg` below −0.05 (7 of 300), with 3 hours before and after,
from `catalogue_points.parquet`, read on Swell on 2026-12-29 by [`tables.py`](run_02/tables.py). Raw table: [`low_wind.csv`](run_02/low_wind.csv).
Times in UTC, wind in m/s. The hour of the row is in bold. A cyclone has fewer than 7 lines where its track has no point.

## Cause found (child conversation, 2026-12-30)

**When the centre is just east of Greenwich, the source looked for the wind only east of the meridian.** The public ERA5 was read in the cloud for all
43 hours of the tables below and the highest wind within 6° calculated twice: in the whole circle, and only on the side of the
meridian where the centre is. The second equals `wind10` in all 43 hours (within 0.01 m/s, the rounding here); the first is higher in the 7 rows and in most hours with the
centre between 0° and about 9° E. With the centre just west (10 hours) the two agree, so nothing is known to be missing there, but these hours do not prove
that the eastern side was looked at. The largest difference is 3.98 m/s. Nothing was corrected: the site and the registry of sources explain it.

The same cut may exist in the source's pressure minimum (`mslp`), used by CM-08. **Not checked.** See IDEAS I-42.

## 19800287 — row of 1980-05-03 13:00, difference -0.33 m/s

Source file: `ff_cyc_ExSAt_era5_198005_mslp_10spd.csv`.

| Time | Lat | Lon | wind10 | wind lon (source) | wind lat (source) | time_shifted | time_repaired |
|---|---:|---:|---:|---:|---:|---|---|
| **1980-05-03 13:00** | **-47.165** | **3.729** | **17.07** | **4.0** | **-47.0** | **False** | **False** |
| 1980-05-03 14:00 | -47.387 | 4.145 | 18.05 | 4.75 | -47.0 | False | False |
| 1980-05-03 15:00 | -47.582 | 4.705 | 18.13 | 5.75 | -47.25 | False | False |
| 1980-05-03 16:00 | -47.850 | 5.882 | 18.32 | 6.25 | -47.5 | False | False |

## 19800704 — row of 1980-10-16 20:00, difference -0.42 m/s

Source file: `ff_cyc_ExSAt_era5_198010_mslp_10spd.csv`.

| Time | Lat | Lon | wind10 | wind lon (source) | wind lat (source) | time_shifted | time_repaired |
|---|---:|---:|---:|---:|---:|---|---|
| 1980-10-16 18:00 | -57.553 | 1.481 | 14.35 | 0.25 | -53.5 | False | False |
| 1980-10-16 19:00 | -57.104 | 3.410 | 14.33 | 0.5 | -51.5 | False | False |
| **1980-10-16 20:00** | **-56.766** | **5.089** | **14.76** | **0.0** | **-53.25** | **False** | **False** |
| 1980-10-16 21:00 | -56.507 | 6.469 | 14.89 | 0.5 | -52.75 | False | False |
| 1980-10-16 22:00 | -56.136 | 8.498 | 14.63 | 1.25 | -52.5 | False | False |
| 1980-10-16 23:00 | -56.018 | 9.639 | 14.90 | 0.75 | -53.0 | False | False |

## 19990427 — row of 1999-07-09 00:00, difference -3.98 m/s

Source file: `ff_cyc_ExSAt_era5_199907_mslp_10spd.csv`.

| Time | Lat | Lon | wind10 | wind lon (source) | wind lat (source) | time_shifted | time_repaired |
|---|---:|---:|---:|---:|---:|---|---|
| 1999-07-08 21:00 | -46.323 | -1.275 | 16.28 | 353.75 | -44.5 | False | False |
| 1999-07-08 22:00 | -46.405 | -0.641 | 16.53 | 354.25 | -44.0 | False | False |
| 1999-07-08 23:00 | -46.429 | -0.204 | 16.64 | 354.75 | -44.0 | False | False |
| **1999-07-09 00:00** | **-46.393** | **0.340** | **12.57** | **0.0** | **-42.25** | **False** | **False** |
| 1999-07-09 01:00 | -46.422 | 0.912 | 12.62 | 0.0 | -42.25 | False | False |
| 1999-07-09 02:00 | -46.495 | 1.424 | 12.86 | 0.0 | -42.0 | False | False |
| 1999-07-09 03:00 | -46.612 | 1.909 | 13.38 | 0.0 | -42.0 | False | False |

## 20000265 — row of 2000-05-09 10:00, difference -0.30 m/s

Source file: `ff_cyc_ExSAt_era5_200005_mslp_10spd.csv`.

| Time | Lat | Lon | wind10 | wind lon (source) | wind lat (source) | time_shifted | time_repaired |
|---|---:|---:|---:|---:|---:|---|---|
| 2000-05-09 07:00 | -51.703 | -1.292 | 25.41 | 357.5 | -49.0 | False | False |
| 2000-05-09 08:00 | -51.808 | -0.024 | 24.57 | 358.75 | -48.75 | False | False |
| 2000-05-09 09:00 | -51.899 | 1.211 | 23.82 | 0.5 | -49.0 | False | False |
| **2000-05-09 10:00** | **-52.015** | **2.414** | **23.13** | **0.75** | **-48.75** | **False** | **False** |
| 2000-05-09 11:00 | -52.129 | 3.539 | 23.38 | 0.5 | -49.0 | False | False |
| 2000-05-09 12:00 | -52.228 | 4.639 | 23.70 | 0.0 | -49.0 | False | False |
| 2000-05-09 13:00 | -52.314 | 5.709 | 24.00 | 0.0 | -49.5 | False | False |

## 20070610 — row of 2007-10-01 17:00, difference -3.68 m/s

Source file: `ff_cyc_ExSAt_era5_200709_mslp_10spd.csv`.

| Time | Lat | Lon | wind10 | wind lon (source) | wind lat (source) | time_shifted | time_repaired |
|---|---:|---:|---:|---:|---:|---|---|
| 2007-10-01 14:00 | -54.102 | -3.472 | 19.54 | 348.0 | -52.5 | True | False |
| 2007-10-01 15:00 | -53.830 | -2.342 | 20.02 | 348.75 | -53.75 | True | False |
| 2007-10-01 16:00 | -53.714 | -1.046 | 20.38 | 349.25 | -53.75 | True | False |
| **2007-10-01 17:00** | **-53.735** | **0.424** | **15.22** | **2.75** | **-49.5** | **True** | **False** |
| 2007-10-01 18:00 | -53.910 | 2.124 | 15.45 | 0.0 | -51.0 | True | False |
| 2007-10-01 19:00 | -54.031 | 3.633 | 15.84 | 2.0 | -51.25 | True | False |
| 2007-10-01 20:00 | -54.114 | 4.999 | 15.30 | 2.25 | -51.0 | True | False |

## 20090596 — row of 2009-09-12 01:00, difference -0.12 m/s

Source file: `ff_cyc_ExSAt_era5_200909_mslp_10spd.csv`.

| Time | Lat | Lon | wind10 | wind lon (source) | wind lat (source) | time_shifted | time_repaired |
|---|---:|---:|---:|---:|---:|---|---|
| 2009-09-12 00:00 | -44.406 | 2.226 | 18.65 | 0.5 | -44.25 | False | False |
| **2009-09-12 01:00** | **-44.512** | **3.668** | **19.07** | **0.0** | **-46.25** | **False** | **False** |
| 2009-09-12 02:00 | -44.652 | 5.229 | 18.92 | 3.0 | -46.25 | False | False |
| 2009-09-12 03:00 | -44.803 | 6.807 | 19.43 | 2.5 | -45.5 | False | False |
| 2009-09-12 04:00 | -45.058 | 8.174 | 19.39 | 3.25 | -45.0 | False | False |

## 20190263 — row of 2019-05-01 00:00, difference -0.46 m/s

Source file: `ff_cyc_ExSAt_era5_201904_mslp_10spd.csv`.

| Time | Lat | Lon | wind10 | wind lon (source) | wind lat (source) | time_shifted | time_repaired |
|---|---:|---:|---:|---:|---:|---|---|
| 2019-04-30 21:00 | -62.320 | -0.388 | 13.41 | 352.75 | -60.75 | False | False |
| 2019-04-30 22:00 | -61.832 | -0.017 | 13.77 | 352.0 | -61.25 | False | False |
| 2019-04-30 23:00 | -61.367 | 0.290 | 12.89 | 2.0 | -57.75 | False | False |
| **2019-05-01 00:00** | **-60.942** | **0.663** | **12.88** | **4.5** | **-58.5** | **False** | **False** |
| 2019-05-01 01:00 | -60.564 | 1.091 | 12.91 | 3.5 | -57.5 | False | False |
| 2019-05-01 02:00 | -60.235 | 1.557 | 12.64 | 3.5 | -57.0 | False | False |
| 2019-05-01 03:00 | -59.958 | 2.090 | 12.46 | 2.75 | -56.0 | False | False |
