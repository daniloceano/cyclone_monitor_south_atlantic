# CM-03 — Safety copy of the pipeline data to Swell (I-14)

Executed by Claude Code on Danilo's Mac, 2026-12-15, following
[MANDATE-01.md](MANDATE-01.md). Source: the `data/` folder of the only clone of this
repository on Danilo's Mac (tracked and untracked files). Nothing in the clone was
modified, moved or deleted; no data were regenerated or converted.

## Copy

| Item | Value |
|---|---|
| Swell path | `/home/danilocs/backups/cyclone_monitor/2026-12-15_mac_data/` |
| Layout | `data/` (copy of the clone's `data/`) and `MANIFEST.sha256.txt` |
| Date | 2026-12-15 (≈ 12:00 BRT) |
| Method | `rsync -a` (no `--delete`) into a newly created folder; then `chmod -R a-w` (read-only; 0 writable entries afterwards) |
| File count | **22,900** |
| Total size | **1,584,907,933 bytes** (≈ 1.48 GiB; `du` on Swell: 1.5G apparent, 1.6G on disk) |
| Manifest format | `sha256  size_bytes  relative_path`, sorted by path (byte order) |
| sha256 of `MANIFEST.sha256.txt` | `f2fd222da765328aadfc05e2ab9f7f8191e12786e50bcf9c6940284eff1ab1d7` |

## Checksum comparison

On Swell, sha256 and size of every copied file were recomputed into a manifest of the
same format and compared byte for byte with the Mac manifest: **22,900 / 22,900 files
identical (same list, sizes and hashes). No differences.**

## Inventory

Top level (sizes summed from the manifest, MiB):

| Folder | Size | Files |
|---|---|---|
| `data/processed/` | 887.6 MB | 6,837 |
| └ `data/processed/tracks_by_id/` (Parquet per track, `year/month/`) | 573.0 MB | 6,833 |
| `data/raw/` | 623.3 MB | 15,978 |
| └ `data/raw/wind100/` (`{YYYY}_wind100/`, 1979–2021) | 450.8 MB | 15,976 |
| `data/sedimentary_basins/` (16 basin shapefiles, `*-zip/`) | 0.5 MB | 80 |
| `data/metadata/` (`sources.json`) | < 0.1 MB | 1 |
| `data/interim/` (`README.md`) | < 0.1 MB | 1 |
| `data/` top-level files (`README.md`, `SOURCES.md`, `.DS_Store`) | < 0.1 MB | 3 |

Ten largest files:

| Size | File |
|---|---|
| 314.5 MB | `data/processed/tracks_south_atlantic_consolidated.csv` |
| 172.4 MB | `data/raw/tracks_SAt_source.csv` |
| 4.4 MB | `data/raw/wind100/1979_wind100/.tar.gz` |
| 0.2 MB | `data/processed/tracks_by_id/1980/10/19800898.parquet` |
| 0.2 MB | `data/processed/tracks_by_id/1982/01/19820026.parquet` |
| 0.2 MB | `data/processed/tracks_by_id/2019/06/20190580.parquet` |
| 0.2 MB | `data/processed/tracks_by_id/2019/05/20190414.parquet` |
| 0.2 MB | `data/processed/tracks_by_id/1996/11/19960977.parquet` |
| 0.2 MB | `data/processed/tracks_by_id/2009/12/20091152.parquet` |
| 0.2 MB | `data/processed/tracks_by_id/1989/05/19890381.parquet` |

Notes:

- **`data/raw/wind10/` does not exist** in the clone, so it is not in the copy. It was not
  recreated or downloaded (as instructed).
- `data/processed/` also holds `cyclone_categories.json` and
  `tracks_south_atlantic_consolidated.txt` (small).
- `data/raw/wind100/1979_wind100/` contains a file literally named `.tar.gz` (4.4 MB);
  copied as is.
- Two basin folders have accented names (`Espírito Santo-zip`, `Jacuípe-zip`, …); names
  were preserved byte for byte (checksum comparison passed for them).

## Outside `data/` in the clone

No untracked files outside `data/`. Ignored items outside `data/`: `.claude/`, `.vscode/`,
`site/.next/`, `site/node_modules/`, `scripts/data/__pycache__/`,
`site/tsconfig.tsbuildinfo` and `.DS_Store` files. **None looks like data**; nothing was
copied from outside `data/`.

## Handoff

**What was done:** checksum manifest of the clone's `data/` built on the Mac (outside the
clone); `data/` and the manifest copied to the new Swell folder above with `rsync -a`;
all 22,900 files re-hashed on Swell and found identical; folder made read-only.

**What failed:** nothing.

**Still true:** the 10 m wind raw files (`wind10/`) are missing everywhere searched; the
current pipeline data now exist in two copies (Mac clone and this Swell backup).
