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
| T3 — Inventory and test of the storage area | run done 2026-12-29, for the child to check and decide the gate | [MANDATE-01.md](MANDATE-01.md), [report](RUN_01_REPORT.md). Hard links work; slowest writing 47.2 files/s, about 7 h 40 min for the 1,301,621 files (56.4 GB) of the catalogue; quota and backup not known; the project does not explain the growth of `/home`; `raw/wind10/` found only in the old clone. Both connections are used up. |
| T4 — Copy and check | to do | After the waves end, at a pace that does not delay the LEC, never beside another new heavy run. Mandate 02 after T3. |
| T5 — Site data built from the new place, compared with the published build | to do | Every file against the manifest of `2026-12-23-cm11`. |
| T6 — Switch the paths, provenance, `data_status.json` | to do | |
| T7 — LEC | to do, last | Only after CM-06's run ends and is checked. |
| T8 — List of originals to delete, to Danilo | to do | With the old satellite images (F4) and the old folders of F5. |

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
