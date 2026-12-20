# CM-05 — Mandate 04: publish CM-05 (and CM-09) on MASTER

For **Claude Code on Danilo's Mac**. Danilo gives this mandate after his visual acceptance
of the Mac preview (http://localhost:8765/monitor/, mandate 03 + PR #21): **handing it
over is the authorisation to publish**. One publication for CM-05 and CM-09 (CM-09's
changes are on `main`, PR #20). Scope is only what is written here. Rules: `AGENTS.md`,
[`docs/deployment-master.md`](../../deployment-master.md), `DECISIONS.md` (2026-12-13): no
`sudo`, no package installs, no change to Apache, firewall or SSH, no new SSH keys or SSH
config on any machine. Server details (host, user, paths) never go into this repository:
same access and folders as CM-04 mandate 05 ([PUBLISH_MASTER.md](../CM-04/PUBLISH_MASTER.md)).

**Access:** Danilo opens the session to the entry point himself (password + authenticator)
with SSH connection sharing, as in CM-04; reuse **only** that shared connection, **one
connection at a time**. Never type into or browse the entry point's menu, never ask for or
store a password. If a step would need a new login, stop and ask him to reopen the session.

## Context

- Site data: Swell `/home/danilocs/cyclone_monitor_site_data/2026-12-20-cm05/` (372,403
  files, 7.53 GB, of which 372,268 WebP images = 6.91 GB; `MANIFEST.sha256.txt`), verified
  copy on the Mac in `~/cm05_site_data/2026-12-20-cm05/` ([BUILD_03_REPORT.md](BUILD_03_REPORT.md)).
- Site code: `origin/main` at or after the merge of PR #22 (includes CM-05 PRs #17, #19,
  #21, #22 and CM-09 PR #20).
- Live today: the CM-04 publication (old site code, 92 data files) with its `.prev` copy.

## Do

1. Record `git rev-parse origin/main`.
2. **Space check on the web machine (read only):** `df -h` of the filesystem holding the
   build folder, the data folder and the publish folder, and `du -sh` of the current
   publish folder and its `.prev`. Needed: about **8 GB** for the new data folder, with the
   build output and the publish folder sharing its files through **hard links** (step 4),
   plus the `.prev` copy of today's site (< 1 GB). **If free space < 12 GB, stop**: report
   the numbers and publish nothing (asking IT for space is Danilo's call).
3. **Copy the data** from the Mac copy to a new dated folder beside the build folder
   (`site_data/2026-12-20-cm05/`), as tarballs over the **single shared connection**, in
   a few large pieces (e.g. JSON + one tarball per group of image years), resumable, each
   piece checked by sha256 before unpacking. Then check **all 372,403 files** against
   `MANIFEST.sha256.txt` on the web machine. Any mismatch → stop.
4. **Build on the web machine** as in CM-04 (same build folder, background with a log):
   checkout the recorded commit, `npm ci`, `npm run lint`,
   `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`. Replace the output's
   data with hard links to the verified folder:
   `rsync -a --delete --link-dest=<data folder>/ <data folder>/ site/out/data/` (Git's
   `site/public/data/` is not touched). `BASE_PATH=/monitor npm run test:smoke` on that
   output. Any failure → stop, publish nothing.
5. **Publish with the rollback copy:** `rsync -a --delete <PUBLISH_DIR>/ <PUBLISH_DIR>.prev/`,
   then `rsync -a --delete -H --link-dest=<data folder>/../ site/out/ <PUBLISH_DIR>/`
   (or any equivalent that keeps the images as hard links of the data folder; check with
   `du` that the space used did not double).
6. **Verify:** same file list and sha256 between `site/out/` and `<PUBLISH_DIR>/` for
   every non-image file and for a random 2,000 images (all images were checked in step 3
   and are hard links); `curl -sI` → 200 for `/monitor/`, `/monitor/about/`,
   `/monitor/data/summary.json`, `/monitor/data/catalogue_stats.json`,
   `/monitor/data/satellite/legend.json`, `/monitor/data/satellite/index/2019.json` and
   three images (one per product, 2019 GOES and 1997 GridSat), with `Content-Type:
   image/webp` for the images (if Apache serves WebP as something else, report it, do not
   change Apache). Live `summary.json` has the number of tracks of `build_log.json`. If
   anything is wrong: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` and report.
7. Remove the transfer pieces you created on the web machine (keep the verified data
   folder: it is the live data's source). On the Mac, the disk was at 97 %: once the site is
   live and verified, list (do not delete) what in `~/cm05_site_data/` and the preview
   folders could be removed, with sizes, for Danilo to decide.
8. `docs/live/CM-05/PUBLISH_MASTER.md` (commit, date, space before/after, route and speed,
   checks, counts, rollback copy) and a line in `TASKS.md`, on `main` (documentation only).
   No host names, users or server paths of MASTER.

## Do not

- Change anything on the web machine other than the build folder, the new data folder, the
  publish folder and its `.prev` copy. Commit data. Touch Swell data or the catalogue.
- Delete the CM-04 data folder on the web machine (it is the rollback's data).

## Report back

Tell Danilo in Portuguese whether the site on MASTER shows the new version and is identical
to the build, and ask him to open https://master.iag.usp.br/monitor/ with a hard reload
(Cmd+Shift+R) and check: a cyclone's phases, the satellite stars and image on the map, the
map legend above the attribution, the wind legend and the About source menus (CM-09).
