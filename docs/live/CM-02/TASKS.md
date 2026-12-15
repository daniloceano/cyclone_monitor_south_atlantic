# CM-02 — Migration to MASTER · tasks

Opened 2026-12-13 with Danilo's authorisation ([DECISIONS.md](../DECISIONS.md)).
Goal: remove the operational dependency on Vercel and host the monitor on
MASTER/IAG-USP, with processed data on Swell and code on GitHub, **without changing the
science or the site's behaviour**. Vercel stays active as fallback until MASTER is
accepted.

Limits: no DNS, cutover, Vercel project deletion or administrative change without
Danilo's explicit authorisation; JSON stays in Git until MASTER is validated and the
fallback is defined; nothing runs locally in place of Swell; no history rewrite.

## In progress

| Task | Started | Notes |
|---|---|---|
| T5 — Staged migration on MASTER (stages 0–8, see DECISIONS) | 2026-12-13 | **Published at https://master.iag.usp.br/monitor/ (2026-12-14), map background working since 2026-12-15** after IT allowed the OSM tile host in the `/monitor/` CSP. Test processes removed on 2026-12-15. Next: stage 9b (web data from Swell instead of Git), **blocked** until the Swell location of the processed data is known (T5.11); Danilo's item-by-item acceptance. |

## Done

| Task | Date | Result |
|---|---|---|
| T5.12 — Stage 9a.2: locate pipeline data on Danilo's Mac (read-only) | 2026-12-15 | Claude Code: the only clone on the Mac (main, clean) holds `data/raw` (654 MB: `tracks_SAt_source.csv`, `wind100/` 43 years; **no `wind10/`**) and `data/processed` (901 MB: consolidated CSV, `tracks_by_id/` 6,790 files, `cyclone_categories.json`), latest change 2026-09-11 15:58, same minute as the site JSON on disk. Conda env `data` (pandas 2.2.2, pyarrow 17.0.0). **Evidence** that the pipeline ran there; **not verified** by content/hash. Wind 10 m raw data not found on the Mac. Per Danilo, data are not regenerated (to be replaced, IDEAS I-13). |
| T5.11 — Stage 9a: Swell inventory and data comparison (read-only) | 2026-12-15 | Claude Code: the three pm2 test processes on the web machine were deleted (pm2 list empty, no save/startup). **No clone of this repository and no processed-data folder found on Swell** (searched home and `/`); only the stage 5b test file. Python env `paper_energy_patterns` exists on Swell with pandas 2.3.3 (within `>=2.0,<3`). Published data vs Git `site/public/data`: 91 files each, **sha256 identical for all 91**. So the site serves exactly what is in Git, but Swell as the data origin is **not verified**: the repo does not record the Swell path of the data (gap against the source-traceability rule). Needs Danilo: where the pipeline runs and where its outputs live. |
| T9 — MASTER and project logos in the top bar | 2026-12-14 | Merged ([PR #4](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/4)) after Danilo saw them on the MASTER address. |
| T5.10 — Stage 8: first publication on MASTER | 2026-12-14 | PR #4 branch (`f0524f1`, with logos) built as a static export and copied to the publish folder served by Apache under `/monitor/`. From outside: pages, logos and data return 200; JSON is gzip-compressed. Danilo: logos, tracks, legend and filters OK. **Map background grey:** the server's `Content-Security-Policy` `img-src` does not allow the OSM tile host (diagnosed by Claude Code; Vercel has no such header). |
| T7, T8 — Reproducible builds (lockfile, lint skipped) and static export under `/monitor/` | 2026-12-14 | Merged after Danilo's approval ([PR #2](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/2), [PR #3](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/3)). Guide: [`docs/deployment-master.md`](../../deployment-master.md). |
| T5.9 — Stage 7: static export on the web machine | 2026-12-14 | PR #3 branch built with `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor` on the server (out/ 583 MB, ~100 s with install), previewed under `/monitor/` by a loopback-only static server through the tunnel; Danilo: "apparently all fine" (item-by-item not confirmed). |
| T5.8 — Stage 6: real site on the web machine | 2026-12-14 | Commit `fd2533a` cloned from GitHub, `npm install` + build (lint skipped), served by pm2 on loopback next to the test app. Danilo's overall check through the tunnel: fast and "behaves like Vercel" after an initial reload (first-minute problems attributed by him to his connection; not verified). Item-by-item comparison not done. Findings: no lockfile, parent-folder ESLint config breaks the build → [PR #2](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/2); Next 14.2.35 has open security advisories fixed only in newer majors. |
| T5.7 — Stage 5b: first product Swell → Mac → web machine | 2026-12-14 | Synthetic JSON generated on Swell, copied by Claude Code with rsync through the Mac, shown on the map. **Verified:** a file *created* in `public/` after the build is served only after `pm2 restart` (no rebuild needed); replacing an existing file needs neither. Not yet tested: transfer time for the full ~580 MB, and serving data from a folder outside the app. |
| T5.6 — Stage 5a: how the web machine and Swell talk (read-only) | 2026-12-14 | No shared folder or automount on the web machine, and **no network path found in either direction** between it and Swell in short connection tests (IT reports stricter access rules for the web machine). IT's statement that MASTER reaches Swell directly is **not confirmed** from this machine. rsync exists on both sides; disk space on the web machine is ample. |
| T5.5 — Stage 4: frontend reads a JSON | 2026-12-14 | Synthetic test track (marked as such) fetched at runtime from `public/` and drawn on the map. **Verified:** replacing the content of an existing JSON, with no build and no restart, shows the new data on reload. **Not tested yet:** files created after the build (Next.js docs say they may not be served), and data served from a folder outside the app. |
| T5.4 — Stage 3: minimal Leaflet map | 2026-12-14 | Leaflet 1.9.4 + React-Leaflet 4.2.1 installed in the project folder only (same ranges as the real site), map loaded with `next/dynamic` and `ssr: false`, served by pm2 on loopback and checked by Danilo through the tunnel. `npm audit` warnings left untouched on purpose. |
| T5.3 — Stage 2: minimal Next.js lifecycle | 2026-12-13 | Executed by Claude Code on the Mac (mandate given in the conversation). Change → local commit on the server → build → `pm2 restart` → visible in the browser through the SSH tunnel. The app runs under pm2, loopback only; `pm2 startup`/`save` deliberately not run (restart on reboot is a later decision). |
| T5.2 — Agent access without passwords | 2026-12-13 | Danilo added an SSH key to his own account and a shared bastion connection on his Mac; Claude Code reuses it and never handles passwords or one-time codes. |
| T5.1 — Stage 1: minimal page | 2026-12-13 | IT's Next.js skeleton replaced by a one-line test page, built and served by `next start` bound to the loopback interface only; Danilo saw it in his browser through an SSH tunnel. No port opened, no web-server change, no IT involvement. Run in the foreground (no pm2 yet). |
| T1 — Remove the site login | 2026-12-13 | Merged into `main` ([PR #1](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/1)) after Danilo checked the Vercel preview. Pending: removing the unused `SITE_PASSWORD` from the Vercel dashboard (administrative, needs Danilo's ok). |
| T2 — Static-export feasibility audit | 2026-12-13 | Feasible once the login is gone: export build passes and works on a plain file server. Details and caveats (`/about`, subfolder, 583 MB of data) in [FINDINGS.md](FINDINGS.md) F1. |
| T3 — External dependencies inventory | 2026-12-13 | Runtime: only OSM map tiles; cdnjs marker icons possible; Google Fonts at build only. [FINDINGS.md](FINDINGS.md) F2. |

## Pending (not started)

| Task | Noted | Notes |
|---|---|---|
| T6 — Move the code to the MASTER GitLab and document it at least to the lab's existing standard (keep ours where it is more detailed) | 2026-12-14 (Danilo) | To scope once the lab's GitLab structure is known. Changes the rule "GitHub `main` is the only project memory": needs Danilo's decision on where state and docs live afterwards. |

## Paused

| Task | Since | Why |
|---|---|---|
| T4 — Message to the MASTER administrator ([draft](MASTER_QUESTIONS.md)) | 2026-12-13 | Danilo prefers to keep contact with IT to a minimum: questions are answered by inspecting the environment first; only what inspection cannot settle goes to IT. |

## Abandoned

_None._

## What did not work

- 2026-12-13, stage 3: a long `npm install` over SSH with no output dropped the shared connection; automatic reconnection attempts offered several keys to the bastion and the bastion refused further connections until IT released them. Fix on the Mac side: no public-key attempts on the bastion, keep-alive on both hops, long commands run in the background with a log, and agents stop at the first connection failure instead of retrying.
