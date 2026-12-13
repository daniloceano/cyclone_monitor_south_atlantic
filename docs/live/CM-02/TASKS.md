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
| T1 — Remove the site login (code: branch + PR) | 2026-12-13 | Decided by Danilo 2026-12-13. Middleware, login page, `/api/auth` routes, logout buttons, `SITE_PASSWORD` in examples and docs. Removing the variable from the Vercel dashboard only after merge and with Danilo's ok. |
| T2 — Static-export feasibility audit (GitHub only) | 2026-12-13 | Can the site become a Next.js static export? Routes, handlers, images, absolute `/data/` fetches, subdomain vs subfolder, the ~581 MB of JSON. |
| T3 — External dependencies inventory | 2026-12-13 | Map tiles, Leaflet assets via cdnjs, anything else. Basemap choices are Danilo's. |
| T4 — Message to the MASTER administrator | 2026-12-13 | Short text in Portuguese for Danilo to send (agents send nothing). |

## Done

_None yet._

## Paused

_None._

## Abandoned

_None._

## What did not work

_Nothing so far._
