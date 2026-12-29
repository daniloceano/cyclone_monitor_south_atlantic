# CM-15 — Run 01 report: inventory and test of the storage area (mandate [MANDATE-01.md](MANDATE-01.md))

Executed by Claude Code on Danilo's Mac, 2026-12-29. Nothing that existed was copied, moved, changed or deleted. Written on Swell: the work folder
`/home/danilocs/cm15_tmp/` and three test folders in the storage area, which the tool removed. Times are UTC (Brasília = UTC − 3 h). GB = 10⁹ bytes,
except in the `df` table.

## Summary

- **Hard links work, and space and number of files are far more than enough.** Quota and backup: **not known**.
- **Slowest writing: 47.2 files/s. Projected copy of the catalogue's data: about 7 h 40 min** (1,301,621 files, 56.4 GB), without the check afterwards.
- **No folder of this project explains the growth of `/home`:** all of them together have about 63 GB, and what changed in them since 28 December is below 1 MB.
- **`raw/wind10/` was found only in the old clone** `/p1-swell/danilocs/cyclone_monitor_south_atlantic`; the safety copy of the Mac does not have it. Do not
  delete that clone before this is settled.

## Connections

| | Start and end | Beside the MPAS watchers |
|---|---|---|
| First | 13:49:13 to 13:49:21, exit 0 | 1 s and 47 s after their last queries |
| Second | 18:34:26 to 18:34:29, exit 0 | 1 s and 234 s after |

One ssh call each, first attempt, no error, no shared connection; no ssh to Swell was left on the Mac. Nothing of MPAS was touched. The exception of
2026-12-29 is used up: any other connection asks Danilo again.

## 1. State of the machine and pace of the runs

Up since 2026-12-11. Load 94.2 at the first connection and 93.6 at the second, so **the speeds below were measured on a busy machine**.

| | First, 13:49 | Second, 18:34 |
|---|---|---|
| LEC, seconds per time | 3.83 (only 224 times since its restart) | 3.92 |
| LEC, times left | 72,713 | 68,345 |
| LEC, failures / repeated requests | 0 / 0 | 0 / 0 |
| Waves | repeating 5,228 failed times | **`DONE` at 17:14:29** ([CM-14's report](../CM-14/RUN_01_REPORT.md)) |
| `tmux` | `cm14finish`, `lec-arco`, `lec-catalogue`, `lec-watch` | the three `lec-*` |

- The LEC did 4,368 times between its two readings (13:48:23 and 18:33:57): **15.3 per minute**. The half-hourly blocks of `m03_followup.log` that were
  read, 15:31 to 18:31, stay between 3.92 and 3.94 s. There is no reading from just before the inventory, so its effect was not measured.
- In the last block (18:31:53): 10,992 cyclones complete by the Google route, 64 by the CDS route, 83 reused; 2 being computed, 507 deferred, 13,862 pending.
- **At 3.92 s, the 68,345 times take 74 h: about 2027-01-01 21:00.** Simple arithmetic, not the scheduler's projection, and the deferred cyclones are not
  considered. **It is after the 31 December of [DECISIONS.md](../DECISIONS.md)**, for CM-06 to look at.

## 2. Space, number of files, quota and backup

As printed by `df -h` (binary units):

| Area | Size | Free 13:49 | Free 18:34 | Used | Inodes free | Type and options |
|---|---|---|---|---|---|---|
| `/home` | 1.3 T | 279 G | 274 G | 78 % | 83 million (5 % used) | ext4, `rw,relatime,stripe=32` |
| `/p1-swell` | 182 T | 120 T | 120 T | 31 % | 3.0 billion (2 % used) | ext4, `rw,relatime,stripe=256` |
| `/p1-sto-swell` | 400 T | 318 T | 318 T | 17 % | 4.2 billion (2 % used) | nfs4, `rw,relatime,vers=4.2,rsize=1048576,wsize=1048576,hard,proto=tcp,timeo=600,retrans=2,sec=sys` |

- **Quota: not known.** The `quota` command is not installed and the area is a network mount, so a limit may exist on the server without being seen from here.
- **Backup and how long files are kept: not known.** No README and no snapshot folder at the top of the area or of `danilocs/`.
- A question to IT would settle both.

### Growth of `/home`

356 GB free on 28 December, 279 on the 29th at 13:49 and 274 at 18:34. **The inventory, made at 13:53, does not explain it by any folder of this project:**

- all the folders of the project in `/home` take about 63 GB, hard links counted once;
- the catalogue data, the site builds and the site clone last changed on 23 December or before;
- since 28 December only `cm12_tmp`, `cm14_tmp` and `cm15_tmp` changed, all three below 1 MB together.

The 5 GB between the two connections are after the inventory, so they were not looked at by folder. The cause is outside the folders measured; other
projects' folders were not looked at, as ordered.

## 3. Speed of the storage area

1,500 real files of each kind, from `/home` to the storage area, one process at the lowest priority. Every file read back was identical.

| Kind | Mean size | Writing | Reading | Hard links | One tar |
|---|---|---|---|---|---|
| Satellite images (`satellite/ir`) | 20.6 kB | 52.7 files/s, 1.09 MB/s | 4,318 files/s, 89 MB/s | **work**, 174/s | 3,485 files/s, 72 MB/s |
| Satellite values (`satellite_values/ir`) | 66.1 kB | **47.2 files/s**, 3.12 MB/s | 2,715 files/s, 179 MB/s | **work**, 161/s | 2,781 files/s, 184 MB/s |
| ERA5 (`era5/msl`) | 41.0 kB | 52.2 files/s, 2.14 MB/s | 3,893 files/s, 160 MB/s | **work**, 164/s | 3,400 files/s, 140 MB/s |

- **Projected copy: 1,301,621 files ÷ 47.2 files/s = 27,600 s, about 7 h 40 min.** The ocean stores are not in it.
- Writing includes reading the original and forcing each file to disk. `storage.py copy` does not force each file but writes a journal and renames, so its speed may differ.
- Reading is probably from the memory of the storage server: the tool can only empty the memory of Swell. Do not use it to project the check.
- The speed depends on the number of files, not on their size: a single tar is more than 50 times faster.
- A site build made again by hard links would take about 2 h 10 min for its 1.23 million files at 161 links/s, if that speed holds.

**For the gate (decision of the child):** hard links work; the inventory of everything measured, LEC included, is below 0.2 TB for 318 TB free; projected copy below 24 h.

## 4. Inventory

Made at 13:53 (LEC at 13:54). "Not shared" = not already counted in a line above by hard link. No unreadable entry. "Used by" joins the
processes seen and the mandates in `docs/live/`. The last column is a **proposal**; nothing is deleted without Danilo's specific ok.

### Catalogue data (`/home/danilocs/south-atlantic-cyclone-catalogue/data`)

| Folder | Files | GB | Not shared | Last change | Used by | Can be made again? | Proposal |
|---|---:|---:|---:|---|---|---|---|
| **total** | **1,301,621** | **56.418** | **56.418** | 2026-12-23 | CM-14 mandate 02 and later site builds | see below | **moves** |
| `raw/gramcianinov_v4` | 1,972 | 0.577 | 0.577 | 2026-12-15 | catalogue | **no** | moves |
| `raw/gramcianinov_update_2026-12-16` | 506 | 0.730 | 0.730 | 2026-12-16 | catalogue | **no** | moves |
| `external/natural_earth` | 2 | 0.005 | 0.005 | 2026-12-15 | catalogue | yes, public download | moves |
| `processed/era5` | 491,113 | 26.449 | 26.449 | 2026-12-22 | site builds | yes, download again (`make_era5_fields.py`) | moves |
| `processed/satellite_values` | 366,763 | 20.556 | 20.556 | 2026-12-22 | site builds | yes, download again (`make_satellite_values.py`) | moves |
| `processed/satellite` (old images) | 372,268 | 6.913 | 6.913 | 2026-12-19 | site builds still need them (F4 of [TASKS.md](TASKS.md)) | yes, download again; the 5,500 true-colour ones from GOES-16 | moves; candidate to delete only after F4's change of code |
| `processed/satellite_values_work` | 29,977 | 0.372 | 0.372 | 2026-12-22 | nothing seen | made by the run | moves; candidate to delete later |
| `processed/satellite_work` | 29,977 | 0.280 | 0.280 | 2026-12-19 | nothing seen | made by the run | moves; candidate to delete later |
| `processed/era5_work` | 7,676 | 0.008 | 0.008 | 2026-12-22 | nothing seen | made by the run | moves; candidate to delete later |
| `processed/update_uncorrected` | 8 | 0.171 | 0.171 | 2026-12-16 | nothing seen; previous build kept by CM-04 | yes, from `raw/` with the older rule | candidate to delete |
| `processed/v4` | 5 | 0.093 | 0.093 | 2026-12-15 | kept by CM-04 mandate 03 | yes, from `raw/` | moves |
| `processed/era5_sample`, `era5_sample_work`, `satellite_sample_work`, `satellite_values_sample_work` | 1,324 | 0.044 | 0.044 | 2026-12-21 | nothing seen | yes, samples | candidates to delete |

The remaining files, up to the total, are the tables at the top of `processed/`. They move.

### Site

| Folder | Files | GB | Not shared | Last change | Used by | Can be made again? | Proposal |
|---|---:|---:|---:|---|---|---|---|
| `/home/danilocs/cyclone_monitor_site_data` (total) | 2,342,046 | 91.468 | 3.168 | 2026-12-23 | — | — | — |
| `…/2026-12-23-cm11` | 1,230,280 | 54.678 | 0.761 | 2026-12-23 | CM-14 mandate 02 and T5 compare with it | yes, build | **stays** until both are done |
| `…/2026-12-23-cm10` | 739,167 | 28.179 | 0.710 | 2026-12-23 | no mandate still to run found | yes, build | candidate to delete |
| `…/2026-12-20-cm05` | 372,406 | 7.575 | 0.662 | 2026-12-20 | no mandate still to run found | yes, build | candidate to delete |
| `…/2026-12-16-b` | 96 | 0.570 | 0.570 | 2026-12-17 | no mandate still to run found | yes, build | candidate to delete |
| `…/2026-12-16` | 97 | 0.466 | 0.466 | 2026-12-16 | no mandate still to run found | yes, build | candidate to delete |
| `/home/danilocs/cyclone_monitor_site_repo` | 2,258 | 1.090 | 1.090 | 2026-12-23 | CM-14 mandate 02 | yes, `git clone` (local changes not checked) | stays |

The catalogue comes first in the inventory, so the builds show only what is theirs. **Deleting the four old builds would free about 2.4 GB, not 37 GB**; and while
a build exists, deleting the originals of the catalogue frees no space for the files it shares.

### Received files, safety copy, old clone

| Folder | Files | GB | Not shared | Last change | Used by | Can be made again? | Proposal |
|---|---:|---:|---:|---|---|---|---|
| `/home/danilocs/received_data` | 505 | 0.730 | 0.730 | 2026-12-16 | input of CM-04 | **no** | moves |
| `/home/danilocs/backups/cyclone_monitor` | 22,901 | 1.588 | 1.588 | 2026-12-15 | safety copy of the Mac (I-14) | **no** | moves; see the note |
| `/p1-swell/danilocs/cyclone_monitor_south_atlantic` | 55,339 | 4.133 | 4.133 | 2026-08-20 | nothing seen; left as it was by CM-04 | the code, yes; **`data/raw/wind10/`, not known** | **stays** until `raw/` is compared |

- **Safety copy:** `/home` and the storage area are different filesystems. Keeping one copy in each protects more than moving the only one, above all while the backup of the storage area is not known.
- **Old clone:** its `data/raw/` has `wind10/` (15,974 files, 0.468 GB) and `wind100/` (15,975 files, 0.473 GB). [The safety copy](../CM-03/BACKUP_I14.md) has `wind100/` but says
  that `wind10/` did not exist on the Mac. In the folders measured here, this is the only `wind10/`. `node_modules` and `.next` (0.47 GB) can be made again.

### Work folders of the fronts

| Folder | Files | GB | Last change | Used by | Proposal |
|---|---:|---:|---|---|---|
| `/home/danilocs/g04_scratch/cm04_03` | absent | | | | — |
| `/home/danilocs/g04_scratch/cm05_03` | 45 | 0.002 | 2026-12-20 | nothing seen | candidate to delete (scripts and logs) |
| `/home/danilocs/cm05_tmp` | 31 | 0.007 | 2026-12-19 | nothing seen | candidate to delete |
| `/home/danilocs/cm08_tmp` | 186 | 0.005 | 2026-12-22 | clone used by CM-08's mandates | stays until CM-08 closes |
| `/home/danilocs/cm10_tmp` | 21 | 0.099 | 2026-12-23 | logs quoted by CM-10's report | candidate to delete, keeping the logs |
| `/home/danilocs/cm11_tmp` | 10 | 0.228 | 2026-12-23 | logs quoted by CM-11's report | candidate to delete, keeping the logs |
| `/home/danilocs/cm12_tmp` | 10 | < 0.001 | 2026-12-28 | CM-12 mandate 01, if resumed | stays |
| `/home/danilocs/cm14_tmp` | 18 | < 0.001 | 2026-12-29 | CM-14, running at the time | stays |
| `/home/danilocs/cm15_tmp` | 7 | < 0.001 | 2026-12-29 | this mandate | stays until T8 |

Nothing in them is shared by hard link with the folders above. No `cm06_tmp`, `cm07_tmp`, `cm13_tmp` or the like was found.

### Storage area and LEC

| Folder | Files | GB | Last change | Used by | Proposal |
|---|---:|---:|---|---|---|
| `/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue` | 250,592 | 11.931 | 2026-12-29 | CM-14 | **stays** (already in place) |
| `…/processed/wind025` | 61,433 | 7.131 | 2026-12-23 | CM-14 | stays |
| `…/processed/waves` | 173,221, **not final** | 2.539 | 2026-12-29 | CM-14, still being filled; final: 184,217 files, 2.701 GB | stays |
| `…/processed/passage` | 43, wind only | 1.141 | 2026-12-23 | CM-13 | stays |
| `…/processed/sst` | 15,716 | 1.087 | 2026-12-24 | CM-14 | stays |
| `…/processed/ocean_work` | 8 | 0.030 | 2026-12-29 | CM-14 | stays until CM-14 closes |
| `…/processed/ocean_sample` | 169 | 0.004 | 2026-12-23 | CM-14's sample | candidate to delete |
| `/p1-swell/danilocs/lec_catalogue_v1` | 357,674 | 88.177 (65.937 without repeated hard links) | running | CM-06, 11 processes | **stays**; T7, after CM-06 |

- LEC, larger parts: `era5` 44.2 GB, `arco` 27.3, `compute_inbox` 8.5, `lec_results` 6.8, `logs` 1.3. It changes all the time, so this is one moment of it. **One of its
  folders holds access credentials** (sizes and dates seen, nothing opened): leave it out of any copy.
- The LEC's code runs from another folder, `/p1-swell/danilocs/lec-climatology-rerun-cm06`, which was not in the mandate and **was not measured**. T7 needs it.
- **One process to be careful with:** a `tmux` process started by CM-10 on an earlier day has the catalogue clone as its folder. It is probably the `tmux` server that holds every
  session, the LEC's included (not confirmed). Do not stop it because it "uses" the clone.
- **Crontab:** one line, a monitor of another project every 6 h; it does not point to these folders.

## 5. Symbolic links and unreadable entries

- **Top level of `/home/danilocs`: no symbolic link.**
- **Inside the folders: 16**, all in `site/node_modules/.bin/` of the old clone, relative and pointing inside `node_modules`: `autoprefixer`, `baseline-browser-mapping`,
  `browserslist`, `cssesc`, `jiti`, `loose-envify`, `nanoid`, `next`, `resolve`, `sucrase`, `sucrase-node`, `tailwind`, `tailwindcss`, `tsc`, `tsserver`, `update-browserslist-db`.
  None in the catalogue data, so `storage.py copy` will not stop there.
- **Unreadable entries: 0**, in the LEC too.

## 6. What failed

Nothing. The script took 5 minutes (13:49 to 13:54); the five steps ended with exit 0, and no `cm15_speed_*` folder was left.

- The Mac's clone of the catalogue was on another branch, so `storage.py` came from `origin/main` (`d30f865`) without changing branch; sha256 checked on Swell. A `git pull`
  fast-forwarded that other branch by one commit.
- The clones on Swell got no `git pull`. The raw results stay in `/home/danilocs/cm15_tmp/`.
