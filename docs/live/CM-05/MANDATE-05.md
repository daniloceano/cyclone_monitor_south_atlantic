# CM-05 — Mandate 05: republish the site code (Clear fix) and clean the Mac

For **Claude Code on Danilo's Mac**. Danilo accepted the CM-05 site on MASTER (2026-12-21)
and reported an old bug: after **Clear** the map stops taking clicks. The child fixed it in
[PR #23](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/23) (merged).
He also asked that stepping through satellite images with the arrows re-centre the map:
[PR #24](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/24).
**Handing over this mandate is Danilo's authorisation** to republish the site code on
MASTER and to delete the CM-05 data copies on the Mac (he agreed in the thread: "Concordo em
apagar do Mac OS dados"). Scope is only what is written here.

Rules: `AGENTS.md`, [`docs/deployment-master.md`](../../deployment-master.md),
`DECISIONS.md` (2026-12-13): no `sudo`, no package installs, no change to Apache, firewall or
SSH, no new SSH keys or SSH config. Server details (host, user, paths) never go into this
repository: same access and folders as [mandate 04](MANDATE-04.md) /
[PUBLISH_MASTER.md](PUBLISH_MASTER.md).

**Access:** Danilo opens the session to the entry point himself (password + authenticator)
with SSH connection sharing; reuse **only** that shared connection, **one connection at a
time**. Never type into or browse the entry point's menu, never ask for or store a password.
If a step would need a new login, stop and ask him to reopen the session.

## Part A — Republish the code on MASTER (data unchanged)

The data do **not** change: reuse the verified data folder `site_data/2026-12-20-cm05/` on
the web machine (372,403 files). Nothing is copied from the Mac.

1. Record `git rev-parse origin/main` (at or after the merge of PRs #23 and #24).
2. Build on the web machine as in mandate 04 (same build folder, background with a log):
   checkout the recorded commit, `npm ci`, `npm run lint`,
   `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`, then the data as hard
   links of the verified folder (`rsync -a --delete --link-dest=<data folder>/ <data folder>/ site/out/data/`)
   and `BASE_PATH=/monitor npm run test:smoke`. Any failure → stop, publish nothing.
3. Rollback copy = today's live site (CM-05 as Danilo accepted it), **as hard links** so it
   costs almost no space: e.g. `rsync -a --delete -H --link-dest=<PUBLISH_DIR>/ <PUBLISH_DIR>/ <PUBLISH_DIR>.prev/`
   (or `cp -al` into a fresh `.prev`). Check with `du` that space did not grow by GBs.
4. Publish as in mandate 04 step 5, keeping `data/` as hard links of the data folder.
5. Verify: same file list and sha256 between `site/out/` and `<PUBLISH_DIR>/` for every
   non-image file; `curl -sI` → 200 for `/monitor/`, `/monitor/about/`,
   `/monitor/data/summary.json` and one image. The new JS bundle contains the fix
   (e.g. `grep -l pointerEvents` over `<PUBLISH_DIR>/_next/static/chunks/`, or compare
   with the build). If anything is wrong: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` and report.

## Part B — Clean the Mac (only after Part A is verified)

1. Stop the local preview server at http://localhost:8765/monitor/ (only that process).
2. Delete the preview folder (site copy, `node_modules`, `.next`, data hard links) and
   `~/cm05_site_data/2026-12-20-cm05/`. Keep `~/cm05_site_data/_transfer/` and
   `_transfer04/` (small logs and scripts).
3. Report the free disk space before and after.

## Do not

- Copy data, touch the data folders on the web machine (CM-05 or CM-04), Swell data or the
  catalogue. Change anything on the web machine other than the build folder, the publish
  folder and its `.prev`.
- Delete anything on the Mac beyond Part B.

## Report back

Add a short "Republish 2026-12-21 (mandate 05)" section to [PUBLISH_MASTER.md](PUBLISH_MASTER.md)
(commit, checks, rollback copy, Mac space freed) and a line in `TASKS.md`, on `main`
(documentation only, no host names, users or server paths). Tell Danilo in Portuguese
whether it worked and ask him to open https://master.iag.usp.br/monitor/ with a hard reload
(Cmd+Shift+R), select a cyclone, press **Clear** and check that he can click another
cyclone on the map; and that ‹ / › in the satellite control re-centre the map on each image.
