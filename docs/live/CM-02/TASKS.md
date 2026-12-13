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
| T5 — Staged migration on MASTER (stages 0–6, see DECISIONS) | 2026-12-13 | Stages 0–2 done. Next: stage 3 (minimal Leaflet map). |

## Done

| Task | Date | Result |
|---|---|---|
| T5.3 — Stage 2: minimal Next.js lifecycle | 2026-12-13 | Executed by Claude Code on the Mac (mandate given in the conversation). Change → local commit on the server → build → `pm2 restart` → visible in the browser through the SSH tunnel. The app runs under pm2, loopback only; `pm2 startup`/`save` deliberately not run (restart on reboot is a later decision). |
| T5.2 — Agent access without passwords | 2026-12-13 | Danilo added an SSH key to his own account and a shared bastion connection on his Mac; Claude Code reuses it and never handles passwords or one-time codes. |
| T5.1 — Stage 1: minimal page | 2026-12-13 | IT's Next.js skeleton replaced by a one-line test page, built and served by `next start` bound to the loopback interface only; Danilo saw it in his browser through an SSH tunnel. No port opened, no web-server change, no IT involvement. Run in the foreground (no pm2 yet). |
| T1 — Remove the site login | 2026-12-13 | Merged into `main` ([PR #1](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/1)) after Danilo checked the Vercel preview. Pending: removing the unused `SITE_PASSWORD` from the Vercel dashboard (administrative, needs Danilo's ok). |
| T2 — Static-export feasibility audit | 2026-12-13 | Feasible once the login is gone: export build passes and works on a plain file server. Details and caveats (`/about`, subfolder, 583 MB of data) in [FINDINGS.md](FINDINGS.md) F1. |
| T3 — External dependencies inventory | 2026-12-13 | Runtime: only OSM map tiles; cdnjs marker icons possible; Google Fonts at build only. [FINDINGS.md](FINDINGS.md) F2. |

## Paused

| Task | Since | Why |
|---|---|---|
| T4 — Message to the MASTER administrator ([draft](MASTER_QUESTIONS.md)) | 2026-12-13 | Danilo prefers to keep contact with IT to a minimum: questions are answered by inspecting the environment first; only what inspection cannot settle goes to IT. |

## Abandoned

_None._

## What did not work

_Nothing so far._
