# CM-08 — Run 01 report (mandate [MANDATE-01.md](MANDATE-01.md))

Executed by Claude Code on Danilo's Mac on 2026-12-22, Swell through ssh with key. No CDS key used, nothing
published, method and thresholds unchanged. Times in UTC.

**Result:** gate passed; the whole catalogue is calculated and exported. **2,871 of 25,508 cyclones are explosive
(11.3 %)**, and 995 of them (35 %) carry the doubt flag `pressure_changes_meaning`. In the four-year test the flagged
share was 9 of 81 (11 %), so the doubt weighs about three times more in the full catalogue.

## 1. Swell and code

- Load about 110 (WRF/MPAS and CM-06 running, not touched); `/home` has 576 GB free of 1.3 TB.
- Processes were running from the usual catalogue clone, so a separate clone was used: `/home/danilocs/cm08_tmp/catalogue`,
  `main` at `03153d9`, clean. It is still there.
- Env `sacat312`: the packages of the `explosive` extra were already present; nothing installed.
- `pytest -q tests/test_explosive.py`: 8 passed (12 warnings; those shown are NumPy deprecations).

## 2. Verification against ERA5 (300 points, 3 min 51 s)

Minimum = −999, 76 points:

| | mean | std | min | 5 % | 50 % | 95 % | max |
|---|---|---|---|---|---|---|---|
| mslp_minus_era5 (hPa) | 0.001 | 0.140 | −0.323 | −0.211 | **0.005** | 0.230 | 0.367 |
| deg_to_centre | 0.090 | 0.032 | 0.027 | 0.032 | 0.091 | 0.139 | 0.148 |
| mslp_minus_lowest_5deg (hPa) | 7.081 | 3.322 | 1.953 | 2.347 | 7.032 | 13.396 | 13.993 |
| wind10_minus_era5_6deg (m/s) | −0.056 | 0.424 | −3.678 | −0.010 | **−0.000** | 0.000 | 0.000 |

Minimum given, 224 points:

| | mean | std | min | 5 % | 50 % | 95 % | max |
|---|---|---|---|---|---|---|---|
| mslp_minus_era5 (hPa) | −0.019 | 0.025 | −0.146 | −0.078 | **−0.010** | −0.001 | 0.000 |
| deg_to_centre | 1.565 | 1.024 | 0.022 | 0.285 | 1.308 | 3.664 | 4.844 |
| mslp_minus_lowest_5deg (hPa) | 0.516 | 1.504 | −0.139 | −0.054 | −0.006 | 3.274 | 11.978 |
| wind10_minus_era5_6deg (m/s) | −0.023 | 0.269 | −3.979 | −0.000 | 0.000 | 0.000 | 0.001 |

**Gate: passed** (all four medians within ±0.1). Exceptions the medians hide:

- **Wind:** in 7 of 300 points the column is more than 0.05 m/s below ERA5, two of them by almost 4 m/s
  (19990427 at 1999-07-09 00:00; 20070610 at 2007-10-01 17:00). Cause not investigated.
- **Pressure:** in 31 of the 224 points with a minimum, a pressure more than 1 hPa lower exists within 5° of the
  vorticity centre. Whether it belongs to another cyclone was not checked.

## 3. Whole catalogue (7 s, 1.2 GB of memory)

| | Windows every 6 h (the product) | Windows every hour (sensitivity) |
|---|---|---|
| Explosive | **2,871** | 3,475 |
| of these, pressure changes meaning | 995 | 1,440 |
| No 24 h window (class null) | 1,124 | 414 |
| Classic rate ≥ 1 | 5,756 | 6,561 |
| Both rates ≥ 1 | 2,467 | 3,004 |
| Relative rate between 0.9 and 1.1 | 1,952 | 2,218 |

- **Season:** most in July (351), fewest in January (149).
- **Andrade et al. box, 2010–2020:** 436 explosive. They report 271 and 299; criterion, tracking and pressure differ,
  so this is not yet a validation (T5).
- The rates and the class depend on the choice of window start: +21 % explosive with hourly starts.

## 4. Outputs

In `/home/danilocs/south-atlantic-cyclone-catalogue/data/processed/` (all new; checksums of the existing Parquet files
are the same before and after the run):

| File | Bytes |
|---|---|
| `catalogue_explosive.parquet` | 1,928,581 |
| `explosive_log.json` | 9,567 |
| `explosive_verify.csv` | 27,537 |

Here: [`explosive.csv.gz`](explosive.csv.gz), 267,167 bytes, sha256 `16ae0773…8ce3ce`. 25,508 rows, one per cyclone, the
same IDs as `catalogue_cyclones.parquet`. For whoever uses it:

- 1,124 cyclones have every column except `track_id` empty: no class, not "not explosive".
- Take the class from `explosive`, not from the rate: 4 cyclones just below 1 are rounded to 1.000.
- `window_start` (UTC) is the window of `rate_relative`; `rate_classic_max` may come from another window.

## 5. What failed

Nothing failed. Not measured: the volume read from ARCO-ERA5.

## 6. `explosive_log.json`, whole

<details><summary>Show</summary>

```json
{
 "made_at_utc": "2026-12-22T19:02:16+00:00",
 "code": {
  "commit": "03153d9c7a1181e9f0037840d2dbe5c539a52511",
  "branch": "main",
  "dirty": false
 },
 "input": {
  "points_sha256": "ee6fa812706707676ad42206c206b3bae3dc4fff6521ed4d7fa9214b26d82118",
  "climatology_sha256": "2560faac1e449036670870bb110573c630e06d2faca0f7c0d8f5f2087165cd3c"
 },
 "output_sha256": "0a4b06d5f22793931c43493b4b33fc1ff6c5ee217530456c408e74c31d7def14",
 "result": {
  "cyclones": 25508,
  "without_24h_window": 1124,
  "explosive": 2871,
  "explosive_changing_meaning": 995,
  "explosive_by_month": {
   "1": 149,
   "2": 161,
   "3": 218,
   "4": 258,
   "5": 316,
   "6": 319,
   "7": 351,
   "8": 285,
   "9": 252,
   "10": 211,
   "11": 178,
   "12": 173
  },
  "explosive_by_year": {
   "1979": 52,
   "1980": 54,
   "1981": 60,
   "1982": 74,
   "1983": 61,
   "1984": 76,
   "1985": 61,
   "1986": 53,
   "1987": 59,
   "1988": 66,
   "1989": 68,
   "1990": 65,
   "1991": 70,
   "1992": 81,
   "1993": 65,
   "1994": 78,
   "1995": 74,
   "1996": 66,
   "1997": 66,
   "1998": 61,
   "1999": 66,
   "2000": 56,
   "2001": 62,
   "2002": 67,
   "2003": 71,
   "2004": 65,
   "2005": 70,
   "2006": 74,
   "2007": 71,
   "2008": 67,
   "2009": 70,
   "2010": 71,
   "2011": 72,
   "2012": 71,
   "2013": 73,
   "2014": 65,
   "2015": 77,
   "2016": 70,
   "2017": 77,
   "2018": 82,
   "2019": 84,
   "2020": 79,
   "2021": 1
  },
  "classic_rate_1_or_more": 5756,
  "both": 2467,
  "relative_rate_between_0.9_and_1.1": 1952
 },
 "hourly_windows": {
  "cyclones": 25508,
  "without_24h_window": 414,
  "explosive": 3475,
  "explosive_changing_meaning": 1440,
  "explosive_by_month": {
   "1": 189,
   "2": 199,
   "3": 274,
   "4": 298,
   "5": 381,
   "6": 379,
   "7": 423,
   "8": 346,
   "9": 304,
   "10": 270,
   "11": 212,
   "12": 200
  },
  "explosive_by_year": {
   "1979": 67,
   "1980": 71,
   "1981": 76,
   "1982": 87,
   "1983": 70,
   "1984": 86,
   "1985": 81,
   "1986": 65,
   "1987": 68,
   "1988": 78,
   "1989": 80,
   "1990": 77,
   "1991": 81,
   "1992": 92,
   "1993": 81,
   "1994": 92,
   "1995": 96,
   "1996": 80,
   "1997": 85,
   "1998": 76,
   "1999": 80,
   "2000": 71,
   "2001": 77,
   "2002": 90,
   "2003": 87,
   "2004": 80,
   "2005": 83,
   "2006": 91,
   "2007": 92,
   "2008": 78,
   "2009": 82,
   "2010": 88,
   "2011": 81,
   "2012": 89,
   "2013": 92,
   "2014": 82,
   "2015": 89,
   "2016": 87,
   "2017": 84,
   "2018": 92,
   "2019": 99,
   "2020": 91,
   "2021": 1
  },
  "classic_rate_1_or_more": 6561,
  "both": 3004,
  "relative_rate_between_0.9_and_1.1": 2218
 },
 "explosive_starting_in_andrade_box_2010_2020": {
  "relative": 436,
  "by_month": {
   "1": 26,
   "2": 28,
   "3": 34,
   "4": 41,
   "5": 41,
   "6": 42,
   "7": 43,
   "8": 44,
   "9": 32,
   "10": 39,
   "11": 31,
   "12": 35
  }
 },
 "by_genesis_region": {
  "ARG": {
   "cyclones": 4115,
   "explosive": 369
  },
  "AT-PEN": {
   "cyclones": 896,
   "explosive": 47
  },
  "LA-PLATA": {
   "cyclones": 1886,
   "explosive": 480
  },
  "SA-NAM": {
   "cyclones": 497,
   "explosive": 29
  },
  "SE-BR": {
   "cyclones": 1273,
   "explosive": 189
  },
  "SE-SAO": {
   "cyclones": 3778,
   "explosive": 411
  },
  "WEDDELL": {
   "cyclones": 296,
   "explosive": 30
  },
  "none": {
   "cyclones": 12767,
   "explosive": 1316
  }
 },
 "fastest": [
  {
   "track_id": 19840459,
   "explosive": true,
   "rate_relative": 2.7829416063,
   "window_start": "1984-07-21T06:00:00.000",
   "window_end": "1984-07-22T06:00:00.000",
   "mslp_start": 1017.824,
   "mslp_end": 980.8219,
   "mean_lat": -29.5791442,
   "rate_classic": 2.7048819789,
   "rate_classic_max": 2.7048819789,
   "closed_start": false,
   "closed_end": true,
   "pressure_changes_meaning": true
  },
  {
   "track_id": 19960573,
   "explosive": true,
   "rate_relative": 2.6779119977,
   "window_start": "1996-09-03T12:00:00.000",
   "window_end": "1996-09-04T12:00:00.000",
   "mslp_start": 1003.595,
   "mslp_end": 967.1987,
   "mean_lat": -32.048174,
   "rate_classic": 2.4750449926,
   "rate_classic_max": 2.6604358114,
   "closed_start": true,
   "closed_end": true,
   "pressure_changes_meaning": false
  },
  {
   "track_id": 20030812,
   "explosive": true,
   "rate_relative": 2.6231948529,
   "window_start": "2003-12-08T18:00:00.000",
   "window_end": "2003-12-09T18:00:00.000",
   "mslp_start": 1003.898,
   "mslp_end": 963.0979,
   "mean_lat": -35.614932,
   "rate_classic": 2.5281790762,
   "rate_classic_max": 2.5281790762,
   "closed_start": true,
   "closed_end": true,
   "pressure_changes_meaning": false
  },
  {
   "track_id": 19960256,
   "explosive": true,
   "rate_relative": 2.5980080053,
   "window_start": "1996-04-25T18:00:00.000",
   "window_end": "1996-04-26T18:00:00.000",
   "mslp_start": 994.2115,
   "mslp_end": 943.1545,
   "mean_lat": -38.338898,
   "rate_classic": 2.970056628,
   "rate_classic_max": 2.970056628,
   "closed_start": true,
   "closed_end": true,
   "pressure_changes_meaning": false
  },
  {
   "track_id": 20070451,
   "explosive": true,
   "rate_relative": 2.5606411051,
   "window_start": "2007-07-25T12:00:00.000",
   "window_end": "2007-07-26T12:00:00.000",
   "mslp_start": 1006.939,
   "mslp_end": 962.9644,
   "mean_lat": -34.287924,
   "rate_classic": 2.8167059202,
   "rate_classic_max": 2.8167059202,
   "closed_start": true,
   "closed_end": true,
   "pressure_changes_meaning": false
  },
  {
   "track_id": 19920429,
   "explosive": true,
   "rate_relative": 2.4847878495,
   "window_start": "1992-07-18T12:00:00.000",
   "window_end": "1992-07-19T12:00:00.000",
   "mslp_start": 1020.579,
   "mslp_end": 978.8515,
   "mean_lat": -34.82812,
   "rate_classic": 2.636434841,
   "rate_classic_max": 2.636434841,
   "closed_start": false,
   "closed_end": true,
   "pressure_changes_meaning": true
  },
  {
   "track_id": 19820694,
   "explosive": true,
   "rate_relative": 2.4407505882,
   "window_start": "1982-10-17T12:00:00.000",
   "window_end": "1982-10-18T12:00:00.000",
   "mslp_start": 994.8088,
   "mslp_end": 950.0662,
   "mean_lat": -39.539782,
   "rate_classic": 2.5360892933,
   "rate_classic_max": 2.5360892933,
   "closed_start": true,
   "closed_end": true,
   "pressure_changes_meaning": false
  },
  {
   "track_id": 20110309,
   "explosive": true,
   "rate_relative": 2.4206791776,
   "window_start": "2011-05-20T06:00:00.000",
   "window_end": "2011-05-21T06:00:00.000",
   "mslp_start": 1002.49,
   "mslp_end": 950.7053,
   "mean_lat": -44.9143798,
   "rate_classic": 2.6465847951,
   "rate_classic_max": 2.6465847951,
   "closed_start": false,
   "closed_end": true,
   "pressure_changes_meaning": true
  },
  {
   "track_id": 20140198,
   "explosive": true,
   "rate_relative": 2.3971224695,
   "window_start": "2014-04-12T00:00:00.000",
   "window_end": "2014-04-13T00:00:00.000",
   "mslp_start": 1002.323,
   "mslp_end": 963.998,
   "mean_lat": -35.280506,
   "rate_classic": 2.3943601328,
   "rate_classic_max": 2.3943601328,
   "closed_start": true,
   "closed_end": true,
   "pressure_changes_meaning": false
  },
  {
   "track_id": 19910650,
   "explosive": true,
   "rate_relative": 2.3518196529,
   "window_start": "1991-10-07T00:00:00.000",
   "window_end": "1991-10-08T00:00:00.000",
   "mslp_start": 996.5781,
   "mslp_end": 957.8721,
   "mean_lat": -35.443304,
   "rate_classic": 2.4085006155,
   "rate_classic_max": 2.472882229,
   "closed_start": true,
   "closed_end": true,
   "pressure_changes_meaning": false
  },
  {
   "track_id": 19930031,
   "explosive": true,
   "rate_relative": 2.3313144691,
   "window_start": "1993-01-17T06:00:00.000",
   "window_end": "1993-01-18T06:00:00.000",
   "mslp_start": 998.6077,
   "mslp_end": 961.5062,
   "mean_lat": -36.46591,
   "rate_classic": 2.2525408872,
   "rate_classic_max": 2.3124996102,
   "closed_start": true,
   "closed_end": true,
   "pressure_changes_meaning": false
  },
  {
   "track_id": 19880507,
   "explosive": true,
   "rate_relative": 2.3014672418,
   "window_start": "1988-08-09T00:00:00.000",
   "window_end": "1988-08-10T00:00:00.000",
   "mslp_start": 1015.749,
   "mslp_end": 982.2217,
   "mean_lat": -32.973403,
   "rate_classic": 2.2228993723,
   "rate_classic_max": 2.2228993723,
   "closed_start": false,
   "closed_end": true,
   "pressure_changes_meaning": true
  },
  {
   "track_id": 19930281,
   "explosive": true,
   "rate_relative": 2.3000775064,
   "window_start": "1993-05-04T18:00:00.000",
   "window_end": "1993-05-05T18:00:00.000",
   "mslp_start": 1007.637,
   "mslp_end": 961.8571,
   "mean_lat": -41.329248,
   "rate_classic": 2.5014796557,
   "rate_classic_max": 2.5014796557,
   "closed_start": true,
   "closed_end": true,
   "pressure_changes_meaning": false
  },
  {
   "track_id": 19800719,
   "explosive": true,
   "rate_relative": 2.2882519558,
   "window_start": "1980-10-22T06:00:00.000",
   "window_end": "1980-10-23T06:00:00.000",
   "mslp_start": 1005.15,
   "mslp_end": 963.5978,
   "mean_lat": -38.9778474,
   "rate_classic": 2.383686007,
   "rate_classic_max": 2.4078936897,
   "closed_start": true,
   "closed_end": true,
   "pressure_changes_meaning": false
  },
  {
   "track_id": 20200575,
   "explosive": true,
   "rate_relative": 2.2867085426,
   "window_start": "2020-06-30T06:00:00.000",
   "window_end": "2020-07-01T06:00:00.000",
   "mslp_start": 1008.106,
   "mslp_end": 973.2993,
   "mean_lat": -32.6885384,
   "rate_classic": 2.3255763434,
   "rate_classic_max": 2.3255763434,
   "closed_start": false,
   "closed_end": true,
   "pressure_changes_meaning": true
  }
 ]
}
```

</details>
