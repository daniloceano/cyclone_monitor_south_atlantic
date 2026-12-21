# CM-05 — Publication on MASTER (Mandate 04, with CM-09)

Executed by Claude Code on Danilo's Mac, 2026-12-21, following
[MANDATE-04.md](MANDATE-04.md) and [`docs/deployment-master.md`](../../deployment-master.md),
after Danilo's visual acceptance of the Mac preview (mandate 03 + PR #21). Host names,
accounts and server paths are deliberately omitted (public repository); the same web
machine, build folder and publish folder as in CM-04 were used.

## What was published

| Item | Value |
|---|---|
| Commit (`origin/main`) | `8d7d54256ef2fcf0828af8d73acaec2896930bcd` — "docs(live): CM-05 PR #21 reviewed, mandate 04" (includes CM-05 PRs #17, #19, #21, #22 and CM-09 PR #20) |
| Data | Build `2026-12-20-cm05` ([BUILD_03_REPORT.md](BUILD_03_REPORT.md)): 372,403 files, 7.53 GB (372,268 WebP images, 6.91 GB); `MANIFEST.sha256.txt` sha256 `a0df4f92…af8328`; `build_log.json` `counts.tracks` = 25,508 |
| Date | 2026-12-21 (copy 07:18–07:39 BRT, check of all files until 07:58, build until 08:02, published 08:04 BRT) |
| Node / npm on the web machine | v20.20.2 / 10.8.2 |

## Access

Only the entry-point session Danilo opened himself (password + authenticator, SSH
connection sharing), used as a tunnel to the web machine, one connection at a time. No
typing into the entry point's menu, no new login, no password asked or stored, no SSH key
or config change. A first try found no shared session (Danilo's session had no shared
socket); stopped and asked, as the mandate says, then went on once the shared session was
open.

## Space (web machine, read only before publishing)

| | Value |
|---|---|
| Free on the filesystem holding build, data and publish folders (all one filesystem) | **1.2 TB** before (≥ 12 GB needed) |
| Publish folder / `.prev` before | 547 MB / 544 MB |
| After publishing | used space **fell by 0.55 GB** (the publish folder's data are hard links of the data folder; the old CM-04 data copy in the publish folder was replaced) |
| Data folder `2026-12-20-cm05` | 7.8 GB |
| Publish folder beyond the shared data | 20 MB |

## Data copy (Mac → web machine)

- Source: the verified Mac copy `~/cm05_site_data/2026-12-20-cm05/` (mandate 03).
- Route: Mac → entry point (Danilo's shared session) → web machine; one stream at a time.
- 9 uncompressed tar pieces streamed straight from the Mac's disk (no local staging):
  non-image files + satellite index/legend (662 MB), then images by year groups
  (1980–84, 85–89, 90–94, 95–99, 2000–04, 05–09, 10–14, 15–21; 0.79–1.27 GB each).
  sha256 computed on the Mac while sending and on the web machine after receipt: **9/9
  identical**. A piece is written as `.part` and only renamed once its sha256 matched
  (resumable piece by piece).
- Total 7.86 GB in about 20 min (≈ 6.4 MB/s over the single connection).
- **Incident:** the transfer script was started once by mistake before it was finished;
  that run was stopped after a few seconds and the incomplete piece it left on the web
  machine was deleted before the real run. No effect on the result (every file was then
  checked against the manifest).
- On the web machine: unpacked into a new dated data folder beside the build folder,
  then **`sha256sum -c` of all 372,403 files against `MANIFEST.sha256.txt`: all OK**;
  the files on disk and the manifest list are identical (0 extra, 0 missing); manifest
  sha256 = Swell's (`a0df4f92…`). This folder is the live data's source copy.

## Build and checks

| Check | Result |
|---|---|
| Clone moved (detached) to the commit above | clean working tree |
| `npm ci` | pass |
| `npm run lint` | pass, 0 problems |
| `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build` | pass (5 static pages) |
| `rsync -a --delete --link-dest=<data>/ <data>/ site/out/data/` | 372,403 files, all hard links (0 with link count 1); Git `site/public/data/` untouched |
| `BASE_PATH=/monitor npm run test:smoke` on that output | **5/5 pass** |

## Publication

1. `rsync -a --delete <PUBLISH_DIR>/ <PUBLISH_DIR>.prev/` — rollback copy = the CM-04
   publication (commit `33cddac`, 143 files).
2. `rsync -a --delete -H --link-dest=<data folder> site/out/ <PUBLISH_DIR>/` — all
   publish `data/` files are hard links of the verified data folder.

## Verification

| Check | Result |
|---|---|
| File list `site/out/` vs publish folder | **identical, 372,453 files** |
| sha256 of every non-image file (185) + 2,000 random images | **identical** |
| `curl -sI` `/monitor/`, `/monitor/about/` | 200, `text/html` |
| `/monitor/data/summary.json`, `catalogue_stats.json`, `satellite/legend.json`, `satellite/index/2019.json` | 200, `application/json` |
| Images: `ir/2019`, `tc/2019` (GOES-16), `wv/1997`, `ir/1997` (GridSat-B1) | 200; live bytes = manifest sha256 |
| Live `summary.json` | `total_tracks` **25,508** = `build_log.json`; sha256 = manifest; served compressed (3.6 MB transferred) |
| Live `index.html` sha256 vs build | identical |
| Headless Chrome on the live site | 20190266: 6 stars, IR image laid on the map; 19970326: 26 stars, GridSat water vapour on the map, aligned with the coastlines |

**Finding — WebP Content-Type:** Apache sends the `.webp` files **without a
`Content-Type` header** (and with `X-Content-Type-Options: nosniff`). Apache was not
changed (mandate). Browsers sniff images regardless of `nosniff` (it only applies to
scripts and styles), and Chrome shows the images on the live site. If an IT request is
wanted later: `AddType image/webp .webp` in the site's configuration (Danilo's call; filed
as an idea, not urgent).

Rollback, if ever needed: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` (the
CM-04 data folder, kept, is its data source). Not needed.

## Clean-up

- Web machine: the 9 transfer pieces and my three scripts (7.4 GB) removed. Kept: the
  verified data folder `2026-12-20-cm05` (live data source) and the CM-04 data folder
  (rollback's data). Logs `cm05_04_{unpack,build,publish}.log` left in the user's home, as
  in CM-04.
- Mac (disk 94 %, 26 GB free) — **listed only, nothing deleted**, for Danilo to decide:

  | Path | Size | Role |
  |---|---|---|
  | `~/cm05_site_data/2026-12-20-cm05/` | 7.8 GB | verified copy of the published data; also on Swell and now on the web machine |
  | Preview folder (scratchpad `preview/`: site copy, `node_modules`, `.next`, data as hard links of the folder above) | 0.6 GB own (8.3 GB counted alone) | local preview at http://localhost:8765/monitor/ (server still running) |
  | `~/cm05_site_data/_transfer/` | 52 MB | mandate 03 scripts, logs and file lists |
  | `~/cm05_site_data/_transfer04/` | 80 kB | this mandate's script, log and sha files |

  Because the preview's data are hard links of `~/cm05_site_data/2026-12-20-cm05/`,
  deleting only one of the two frees little: removing both frees about 8.4 GB.

## Handoff

**Done:** data copied and fully verified (372,403/372,403), site built from `8d7d542`,
lint, smoke 5/5, rollback copy taken, published, and every check above passed. The site
on MASTER shows the new version (phases from CycloPhaser, satellite images on the map,
CM-09 adjustments) and is identical to the build.

**Not done / open:** WebP served without Content-Type (works; IT request optional). Mac
clean-up awaits Danilo's choice. Nothing changed on the web machine outside the build
folder, the new data folder, the publish folder and its `.prev` (plus three logs in the
user's home). Swell data and the catalogue untouched; only documentation committed.

**For Danilo:** open https://master.iag.usp.br/monitor/ with a hard reload (Cmd+Shift+R)
and check a cyclone's phases, the satellite stars and image on the map, the map legend
above the attribution, the wind legend and the About source menus (CM-09).
