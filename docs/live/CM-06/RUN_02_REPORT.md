# CM-06 — Run 02 report (mandate [MANDATE-02.md](MANDATE-02.md))

Executed by Claude Code on Danilo's Mac on 2026-12-22, Swell through ssh with key. No key
value was printed, copied or committed. Nothing published on MASTER. Times in UTC.

**Result:** the ARCO-ERA5 route passed its gate and runs next to the CDS since 12:41.
Projected end of the whole catalogue: **about 28 December** (range 27 to 29), if Swell
runs without interruption. **Still open:** the 13 against 37 level queue test (step 1b) has
finished 6 of 20 cyclones, so its rule has not been applied; the CDS route stays at 37.

## 1. Store and gate

**Store:** `gs://gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3`, read by
anonymous HTTPS. Hourly from 1940 to 2026, 0.25°, the same 37 levels as the CDS request,
float32. One Blosc/LZ4 chunk per variable and hour (37 × 721 × 1440), 80 to 127 MB each,
about 531 MB per time for the 5 variables.

**Reading only the needed latitudes.** Whole chunks would mean about 65 TB, or 15 days at
50 MB/s, which fails the 10-day limit. Each chunk is made of independent 512 KB blocks, so
the extractor asks only for those that hold the latitudes in use (40 % of the rows on
average): about 276 MB per time. For one time and all 5 variables the values were
identical, bit for bit, to those of the whole chunk.

### Read rate from Swell

| Connections | 4 | 8 | 16 | 32 | 64 | 96 | 128 |
|---|---|---|---|---|---|---|---|
| 13 MB requests (MB/s) | 21.5 | 36.0 | 49.6 | 50.3 | – | – | – |
| 1.5 MB requests, as used (MB/s) | – | – | – | 29.1 | 50 | 56.8 | 62.6 |

Small requests need more connections, so counts above the mandate's 32 were also tried. In
production, 64 connections reached 69 MB/s (3.8 s per time).

### Effect on CM-10 and CM-11

| Extractor | CM-11 read rate | CM-11 speed kept | ARCO times per minute |
|---|---|---|---|
| off | 13.8 MB/s | 100 % | – |
| 32 connections | 12.5 MB/s | 90 % | 8 |
| **48 connections** | 8.3 MB/s | 60 % | 10 |
| 64 connections | 1.9 MB/s | 14 % | 14 |

Windows of 60 s (28 s with the extractor off), so the figures are indicative. The mandate
allows a slowdown of up to half, so the extractor uses **48 connections while CM-11 runs**
and goes back to 64 by itself when CM-11 ends.

**CM-11 was slowed beyond the limit for about an hour** (12:46 to 13:50): 34 min per 50
groups instead of 8 to 9. A first measurement had wrongly cleared 64 connections, because it
was taken while the extractor was still loading tracks. CM-10 kept its pace (0.39 times per
second against an average of 0.40).

### Equivalence

**Fields**, largest difference over 37 levels and 2 times per file:

| CDS file | t (K) | u (m/s) | v (m/s) | w (Pa/s) | z (m²/s²) |
|---|---|---|---|---|---|
| 19800539 (1980, high latitude) | 0.0007 | 0.0018 | 0.0010 | 0.00020 | 0.56 |
| 20150290 (2015, large box) | 0.0007 | 0.0011 | 0.0011 | 0.00022 | 0.47 |
| 20200928 (2020) | 0.0007 | 0.0012 | 0.0012 | 0.00017 | 0.31 |

Differences appear at nearly every point and are at most 8 × 10⁻⁵ of the field's range in
the box, the size expected from GRIB packing. The full table by level is in `fields.csv`.

These are not the three cyclones used for the LEC terms: the ERA5 files of complete
cyclones are deleted, so the fields were compared with CDS files still on disk.

**LEC terms**, difference of time means / max(|mean|, std):

| Term | 19790131 (short, 8 steps) | 20200264 (long, 98 steps) | 20200500 (to 74.9° S, 33 steps) |
|---|---|---|---|
| Az | 7.0e-07 | 1.6e-06 | 1.4e-06 |
| Ae | 5.1e-09 | 3.0e-07 | 1.4e-07 |
| Kz | 5.1e-08 | 1.2e-08 | 1.0e-08 |
| Ke | 1.0e-07 | 1.2e-08 | 1.7e-08 |
| Cz | 5.8e-06 | 1.8e-06 | 7.6e-07 |
| Ca | 7.8e-07 | 2.6e-07 | 1.1e-06 |
| Ck | 1.6e-06 | 1.6e-07 | 5.9e-07 |
| Ce | 2.8e-06 | 3.5e-07 | 1.6e-06 |
| BAz | 8.6e-06 | 4.8e-06 | 4.1e-06 |
| BAe | 3.1e-06 | 1.1e-06 | 3.9e-07 |
| BKz | 6.3e-06 | 4.6e-07 | 2.3e-06 |
| BKe | 8.8e-07 | 1.8e-06 | 3.2e-06 |
| BΦZ | 2.9e-05 | 3.3e-06 | 1.1e-05 |
| BΦE | 1.4e-07 | 4.2e-06 | 4.0e-06 |
| Gz | 5.6e-05 | 5.5e-06 | 1.2e-05 |
| Ge | 2.7e-06 | 1.5e-06 | 1.8e-06 |
| RGz | 1.3e-05 | 8.6e-06 | 3.4e-06 |
| RGe | 5.1e-06 | 6.1e-07 | 9.1e-07 |
| RKz | 8.1e-06 | 3.1e-07 | 2.1e-06 |
| RKe | 1.6e-06 | 1.6e-06 | 3.6e-06 |

The largest of all columns is the mass term `M`, 1.6e-04. At single time steps the largest
scaled difference of any column is 3.7e-03 (20200264). 20200264 and 20200500 are results
reused from the corrected run, which used the CDS.

### Gate

| Condition | Result |
|---|---|
| Fields differ only by rounding | yes |
| Energy contents and conversions ≤ 0.1 % | yes, worst 0.0006 % |
| ARCO alone ≤ 10 days | yes, about 6.7 days at the 59 MB/s of the test |

## 1b. CDS queue, 13 against 37 levels — not finished

20 cyclones of 2 days each, one key per cyclone, all submitted at 12:04. State at 13:46:

| | 13 levels | 37 levels |
|---|---|---|
| Cyclones finished | 2 of 10 | 4 of 10 |
| Total time of those | 283 and 347 s | 462 to 690 s |
| Queue wait of the first request | 22 to 221 s | 22 to 250 s |
| Run time per request, median | 34 s | 75 s |
| Second request still in the queue | 8, for over 1.5 h | 6, for over 1.5 h |

So far 13 levels halve the run time but not the wait: both groups are held up by the
second request of the same key. The medians the rule needs do not exist yet. The test goes
on in `tmux` session `lec-levels`; it reserves 20 keys, which leaves 7 to the CDS route
until it ends.

## 2. Code

- [lec-climatology-rerun PR #2](https://github.com/daniloceano/lec-climatology-rerun/pull/2)
  (same PR as mandate 01, not merged): `arco_extract.py`, `compare_arco.py`,
  `levels_queue_test.py`, scheduler, monitor. Tests: 84 passed, 1 skipped.
- [Catalogue PR #10](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/10)
  (not merged): registry entry `era5_arco_0p25_37lev`.

**No cyclone twice:** each cyclone belongs to the first route that creates `claims/<id>`,
an atomic step. The scheduler remains the only writer of the database during the run; the
extractor hands files over through `ready/`.

**Provenance:** columns `source` (`cds`, `arco`, `reused`) and `levels`;
`provenance/<id>.json`; `arco/times.jsonl` with the ETag of every chunk.

## 3. Production

| 13:46, about 1 h after the start | CDS | ARCO |
|---|---|---|
| Cyclones completed in the last hour | 3 | 154 |
| Position in the record | from 2020 backwards | 2 May 1979 |
| Rate | 7 downloads active | 69 MB/s, 3.8 s per time |

Buffer 11 GB of the 200 GB allowed. Median compute time 40 s per cyclone. No failure
pending. About 121,600 times are left: some 7 h at 48 connections while CM-11 runs, then
5 to 6 days at 64. The CDS adds little at its present rate.

## What failed

- **Task limit on Swell.** Some toolkit runs crashed at start because each process opened
  64 or more BLAS threads and the user's limit of 4,096 tasks was reached. Now one thread
  per process; a cyclone recomputed that way gave byte-identical files. The affected
  cyclones were recomputed.
- **`retry-failures`** could leave a cyclone waiting for a route that would not take it;
  fixed, with a test.
- **CM-11 slowed too much** for about an hour, as described above.

## Swell paths

Run root `/p1-swell/danilocs/lec_catalogue_v1`; equivalence files in `arco/equivalence/`;
queue test in `levels_test/`; start scripts `logs/start_catalogue.sh` and
`logs/start_arco.sh`. Sessions: `lec-catalogue`, `lec-arco`, `lec-levels`.

## Acceptance criteria

- [x] Store identified; read rates measured. CM-10 not hurt; CM-11 was, for about an hour,
      and is now within the limit.
- [ ] CDS queue measured with 13 and 37 levels; rule applied: **running**.
- [x] Equivalence on 3 cyclones; gate passed.
- [x] Extractor and scheduler change with tests; PRs open.
- [x] Both routes running; no cyclone computed twice.
- [x] This report and the TASKS lines on `main`.

---

# Mandate 03, 2026-12-29: failed CDS cyclones handed to the Google route

[MANDATE-03.md](MANDATE-03.md), by Claude Code on Danilo's Mac. Times in UTC.

**Result:** the CDS route is off and there are no `FAILED_*` cyclones. The 1,427 failed cyclones, and 8 more
held by the CDS route, are `PENDING` for the Google route. `lec-arco` resumed exactly where it stopped, and no
cyclone was left behind the walk. **Projected end: between 1 January 22:00 and 2 January 16:30.**

**Connection:** one, 13:19:49 to about 13:39, opened after a query of an MPAS watcher had ended. The watchers went on
beside it. Nothing of MPAS or of the waves (`cm14finish`) was touched.

## What was done

| Time | Step |
|---|---|
| before | Tests on the Mac at `e557ba9` ([PR #2](https://github.com/daniloceano/lec-climatology-rerun/pull/2)): 87 passed, 1 skipped |
| 13:28 | Checkout on Swell updated from `b5544ca` to `e557ba9`; graceful stop of the scheduler, which left within about 85 s |
| 13:30 | `config.json` backed up to `config.json.before_m03`; `cds_route_enabled: false` |
| 13:30 to 13:31 | `retry-failures --to-route arco` |
| 13:31:19 | `lec-arco` stopped cleanly, no failures, `next_time` 1996-01-08 15:00 |
| 13:31:32 | Scheduler and `lec-arco` started again with their usual scripts, 64 connections |
| 13:31:47 | `lec-watch` started |

**One download was ended, with Danilo's authorisation (13:28:35).** The CDS download of 20180341 still needed 3 days
of data at 3 to 4 h each, so the graceful stop would have taken about 10 h with no cyclone computed meanwhile.
The mandate said to stop and report in that case; Danilo was asked during the connection and chose to end that
download only. Its 1.35 GB of daily files are still in `era5/daily/20180341` and are not used.

## Cyclones handed over

| Previous error | Cyclones |
|---|---:|
| `HTTPSConnectionPool(host='cds.climate.co…` | 1,422 |
| `500 Server Error: Internal Server Error` | 5 |
| 20180341, the download ended above (listed as `OK`) | 1 |
| **Handed over, CDS claim released** | **1,428** |

**Seven more CDS claims released:** 20180336, 20180339, 20180342, 20180343, 20180344, 20180346 and 20180347 were
`PENDING`, not failed, but still held a CDS claim. `retry-failures` does not cover that case, and with the CDS route off
no route would have computed them. None had data. Claims released in total: 1,435.

**Behind the walk:** 0 cyclones, so no hand-over with `extract` was needed.

## Checks at 13:38:47, 7 min after the restart

| State | Source | Cyclones |
|---|---|---:|
| `COMPLETE` | arco | 10,094 |
| `COMPLETE` | cds | 64 |
| `COMPLETE` | reused | 83 |
| `DEFERRED` | none | 507 |
| `PENDING` | none | 14,762 |
| `FAILED_*` | none | 0 |
| **Total** | | **25,510** |

- The 1,428 cyclones are `PENDING` without a claim, and no `PENDING` cyclone holds a CDS claim.
- One extractor (with its 4 packing subprocesses) and one scheduler. 18 cyclones completed since the restart.
- The first time read after the restart was 1996-01-08 15:00, the `next_time` of `state.json`.
- `status.txt` was refreshed by the restart (13:31:34); its next 30 min update was not awaited.

## Rate and projected end

`lec-arco` read at 56 MB/s (4.9 s per time) on average before the restart and at 65 MB/s (4.0 s) in the first minutes
after it; the check of 28 December had found 42 MB/s. The large waves run ended at 08:24 today and its repetition uses only
2 connections, which fits the idea that the two runs shared the network, but this was not tested.
72,873 times were left at 13:38: 3.3 days at 4.0 s, 4.1 days at 4.9 s.

## Left on Swell

In `/p1-swell/danilocs/lec_catalogue_v1/logs/`:

- **`m03_followup.log`**: counts, extractor progress and number of processes, every 30 min until 2026-12-31 13:32
  (`tmux` session `lec-watch`, script `m03_followup.sh`). To be read at the next authorised connection.
- `m03_requeue.sh` and `m03_requeue.log`: the change of configuration and the hand-over.

## Acceptance criteria

- [x] `lec-arco` restarted at its `next_time`; one extractor; nothing behind the walk.
- [x] Scheduler restarted with the CDS route off; `cm14ocean` / `cm14finish` untouched.
- [x] Failed CDS cyclones `PENDING` without claims; no new `FAILED_*`.
- [x] One connection, now closed; MPAS untouched; `lec-watch` running.
- [x] Report and TASKS line on `main`. **For the child conversation:** tell the CM-15 thread that the connection is closed.
