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
| T1 — Remove the site login (code: branch + PR) | 2026-12-13 | [PR #1](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/1) open: build and local checks pass. Waiting for Danilo's visual check on the Vercel preview and merge approval. Removing `SITE_PASSWORD` from the Vercel dashboard only after merge and with Danilo's ok. |
| T4 — Message to the MASTER administrator | 2026-12-13 | Draft in [MASTER_QUESTIONS.md](MASTER_QUESTIONS.md), for Danilo to review and send. |

## Done

| Task | Date | Result |
|---|---|---|
| T2 — Static-export feasibility audit | 2026-12-13 | Feasible once the login is gone: export build passes and works on a plain file server. Details and caveats (`/about`, subfolder, 583 MB of data) in [FINDINGS.md](FINDINGS.md) F1. |
| T3 — External dependencies inventory | 2026-12-13 | Runtime: only OSM map tiles; cdnjs marker icons possible; Google Fonts at build only. [FINDINGS.md](FINDINGS.md) F2. |

## Paused

_None._

## Abandoned

_None._

## What did not work

_Nothing so far._
