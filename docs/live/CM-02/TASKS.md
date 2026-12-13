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
| T5 — Staged migration on MASTER, stage 0: read-only inspection of the web machine | 2026-12-13 | Mandate 01 for Claude Code on Danilo's Mac (given in the conversation; host details kept out of this public repository). Nothing is changed on the server. |

## Done

| Task | Date | Result |
|---|---|---|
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
