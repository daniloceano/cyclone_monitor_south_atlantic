# CM-04 — Mandate 05: publish the new catalogue site on MASTER

For **Claude Code on Danilo's Mac**. Danilo gives this mandate after his visual acceptance
of the Mac preview (2026-12-17, "Conferi e tudo certo"): handing it over **is** the
authorisation to publish. Scope is only what is written here. Rules: `AGENTS.md`,
[`docs/deployment-master.md`](../../deployment-master.md) and `docs/live/DECISIONS.md`
(2026-12-13): no `sudo`, no package installs, no change to Apache, firewall or SSH, no new
SSH keys or SSH config on any machine. Server details (host, user, paths) never go into
this repository: use the same access and folders as CM-03 mandate 02. Stop at the first
connection failure; do not retry in a loop.
**Before starting, Danilo opens the session to the entry point with his password** (it
only accepts a password); never try to log in without it.

## Context

- MASTER is the only hosting (Vercel was switched off in CM-03). The live site is
  `main` at `95c7793` with the old data from Git.
- The new site data are **not** in Git: they are the Swell build
  `/home/danilocs/cyclone_monitor_site_data/2026-12-16-b/data/` (92 files, 542 MB,
  `MANIFEST.sha256.txt` sha256 `d45aca13…12d3b5`). A verified copy is already on the Mac
  (mandates 03–04).
- The site code to publish is `origin/main` (at or after `1c0aba1`), which includes the
  antimeridian fix (PR #15). Its `site/public/data/` still holds the old data: it must be
  **replaced** by the new data in the build output, never committed.

## Do

1. Record `git rev-parse origin/main`.
2. **Copy the data to the web machine**, from the Mac copy (fastest known route), into a
   new folder outside the clone and outside the publish folder (e.g. a dated
   `site_data/2026-12-16-b/` beside the build folder). Send one compressed tarball over
   **one connection** (no parallel parts: the entry point may block the IP after many
   connections or failed attempts; reuse Danilo's open session), then check **all 92 files** against
   `MANIFEST.sha256.txt` on the web machine. Any mismatch → stop.
3. **Build on the web machine** as in CM-03 (same build folder, background with a log):
   clone to the recorded commit, `npm ci`, `npm run lint`,
   `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`. Then replace the data in
   the output: `rsync -a --delete <new data folder>/ site/out/data/` (only `out/data/`;
   Git's `site/public/data/` is not touched). Then
   `BASE_PATH=/monitor npm run test:smoke` on that output. Any failure → stop, publish
   nothing.
4. **Publish with the rollback copy:** `rsync -a --delete <PUBLISH_DIR>/ <PUBLISH_DIR>.prev/`
   then `rsync -a --delete site/out/ <PUBLISH_DIR>/`.
5. **Verify:** sha256 of every file `site/out/` = `<PUBLISH_DIR>/` (same list);
   `<PUBLISH_DIR>/data/` = the manifest (92 files); `curl -sI` of
   `https://master.iag.usp.br/monitor/`, `/monitor/about/`, `/monitor/data/summary.json`,
   `/monitor/data/catalogue_stats.json` → 200; the live `summary.json` lists the same
   number of tracks as the manifest's build (no number is hard-coded: read it from
   `build_log.json`). If anything is wrong, roll back with
   `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` and report.
6. Remove the transfer parts/tarball you created on the web machine (keep the unpacked,
   verified data folder: it is the live data's source copy). Optionally remove the old
   transfer parts on Swell (`/home/danilocs/g04_scratch/cm04_03/`, no unique data).
7. Write `docs/live/CM-04/PUBLISH_MASTER.md` (commit, date, route and speed of the copy,
   checks, file counts, rollback copy) with a short handoff, and append a line to
   `docs/live/CM-04/TASKS.md`. Commit on `main` (documentation only). No host names,
   users or server paths of MASTER.

## Do not

- Change anything on the web machine other than the build folder, the new data folder, the
  publish folder and its `.prev` copy. Commit data. Touch Swell data or the catalogue.

## Report back

Tell Danilo in Portuguese whether the site on MASTER shows the new catalogue and is identical
to the build, and ask him to open https://master.iag.usp.br/monitor/ with a hard reload
(Cmd+Shift+R).
