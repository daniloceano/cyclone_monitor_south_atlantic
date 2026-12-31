# CM-15 — Run 03 report: site data made from the storage area (mandate [MANDATE-03.md](MANDATE-03.md))

Executed by Claude Code on Danilo's Mac, 2026-12-30 and 31. Nothing was deleted, moved or overwritten. Times are UTC (Brasília = UTC − 3 h); GB = 10⁹ bytes.

## Summary

- **The site data made from the storage area are the same as those in `/home`:** 1,491,602 files in each, none missing, none extra.
- Six files are not byte-identical. Five differ only in the date they were made. The sixth, `build_log.json`, differs in date, folder names and number of hard links (below).
- `finish_copy.sh` ran to `DONE` in 3 h 12 min, with no failure. The LEC was not slowed down.

## Connections

| | Start and end | Beside the MPAS project |
|---|---|---|
| First | 2026-12-31 01:29:24 to 01:29:33, exit 0 (30 December, 22:29 in Brasília) | 1 s after a watcher's query |
| Second | 2026-12-31 09:01:33 to 09:01:35, exit 0 (06:01 in Brasília), read only | 1 s after a watcher's query |

One ssh call each, first attempt. The second was made by the scheduling Danilo authorised, once; the repetition was not needed. **Both connections of this mandate are used up.**

## Steps

| Step | Start | Duration | Result |
|---|---|---|---|
| Sizes in `/home/danilocs` | 01:29:27 | 1 min | done; the list went only to Danilo |
| Last check of the copy | 01:30:23 | < 1 s | accepted: the only problem was the known false alarm of `build_log.json` |
| Build of the site data, code `a3196fb` | 01:30:23 | 2 h 26 min | done, basin intersections included |
| Manifest (sha256 of every new file) | 03:56:36 | 41 min | 1,491,602 files |
| Comparison with the build in `/home` | 04:37:19 | 15 s | passed |
| Sizes | 04:37:34 | 4 min | done |
| `DONE` | 04:41:32 | | |

## Comparison with `2026-12-29-cm14` of `/home`

The new files were read and compared with the manifest that the build in `/home` already had; the files in `/home` were not read again. It says nothing about the copy on the web machine.

| | Files |
|---|---:|
| In `/home` / in the storage area | 1,491,602 / 1,491,602 |
| Missing / extra | 0 / 0 |
| Same sha256 | 1,491,596 |
| Different only in the date | 5: `SOURCES.md`, `basin_intersections.json`, `catalogue_stats.json`, `summary.json`, `summary_south_america.json` |
| Different in something else | 1: `build_log.json` |

**What differs in `build_log.json`** (besides the end time, which the comparison ignores):

- `started_utc`: 2026-12-29 19:05:07 and 2026-12-31 01:30:30.
- `inputs`: the folders. **The sha256 of the six input files is the same in both.**
- `ocean`, `hard_links`: 0 in `/home`, all in the storage area (wind 61,392, waves 184,176, sea temperature 15,348). The ocean stores are in the storage area, so the build there links to
  them, while the one in `/home` had to copy them. Number of files, bytes, times, fields and period are the same.

## Sizes in the storage area

`$STO` = `/p1-sto-swell/danilocs`. Folders only: loose files directly in `processed/` are not in the list.

| Folder in `$STO` | Files | GB |
|---|---:|---:|
| `south-atlantic-cyclone-catalogue/raw` | 2,478 | 1.307 |
| `…/external` | 2 | 0.005 |
| `…/processed/era5` | 491,113 | 26.449 |
| `…/processed/era5_work` | 7,676 | 0.008 |
| `…/processed/ocean_sample` | 169 | 0.004 |
| `…/processed/ocean_work` | 8 | 0.031 |
| `…/processed/passage` | 86 | 1.225 |
| `…/processed/satellite` | 372,268 | 6.913 |
| `…/processed/satellite_values` | 366,763 | 20.556 |
| `…/processed/satellite_values_work` | 29,977 | 0.372 |
| `…/processed/satellite_work` | 29,977 | 0.280 |
| `…/processed/sst` | 15,716 | 1.087 |
| `…/processed/update_uncorrected` | 8 | 0.171 |
| `…/processed/v4` | 5 | 0.093 |
| `…/processed/waves` | 184,217 | 2.701 |
| `…/processed/wind025` | 61,433 | 7.131 |
| `cyclone_monitor_archive/backups` | 22,901 | 1.588 |
| `cyclone_monitor_archive/raw_wind10` | 15,974 | 0.468 |
| `cyclone_monitor_archive/received_data` | 505 | 0.730 |
| `cyclone_monitor_site_data/2026-12-29-cm14` | 1,491,603 | 65.409 |

The site build is largely hard links to the catalogue's files, so its 65.4 GB are not extra space. How much it really adds was not measured.

## Space

| Area | Free 31st 01:29 | Free 31st 09:01 | Used |
|---|---|---|---|
| `/home` | 239 G | **227 G** | 82 % |
| `/p1-swell` | 120 T | 120 T | 31 % |
| `/p1-sto-swell` | 318 T | 318 T | 17 % |

- **This project has 75.6 GB in `/home`** (measured at 01:29, files with several names counted once).
- `/home` lost another 12 G in 7 h 30 min. In that time this run wrote about 0.2 GB there; nothing else of this project was looked at after 01:30.
- By date, 2.6 GB of the project's files changed since 28 December. That number is a minimum: a file copied with its old date does not count.

## Pace of the LEC

| At (LEC's own reading) | Step | Seconds per time | Times done | Times left | Repeated requests |
|---|---|---:|---:|---:|---:|
| 01:29:08 | sizes in `/home` | 3.77 | 34,272 | 38,665 | 812 |
| 01:30:12 | last check, build | 3.77 | 34,288 | 38,649 | 812 |
| 03:56:06 | manifest | 3.77 | 36,640 | 36,297 | 812 |
| 04:37:02 | comparison, sizes | 3.77 | 37,296 | 35,641 | 812 |
| 04:40:45 | `DONE` | 3.77 | 37,360 | 35,577 | 812 |
| 09:01:17 | second connection | 3.78 | 41,408 | 31,529 | 813 |

- Times per minute: **16.1 while this run was going**, 15.5 after it ended. No failures.
- At 3.78 s, the 31,529 times left take 33 h: about 2027-01-01 18:00 (15:00 in Brasília), as estimated in [run 02](RUN_02_REPORT.md). Simple arithmetic; the deferred cyclones are not considered.

## Machine at the second connection

Load 104. Sessions: `lec-arco`, `lec-catalogue`, `lec-watch`. `cm15fin` had ended by itself. `cm14pub`, present in run 02, was no longer there; this run did not touch it.

## What failed

Nothing.

## Left on Swell

- In the storage area: `cyclone_monitor_site_data/2026-12-29-cm14`, with its `MANIFEST.sha256.txt`.
- In `/home/danilocs/cm15_tmp/`: `finish.state`, `finish.log`, `results/` (with `compare.json` and `new_manifest.txt`) and `site_test`, a git worktree of the site clone at `a3196fb`.
  With the journals of run 02, **they are the proof of the copy: keep them until T8.**
