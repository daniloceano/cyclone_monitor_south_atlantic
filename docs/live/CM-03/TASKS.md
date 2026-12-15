# CM-03 — Close the transition and tidy up

Opened 2026-12-15 with Danilo's authorisation (see [DECISIONS.md](../DECISIONS.md)).
Scope: [QUEUE.md](../QUEUE.md) § "CM-03 — proposed scope". Rules: [AGENTS.md](../../../AGENTS.md)
(autonomy rule of 2026-12-15: the child merges PRs itself; Danilo is asked only for
science, irreversible/administrative steps, scope changes, publishing on MASTER and the
final acceptance).

Out of scope: science, data or units; regenerating data; moving code to the MASTER GitLab
(T6); rebuilding the catalogue (CM-04). Anything new goes to [IDEAS.md](../IDEAS.md).

## In progress

| Task | Since | Notes |
|---|---|---|
| T1 — Safety copy of the pipeline data to Swell (I-14) | 2026-12-15 | Mandate [MANDATE-01.md](MANDATE-01.md) for Claude Code on the Mac. Not reported yet (no `BACKUP_I14.md` on `main` as of 2026-12-15 14:40 UTC). |

## Done

| Task | Date | Result |
|---|---|---|
| T1 — Safety copy of the pipeline data to Swell (I-14, [MANDATE-01.md](MANDATE-01.md)) | 2026-12-15 | Claude Code: the clone's whole `data/` copied with `rsync -a` to `/home/danilocs/backups/cyclone_monitor/2026-12-15_mac_data/` on Swell, with `MANIFEST.sha256.txt` (sha256 `f2fd222d…ab1d7`). **22,900 files, 1,584,907,933 bytes; re-hashed on Swell: all identical, no differences.** Folder made read-only. `data/raw/wind10/` does not exist (not recreated). Nothing outside `data/` looks like data. Clone untouched. Details: [BACKUP_I14.md](BACKUP_I14.md). |
| T2 — Switch Vercel off | 2026-12-15 | Danilo, in the dashboard: `SITE_PASSWORD` removed and the Git repository disconnected (no more builds on push). **Pause was not available to him** in the dashboard, and the cloud connector has no permission (403). Checked through the connector: the project shows no Git link and its Vercel Authentication covers `all_except_custom_domains`, i.e. every `*.vercel.app` address of the project asks for a Vercel team login, so the old site is not publicly reachable. The last production deployment (CM-03 code) stays frozen. The project is **not** deleted (needs a separate authorisation). |
| T4 — Publish `main` on MASTER ([MANDATE-02.md](MANDATE-02.md)) | 2026-12-15 | Claude Code: published `main` at `95c77936e327711db29d6266c64acfd29720d37b` (PR #8 merge). Node v20.20.2 (npm 10.8.2) on the web machine. `npm ci` 404 packages, 0 vulnerabilities; `npm run lint` 0 problems; static build OK (Next.js 15.5.29); smoke test 5/5 pass. Rollback copy taken, then published. Checks: build vs publish folder **141 files, sha256 identical**; build `data/` vs Git `site/public/data` **91 files, sha256 identical**; `/monitor/`, `/monitor/about/`, `/monitor/leaflet/marker-icon.png`, `/monitor/data/summary.json` all **200**; live `index.html` sha256 equals the build. No rollback. Details: [PUBLISH_MASTER.md](PUBLISH_MASTER.md). |
| T0 — Open the front | 2026-12-15 | Atlas item `cyclone-monitor/CM-03` set to `active`; this folder created; queue line updated. |
| T3 — Site and repository items | 2026-12-15 | One PR (branch `claude/cm03-site-items`). **I-10** type about 1 px larger everywhere (Tailwind scale + fixed sizes + chart ticks). **I-15** logos with names at the top of About (removed from the About top bar to avoid showing them twice). **I-04** layout description now "1 January 1979 to 7 January 2021" (dataset titles on About untouched). **I-02** Leaflet marker images self-hosted (`site/public/leaflet/`), no CDN left; OSM tiles kept (only tile host in MASTER's CSP) with attribution and an explicit Referer policy, as the OSM tile policy asks. **I-12** Next.js 14.2.35 → 15.5.29 with React 19 and React-Leaflet 5, nested PostCSS forced to the patched version: `npm audit` 0 vulnerabilities. **I-11** ESLint 9 back (`npm run lint`, 0 problems; fixed one unescaped apostrophe, unused imports, one hook dependency). **I-06** smoke test `npm run test:smoke` (serves the static export under `/monitor/`, checks pages, scripts, styles, logos, marker images and data files load, no CDN) and CI workflow `site-checks` (lint + static build + smoke). **I-05** `scripts/preprocess_data.py` → `scripts/build_site_data.py`, `scripts/data/preprocess_data.py` → `scripts/data/build_consolidated_tracks.py`, all references updated (historical records left as written). **I-07** `scripts/README.md` rewritten from the scripts' docstrings. **I-08** `wget-log` removed and ignored. Verified here: lint, static and default builds, smoke test 5/5, headless-browser screenshots of map, track detail, wind layer and About (no console errors). |
| T2a — Repository and docs no longer depend on Vercel | 2026-12-15 | Same PR: `vercel.json` (empty) removed; README, `docs/deployment.md` (now "former Vercel hosting"), `docs/deployment-master.md` (production, checks before publishing, sha256 check after), architecture, env examples, `.gitignore` comments, AGENTS.md § 8 updated. Obsolete About line about "password protection (Vercel CDN limitation)" removed (there is no login since 2026-12-13). |

## Paused / abandoned

_(none)_
