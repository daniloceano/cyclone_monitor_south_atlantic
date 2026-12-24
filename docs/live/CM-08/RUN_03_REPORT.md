# CM-08 — Run 03 report (mandate [MANDATE-03.md](MANDATE-03.md))

Executed by Claude Code on Danilo's Mac on 2026-12-22, Swell through ssh with key. No CDS key used, nothing
published, rule and existing data unchanged.

**Result:** gate passed. The final class has **2,570 explosive cyclones of 25,508 (10.1 %)**, 301 fewer than the first calculation.

## 1. Code

Clone `/home/danilocs/cm08_tmp/catalogue`, `main` at `5e0a743` (PR #20), clean; env `sacat312`; usual clone not touched.
`pytest -q tests/test_explosive.py`: 9 passed. Swell load about 110, from other jobs.

## 2. `final` (17 min 9 s, 1.2 GB of memory, `tmux` session `cm08final`)

1,891 windows measured again: 3,779 positions in 3,656 hours of ERA5 (limit of the mandate: 20,000). One pass, no interruption.

| Gate | Expected | Found |
|---|---|---|
| Cyclones | 25,508 | 25,508 |
| Without a 24 h window | 1,124 | 1,124 |
| Explosive | fewer than 2,871 | 2,570 |

- **Who left:** 301 cyclones, all among the 359 not confirmed in run 02. The other 58 stay explosive through another window.
  No cyclone entered the class, and no unflagged one left it.
- **Basis of the 2,570:** 1,940 with a closed low at both ends, 630 with the vorticity centre at both ends.
- **1,218 cyclones are "not explosive" without a rate:** all their windows change meaning and are below 1, as the rule foresees.
- **Season:** as before, most in July (309) and fewest in January (137).

`explosive_final_log.json`, whole:

```json
{
 "made_at_utc": "2026-12-22T23:42:48+00:00",
 "code": {
  "commit": "5e0a74344b8468f0adc03de91dd036d3fd962c18",
  "branch": "main",
  "dirty": false
 },
 "input": {
  "points_sha256": "ee6fa812706707676ad42206c206b3bae3dc4fff6521ed4d7fa9214b26d82118",
  "climatology_sha256": "2560faac1e449036670870bb110573c630e06d2faca0f7c0d8f5f2087165cd3c"
 },
 "output_sha256": "98c30d1d873f96c1175d0a57d46f343e26703808722c8032f7681ed7886dd11b",
 "cyclones": 25508,
 "without_24h_window": 1124,
 "windows_measured_again": 1891,
 "explosive": 2570,
 "basis": {
  "low": 1940,
  "centre": 630
 },
 "class_without_rate": 1218,
 "explosive_by_month": {
  "1": 137,
  "2": 150,
  "3": 200,
  "4": 229,
  "5": 284,
  "6": 277,
  "7": 309,
  "8": 254,
  "9": 231,
  "10": 186,
  "11": 161,
  "12": 152
 },
 "not_confirmed_before": {
  "cyclones": 359,
  "explosive_in_another_window": 58
 }
}
```

## 3. Outputs

New, in `/home/danilocs/south-atlantic-cyclone-catalogue/data/processed/`:

| File | Bytes |
|---|---|
| `catalogue_explosive_final.parquet` | 803,206 |
| `explosive_final_log.json` | 875 |
| `explosive_remeasured.csv` | 176,603 |

The seven older Parquet files kept their sha256.

Here: [`explosive_final.csv.gz`](explosive_final.csv.gz), 192,930 bytes, sha256 `1f8528da…a06604`; 25,508 rows, one per cyclone, the
same IDs as `catalogue_cyclones.parquet`. For whoever uses it:

- `explosive` empty (1,124): no class. `explosive` False with `rate`, `window_start` and `basis` empty (1,218): not explosive, no rate to show.
- Take the class from `explosive`, not from the rate: 4 cyclones just below 1 are rounded to 1.000.
- `window_start` is in UTC. It replaces the window in `explosive.csv.gz` and may differ from it for the same cyclone.

## 4. What failed

Nothing failed. Not measured: the volume read from ARCO-ERA5.
