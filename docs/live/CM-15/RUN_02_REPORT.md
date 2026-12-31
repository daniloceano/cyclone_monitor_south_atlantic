# CM-15 — Run 02 report: copy to the storage area (mandate [MANDATE-02.md](MANDATE-02.md))

Executed by Claude Code on Danilo's Mac, 2026-12-29 and 30. Nothing was deleted, moved or overwritten. Times are UTC (Brasília = UTC − 3 h); GB = 10⁹ bytes.

## Summary

- **The copy is complete, and every file is identical to its original:** 1,339,675 files, 59.16 GB, read again and compared by sha256.
- **The script stopped before the test build** (2026-12-30 06:40:27), at the last check, because of one file: `build_log.json`. **It is a false alarm of the check, not a damaged
  file:** two different files have that name (below).
- **Not made: the site build from the new place and its comparison (T5), and the list of sizes.** A corrected script and another connection are needed.
- The LEC was not slowed down.

## Connections

| | Start and end | Beside the MPAS project |
|---|---|---|
| First | 2026-12-29 19:00:41 to 19:00:50, exit 0 | 1 s after a watcher's query |
| Second | 2026-12-31 01:09:18 to 01:09:31, exit 0 (30 December, 22:09 in Brasília) | just after the watcher's query |

One ssh call each, first attempt, no error; mine are closed. At the second, a shared connection to Swell was already open on the Mac, taken to be the MPAS project's. It was
neither used nor closed; **Danilo authorised connecting with it open**. **Both connections of this mandate are used up.**

Before the start: no other run of the project besides the LEC, `b8ee97b` and the reference manifest present, `storage.py` equal to the catalogue's `main`, destinations absent.

## Copy and check

At most 10 MB/s, one step at a time, lowest priority. `$STO` = `/p1-sto-swell/danilocs`.

| Step | Destination in `$STO` | Files | GB | Copy, start (duration) | Check (duration) | Equal to the original | Equal to a manifest |
|---|---|---:|---:|---|---|---|---|
| `raw_v4` | `south-atlantic-cyclone-catalogue/raw/gramcianinov_v4` | 1,972 | 0.577 | 29th 19:00:44 (1 min) | 4 s | **all** | 1,968 of 1,968 listed |
| `raw_update` | `…/raw/gramcianinov_update_2026-12-16` | 506 | 0.730 | 19:01:54 (1 min) | 2 s | **all** | 505 of 505 listed |
| `external` | `…/external` | 2 | 0.005 | 19:03:09 (1 s) | < 1 s | **all** | — |
| `received` | `cyclone_monitor_archive/received_data` | 505 | 0.730 | 19:03:10 (1 min) | 2 s | **all** | — |
| `wind10` | `cyclone_monitor_archive/raw_wind10` | 15,974 | 0.468 | 19:04:25 (10 min) | 12 s | **all** | — |
| `mac_copy` | `cyclone_monitor_archive/backups` | 22,901 | 1.588 | 19:14:54 (11 min) | 19 s | **all** | — |
| `processed` | `…/processed` | 1,297,815 | 55.063 | 19:26:01 (10 h 29 min) | 30th 05:55:26 (45 min) | **all** | 1,230,144 of 1,230,145; the other is the false alarm |
| **Total** | | **1,339,675** | **59.161** | | | | |

- No source changed during the copy, no file is missing, none is only in the destination.
- `processed` went at 34 files/s and 1.46 MB/s, below the 47 files/s of the test in [run 01](RUN_01_REPORT.md): 10 h 29 min instead of 7 h 40 min. The 10 MB/s limit was not what held it.
- Not copied, as the mandate says: the old samples and the LEC.
- The check empties Swell's memory of each file before reading it, but not that of the storage server: part of the reading may not have come from the disks.

## Why it stopped

```
"compared_with_manifest": 1230145, "problems": 1, "first_problems": ["different from the manifest: build_log.json"], "pass": false
```

- The catalogue's `processed/build_log.json` is written by `build_catalogue.py`; the site build's `data/build_log.json`, the one in the manifest of `2026-12-23-cm11`, by
  `build_site_data_from_catalogue.py`. The check looks files up by name after the prefix `data/`, so it compared two files that were never the same.
- The count agrees: 491,113 ERA5 files, 372,268 images and 366,763 satellite values are 1,230,144; with `build_log.json`, 1,230,145.
- In `storage.py verify`, a copy different from its original gives another message ("different content"). There is none.
- `results/verify_processed.json` was not written, only its `.tmp`, so the same script would stop at the same place again.

### For the next script (the child decides)

1. **This check:** do not compare `build_log.json` with the site's manifest. It cannot simply be excluded from the check, because it is already in the destination and should be there.
   To avoid another 45 minutes of reading, the result in the `.tmp` can be accepted when that is its only problem.
2. **The final comparison would stop too**, for another false alarm (seen in the code and in the Mac's copy of the published data). It accepts only a different date at the top level of a `.json`, but:
   - `SOURCES.md` has the date in its text (`_Generated 2026-12-23 02:09:34._`) and is not a `.json`;
   - `basin_intersections.json` has it one level down, in `metadata.generated`.

   Claude Code noticed this one before the start and told Danilo; the first one, only now.

## Site build and comparison with the published build

**Not made.** There is no `cm15-test` folder and no temporary worktree, so there is no `build_log.json` of the test to compare. The published one (`2026-12-23-cm11`) was read: commit `b8ee97b`,
372,268 images, 366,763 values.

## Pace of the LEC

One row per line of `copy.state` (joined when the reading is the same); the LEC's own average since its restart.

| At | Step | Seconds per time | Times done | Times left | Repeated requests |
|---|---|---:|---:|---:|---:|
| 29th 19:00:44 | copy `raw_v4` | 3.93 | 4,976 | 67,961 | 0 |
| 19:01:50 | check `raw_v4` | 3.93 | 4,992 | 67,945 | 0 |
| 19:01:54 | copy `raw_update` | 3.93 | 5,008 | 67,929 | 0 |
| 19:03:07 | check `raw_update` | 3.93 | 5,024 | 67,913 | 0 |
| 19:03:09 | copy and check `external`, copy `received` | 3.93 | 5,024 | 67,913 | 0 |
| 19:04:23 | check `received`, copy `wind10` | 3.93 | 5,040 | 67,897 | 0 |
| 19:14:42 | check `wind10`, copy `mac_copy` | 3.93 | 5,200 | 67,737 | 0 |
| 19:25:42 | check `mac_copy`, copy `processed` | 3.93 | 5,360 | 67,577 | 0 |
| 30th 05:55:26 | check `processed` | 3.82 | 15,424 | 57,513 | 132 |
| 31st 01:08:19 | second connection | 3.77 | 33,952 | 38,985 | 812 |

- Times per minute: 15.3 before the copy (run 01), **16.0 during the copy of `processed`**, 16.1 from then to the second connection. No failures.
- Last block of `m03_followup.log` (31st 01:02:32): 16,958 complete by the Google route, 64 by the CDS route, 83 reused, 4 being computed, 507 deferred, 7,894 pending.
- At 3.77 s, the 38,985 times left take 41 h: **about 2027-01-01 18:00** (15:00 in Brasília). Simple arithmetic; the deferred cyclones are not considered.

## Machine, network and space at the second connection

- Load 105. Sessions: `cm14pub`, `lec-arco`, `lec-catalogue`, `lec-watch`. **`cm15copy` had ended.** `cm14pub` and the folder `2026-12-29-cm14` were not touched.
- **Network in 5 s: 410 MB in and 5 MB out**, about 82 and 1 MB/s, close to what the LEC says it receives (73 MB/s). At that moment the network was not slow in general; the speed of a single
  connection to the outside, which was CM-14's problem, was not measured. The storage area answered at once.

| Area | Free 29th 18:34 | Free 31st 01:09 | Used |
|---|---|---|---|
| `/home` | 274 G | **240 G** | 81 % |
| `/p1-swell` | 120 T | 120 T | 31 % |
| `/p1-sto-swell` | 318 T | 318 T | 17 % |

**`/home` lost another 34 G in about 30 h.** This run wrote only 0.2 GB there (journals and logs). CM-14's new site build is part of it (about 11 GB are copied, says its mandate); the rest
was not looked into.

## What failed

Only the check of `build_log.json` described above, and with it the steps after it. The list of sizes was not made; the sizes in the table come from the copy itself.

## Left on Swell

- In the storage area: the copies in the table. The originals are all in their places.
- In `/home/danilocs/cm15_tmp/`: `copy.state`, `copy.log`, `journals/` (sha256 of every file, 0.18 GB) and `results/`. **The journals are the proof of the copy: keep them until T8.**
