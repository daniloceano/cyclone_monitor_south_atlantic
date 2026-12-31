# CM-15 — What can be deleted (proposal, 2026-12-31)

**Nothing here is authorised.** Each group needs Danilo's specific ok, and then a mandate that looks at every folder again before touching it.
Sizes from [run 01](RUN_01_REPORT.md); GB = 10⁹ bytes; "frees" does not count files that also have a name in another folder.

**Proof of the copy:** 1,339,675 files read again and equal by sha256 ([run 02](RUN_02_REPORT.md)); site data built from the storage area equal to those
of `/home`, 1,491,602 files, except dates, folder names and link counts ([run 03](RUN_03_REPORT.md)). The storage area is `/p1-sto-swell/danilocs` (`$STO`).

## Conditions, before any deletion

1. **CM-14 accepted on the live site.** Its publication is taken from `/home/danilocs/cyclone_monitor_site_data/2026-12-29-cm14`.
2. **The LEC (CM-06) ended and was checked.** Its mandate reads the track table from `/home/danilocs/south-atlantic-cyclone-catalogue/data/processed/`.
3. **The two clones on Swell updated** (`git pull`), so that the scripts read the storage area, and `scripts/data_status.py --refresh` run once with the new paths.
4. No program using the folders (checked again at that moment). The `tmux` server was started inside the catalogue clone: it is never stopped.

## Group A — copied and tested, or replaced: about 70 GB in `/home`

| Folder in `/home/danilocs` | Frees (GB) | What it is | Where it is now | Can be made again? |
|---|---:|---|---|---|
| `south-atlantic-cyclone-catalogue/data/processed`, `data/external` | 55.1 | satellite, ERA5, tables | `$STO/south-atlantic-cyclone-catalogue`, except the samples (0.04 GB) | yes, by days of download |
| `cyclone_monitor_site_data/2026-12-29-cm14` | about 11 (not measured alone) | site build being published | `$STO/cyclone_monitor_site_data`, made again and equal | yes |
| `cyclone_monitor_site_data/2026-12-16`, `-16-b`, `2026-12-20-cm05`, `2026-12-23-cm10`, `2026-12-23-cm11` | 3.2 | older site builds | not copied, on purpose | yes, by building an older version of the code |
| `g04_scratch/cm05_03`, `cm05_tmp`, `cm10_tmp`, `cm11_tmp` | 0.3 | work folders of closed fronts | logs to be copied to the archive first | no, only logs matter |
| `cm15_tmp/site_test` | not measured | code used in the test | GitHub | yes |

- **The first three rows go together.** They share files: deleting only one of them frees little.
- Risk: after this, the only copy on Swell is in the storage area, **whose backup is not known** (no limit of space or files per user, says Danilo, 2026-12-31; IT is on holiday). The live site keeps its own copy of what it shows.
- In the storage area, CM-14's sample (`processed/ocean_sample`, 0.004 GB) and the previous catalogue build (`processed/update_uncorrected`, 0.17 GB) can go at the same time.

## Group B — keep in `/home` as a second copy: 3.6 GB

`data/raw` of the catalogue clone (1.3 GB), `received_data` (0.7 GB) and `backups/cyclone_monitor` (1.6 GB). The database received from the author and the safety copy of
the Mac cannot be made again. Proposal: keep both copies while the backup of the storage area is not known.

## Group C — needs work before it can be proposed

| What | Size (GB) | What is missing |
|---|---:|---|
| Old coloured satellite images (F4 of [TASKS.md](TASKS.md)), storage area and web machine | 6.9 | a small change in the site build and in the site; on the web machine it is a publication. The 5,500 true-colour ones have no equivalent |
| Older data folders of the web machine and of the Mac | little on the web machine, where files are shared | list in [CM-12/PUBLISH_MASTER.md](../CM-12/PUBLISH_MASTER.md), "Left in place" |

## Not to be deleted

- The old clone `/p1-swell/danilocs/cyclone_monitor_south_atlantic`: agreed with Danilo on 2026-12-29.
- Everything of the LEC (`/p1-swell/danilocs/lec_catalogue_v1`) until T7.
- `cm08_tmp`, `cm12_tmp`, `cm14_tmp`, and the journals and results in `cm15_tmp`, which are the proof of the copy.
- The clones themselves (code), and any folder of another project or of third parties.
