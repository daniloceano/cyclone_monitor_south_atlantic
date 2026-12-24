# CM-08 — Run 02 report (mandate [MANDATE-02.md](MANDATE-02.md))

Executed by Claude Code on Danilo's Mac on 2026-12-22, Swell through ssh with key. No CDS key used, nothing
published, class and method unchanged.

**Result:** of the 995 flagged explosive cyclones, **636 (64 %) stay at 1 bergeron or more** when the pressure is
measured at the vorticity centre at both ends of the window, and **359 (36 %) do not**. The control counts of `compare` match.

## 1. Code

Clone `/home/danilocs/cm08_tmp/catalogue`, `main` at `dbda666` (PR #19), clean; env `sacat312`; usual clone not touched.
`pytest -q tests/test_explosive.py`: 8 passed. Swell load about 112, from other jobs.

## 2. `doubtful` (11 min 30 s, 0.7 GB of memory)

```json
{"flagged": 995, "low_missing_at_start": 981, "confirmed": 636, "min5_1_or_more": 616, "neither": 229,
 "rate_minus_rate_centre": {"count": 995, "mean": 0.158, "std": 0.133, "min": -0.358,
                            "25%": 0.06, "50%": 0.138, "75%": 0.238, "max": 0.875}}
```

| | Lowest within 5° ≥ 1 | Lowest within 5° < 1 | Total |
|---|---|---|---|
| Vorticity centre ≥ 1 (`confirmed`) | 486 | 150 | 636 |
| Vorticity centre < 1 | 130 | 229 | 359 |

- In 981 of the 995 the closed low is missing at the start and present at the end, the case that inflates the rate (F1).
  The excess over the rate at the vorticity centre is 0.14 bergeron (median).
- Of the 343 with a rate of 1.3 or more, 333 are confirmed: the unconfirmed ones are mostly near the threshold.
- Only the window already chosen was measured again. An unconfirmed cyclone could still reach 1 in another window.

## 3. `compare` (4 s)

| Cyclones with a rate ≥ 1 | Relative | Classic |
|---|---|---|
| All (control: 2,871 and 5,756, **both match**) | 2,871 | 5,756 |
| Windows from 00 UTC only | 1,631 | 3,820 |
| Closed low at both ends | 2,144 | 4,072 |
| Closed low at both ends, from 00 UTC | 1,167 | 2,558 |
| Andrade et al. box, 2010–2020 | 465 | 856 |
| Andrade et al. box, closed low at both ends | 358 | 615 |

5,324 cyclones have a point inside that box in 2010–2020. The relative count in the box is 465 here and 436 in run 01: here any
window of 1 or more that starts in the box counts, there only each cyclone's fastest window.

## 4. Outputs

New, in `/home/danilocs/south-atlantic-cyclone-catalogue/data/processed/`: `explosive_doubtful.parquet` (56,865 bytes) and
`explosive_compare.json` (501 bytes). `catalogue_explosive.parquet` and the five older Parquet files kept their sha256.

Here: [`doubtful.csv.gz`](doubtful.csv.gz), 7,775 bytes, sha256 `dd2f19c9…9b8464`; 995 rows, the same IDs as the flagged explosive
cyclones, no empty value. Use `confirmed`, not the rounded rate: 2 cyclones just below 1 are rounded to 1.000.

## 5. What failed

Nothing failed. Not measured: the volume read from ARCO-ERA5.
