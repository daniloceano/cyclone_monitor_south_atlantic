# CM-15 — Data on the storage area

Opened 2026-12-29. Authorised by Danilo on 2026-12-22 ([DECISIONS.md](../DECISIONS.md)); the condition (data of CM-10 and CM-11 live and
accepted) was met on 2026-12-29. Rules: [AGENTS.md](../../../AGENTS.md), above all § 9. Background: [IDEAS.md](../IDEAS.md) I-37.

**Goal:** the project's data in `/p1-sto-swell/danilocs`, with nothing lost, no run stopped and nothing changed on the site.

**Never without Danilo's specific ok:** deleting an original. He gets the list, the sizes and the proof of the copy.
Third-party data and folders of other projects are not touched. Out of scope: publication, science, downloads, institutional backup.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Open the front, read what was measured before | done 2026-12-29 | Findings below. |
| T2 — One place for the paths, tool to copy and check | done 2026-12-29 (cloud) | Merged: catalogue PR [#24](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/24) and site PR [#42](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/42). The paths are still the present ones. Tested in the cloud with small files; not run on Swell, and no full site build was made. |
| T3 — Inventory and test of the storage area | done 2026-12-29 | [Report](RUN_01_REPORT.md). **Gate passed:** hard links work, 318 TB free, projected copy 7 h 40 min. Quota and backup not known. |
| T4 — Copy and check | done 2026-12-30: 1,339,675 files, 59.16 GB, all equal to the originals ([report](RUN_02_REPORT.md)) | [MANDATE-02.md](MANDATE-02.md), [`copy_to_sto.sh`](copy_to_sto.sh). It stopped at the end of the last check because of a mistake of the child in the script: the catalogue and the site each have a `build_log.json`, and the two were compared. |
| T5 — Site data built from the new place, compared with the build in `/home` | done 2026-12-31: 1,491,602 files in each, none missing or extra; only dates, folder names and link counts differ ([report](RUN_03_REPORT.md)) | [MANDATE-03.md](MANDATE-03.md), [`finish_copy.sh`](finish_copy.sh). Reference: `2026-12-29-cm14` (code `a3196fb`), the build being published. |
| T6 — Switch the paths, provenance, `data_status.json` | done on GitHub 2026-12-31; on Swell, waits for the `git pull` of the two clones | Catalogue PR [#26](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/26) (150 tests passed) and site PR [#50](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/50). `data_status.py --refresh` tested only with a stand-in for Swell: the real one goes in the next connection. |
| T7 — LEC | to do, last | Only after CM-06's run ends and is checked. |
| T8 — List of originals to delete, to Danilo | list ready 2026-12-31, nothing authorised | [DELETE_LIST.md](DELETE_LIST.md). About 70 GB, only after CM-14 is accepted and the LEC ends. |

## Plan (small decisions of the child, reversible)

- **Same layout as today, under the folder CM-14 already uses:** `/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue/{raw,external,processed}`.
  The three ocean stores are already in `processed/` and do not move. Site builds go to `/p1-sto-swell/danilocs/cyclone_monitor_site_data/`, same
  filesystem, so that hard links work.
- **The site build is made again there, not copied.** It is mostly hard links to the catalogue's files. Building it again and comparing every
  file with the published manifest tests the copy and the new paths together.
- **One place for the paths per repository:** `config/paths.yaml` (catalogue) and `config/paths.json` (site). They change
  only in T6.
- **The catalogue clone on Swell gets no `git pull` while CM-14's script works from it.** The tool of mandate 01 is one file, only standard
  library, and goes alone.

- **CM-14's preview runs beside the copy** (agreed with CM-14 on 2026-12-29; never two connections at once). It makes a new site build in `/home`. No site build is copied, so
  the copy misses nothing; before T8, the build that is live by then is made again from the storage area and compared, and its folder in `/home` enters the list.

## Findings (from the reports; nothing measured by this front yet)

### F1 — Size of the move

About 54 GB in 1.23 million files (satellite images 6.9 GB in 372,268; satellite values 20.6 GB in 366,763; ERA5 26.4 GB in 491,113), plus the
source tracks and the tables. The LEC is apart. The inventory will correct this.

### F2 — The storage area accepts files one by one

CM-14 measured on 2026-12-23: 319 TB free, **41 files/s written** (60 kB each), 3,643 files/s read, probably from memory. At that speed the
copy takes about 8 h 20 min, plus the check: **an estimate, not a measurement of the copy**. Not known yet: quota, limit of number of files, reading
without the memory's help, whether hard links work, and whether there is a backup.

### F3 — No path inside the data depends on the old place, as far as the code shows

The satellite indexes keep paths relative to `processed/`, and the site build takes the folders as arguments. Symbolic links are looked for in mandate 01.

### F4 — The old coloured satellite images are almost never used by the site

Read in the site code (`SatelliteMapLayer.tsx`) and in CM-10's report, not tested in a browser:

- An infrared or water-vapour image is only fetched when that time has no measured values. That is the case of
  **5 images of 366,768, and those 5 are empty** (CM-10's report). If a value file fails to load, the site does not go back to the image.
- The 5,500 true-colour images have no equivalent as values. The site has not shown them since 2026-12-29; making them again means reading GOES-16 again.
- **They cannot simply be deleted:** the build stops if an image listed in `satellite_index.parquet` is missing, and the site takes from
  the same index which products each time has. A small change of code comes first.
- On the web machine, deleting is a publication and needs Danilo's ok.

### F5 — Old folders already known

Web machine and Mac: [CM-12/PUBLISH_MASTER.md](../CM-12/PUBLISH_MASTER.md) ("Left in place"). On the web machine they share files with the live
site, so deleting them frees little. On Swell: site builds of 16, 20 and 23 December, transfer and work folders of the fronts; sizes in mandate 01.

### F6 — First connection of mandate 01 (reported by Claude Code on 2026-12-29, not checked by the child)

One call, 10:49:13 to 10:49:21 (Brasília), no error; `cm15inv` left running, no result yet. Storage area: 318 TB free, ample number of files; quota and
backup **not known**. LEC at 3.83 s per time, 72,713 times left, no failures. Waves repeating the failed times, first attempt. The load of the machine was 94, so
the speed test may come out slower than normal. **`/home` lost 77 GB in a day** (356 to 279 GB free), cause not known; the second connection looks at it again.

### F7 — What the child concludes from mandate 01 (2026-12-29)

- **What cannot be made again gets a second copy, and the first stays** while the backup of the storage area is not known: raw databases, received files, safety
  copy of the Mac. The original is proposed for deletion only if Danilo wants a single copy.
- **The 10 m wind of the old clone** (`data/raw/wind10/`) is the only one found, but it is not irreplaceable according to [cleanup_inventory.md](../../cleanup_inventory.md), which says
  that it can be downloaded from Zenodo again. It is copied all the same.
- **Deleting the originals in `/home` would free about 56 GB, only together with the old site builds,** which share the same files.
- **`/home` is shrinking for a reason outside this project** (356 to 274 GB free from 28 to 29 December); this front did not look into other folders.
- **The 31 December of DECISIONS.md is the date for CM-06's mandate 03, done on the 29th, not for the end of the LEC.** The report's remark about a missed date does not apply.

### F8 — `/home` goes on filling up (2026-12-30)

356 GB free on the 28th, 274 on the 29th, 240 on the 30th (22:09, Brasília). CM-14's build explains about 11 GB. At 34 GB in 30 hours it would be full in about 9 days, if the pace holds. Mandate
03 adds up the sizes by folder, with Danilo's ok. **Result (31st, 06:01, Brasília): 227 GB free.** The whole project has 75.6 GB there and at least 2.6 GB of it changed since the 28th, so most of the loss comes from
elsewhere. Danilo has the list of folders in his Claude Code conversation. On the web machine, some wind files of `2026-12-29-cm14` may come from GitHub and differ from Swell's by rounding (CM-14, mandate 03B);
the comparison here is with Swell's.

**31 December:** Danilo's own folders are about 15 % of what is used in `/home` and barely grew, so the loss seems to come from other users. `/home` (1.3 TB) and `/p1-swell` (182 TB) are
separate disks: his MPAS output in `/p1-swell` does not fill `/home`. IT is on holiday; whether the storage area has a backup is still to be asked.
