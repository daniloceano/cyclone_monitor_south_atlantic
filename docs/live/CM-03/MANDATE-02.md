# CM-03 — Mandate 02: publish `main` on MASTER

For **Claude Code on Danilo's Mac**. Scope is only what is written here. Danilo gives
this mandate after seeing the CM-03 result (his visual acceptance): handing it over
**is** the authorisation to publish.

## Context

`main` now carries the CM-03 site changes (PR #7): larger type, logos at the top of
About, self-hosted Leaflet marker images, **Next.js 15.5 + React 19** (was 14.2),
ESLint and a smoke test. Science and data are unchanged; `site/public/data/` is
byte-identical to what is published now. Route and commands:
[`docs/deployment-master.md`](../../deployment-master.md). Server details (host, user,
paths) are not in this repository: use the same access and folders as in CM-02
(stages 7–9a). Rules for the web machine stay as in `docs/live/DECISIONS.md`
(2026-12-13): no `sudo`, no package installs, no change to Apache, firewall or SSH.
Stop at the first connection failure; do not retry in a loop.

## Do

1. Record the commit of `origin/main` you will publish (`git rev-parse origin/main`).
2. Build where CM-02 built (the web machine, in the same build folder, outside the
   publish folder): update the clone to that commit, check `node --version` is
   **≥ 18.18** (Next.js 15 needs it; if lower, stop and report), then:
   ```bash
   cd site
   npm ci
   npm run lint
   STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build
   BASE_PATH=/monitor npm run test:smoke
   ```
   Long commands in the background with a log (CM-02 lesson). Any failure → stop,
   publish nothing, report.
3. Publish with the rollback copy, as in the guide:
   `rsync -a --delete <PUBLISH_DIR>/ <PUBLISH_DIR>.prev/` then
   `rsync -a --delete site/out/ <PUBLISH_DIR>/`.
4. Verify:
   - sha256 of every file in `site/out/` equals `<PUBLISH_DIR>/` (same list, same hashes);
   - `site/out/data/` equals Git `site/public/data/` (sha256, file count);
   - `curl -sI` of `https://master.iag.usp.br/monitor/`, `/monitor/about/`,
     `/monitor/leaflet/marker-icon.png` and `/monitor/data/summary.json` → 200.
   If something is wrong, roll back with
   `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` and report.
5. Write the result to this repository, on `main` (documentation only): append a
   "Done" line to `docs/live/CM-03/TASKS.md` (commit published, date, Node version,
   checks and their results, file counts) and create
   `docs/live/CM-03/PUBLISH_MASTER.md` with the same plus a short handoff
   ("what was done / what failed"). No host names, users or server paths.

## Do not

- Change anything on the server other than the build folder and the publish folder
  (and its `.prev` copy). Touch Vercel. Change data. Commit anything but the two files.

## Report back

Tell Danilo in Portuguese whether the site on MASTER is updated and identical to the
build, and ask him to open https://master.iag.usp.br/monitor/ (reload with
Cmd+Shift+R).
