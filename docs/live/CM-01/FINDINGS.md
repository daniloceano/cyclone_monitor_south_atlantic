# CM-01 — Findings

## Checkpoint at opening (2026-12-13)

Source: the mother conversation's checkpoint in the CM-01 opening prompt. Each claim was
re-checked in this repository on 2026-12-13 against `main` at the commit of 2026-09-11
("use keyless map tiles"). **Verified** = confirmed in the repository; **reported** =
taken from the checkpoint, not checkable from GitHub alone.

| # | Claim | Status | Evidence / note |
|---|---|---|---|
| 1 | Vercel production runs the current `main` (2026-09-11 commit); deploy healthy. | **Reported** | Not checked in Vercel during CM-01. No visual check either. |
| 2 | The scientific refactoring of the December 2026 migration package already landed in August 2026 (Wind 10 m, consolidated base, track-only removed, single source registry, header selector, basin height filter, vor42 out of the UI, About reorganised). | **Verified** | Commits of 2026-08-12 and 2026-08-20; README "Data architecture". |
| 3 | Wind 100 m authorship corrected to Paredes Quispe; DOIs 10.5281/zenodo.19378255 (10 m) and 10.5281/zenodo.19353037 (100 m). | **Verified** | `data/metadata/sources.json`, README "Data sources". |
| 4 | Authorised cleanup (~880 MB) recorded. | **Verified** | `docs/cleanup_inventory.md` (879 MB, executed 2026-08-20). |
| 5 | No `AGENTS.md`, `docs/live/` or `docs/atlas-project.json`. | **Verified** (before CM-01) | Created by CM-01. |
| 6 | Site login by password (middleware), password in plain text in `docs/deployment.md`; `/data/` JSONs are reachable without login. | **Verified**, and wider | The password was also in `.env.example` and `site/.env.example`. `site/middleware.ts` documents that static JSON is not gated. |
| 7 | ~580 MB of site JSON committed in `site/public/data/`. | **Verified** | 581 MB on disk. |
| 8 | CPS data exported by hand from `paper_energy_patterns`, no DOI (`doi: null`). | **Verified** | `data/metadata/sources.json`. |
| 9 | Tiles from `tile.openstreetmap.org`; Leaflet assets via cdnjs. | **Verified** | `site/src/components/CycloneMap.tsx`. |
| 10 | "1979–2020" in the login and the layout metadata. | **Verified** | `site/src/app/login/page.tsx`, `site/src/app/layout.tsx`. |
| 11 | `scripts/preprocess_data.py` duplicated/divergent from `scripts/data/preprocess_data.py`, with a track-only comment. | **Partly verified** | Same name, **different purposes** (site JSON vs consolidated CSV), not copies. Track-only comment present. |
| 12 | No automated tests. | **Verified** | No test files tracked. |
| 13 | MASTER migration not started; administrator questions unanswered. | **Reported** | Nothing in the repository about MASTER. |

## Other findings

- `scripts/README.md` still describes the pre-August wind scripts (`load_wind100.py`,
  `merge_wind100.py`). Filed as I-07 in [IDEAS.md](../IDEAS.md).
- `wget-log` (failed Zenodo download, 2026-03-31) is tracked at the root. Filed as I-08.
- Atlas Vivo already has an objective `monitor-ciclones` with three of its own planned
  tasks (MASTER prototype, bomb cyclones, CPS for all cases). `docs/atlas-project.json`
  uses that objective id and does **not** bind or adopt those tasks; whether to link
  them is a decision for Danilo / the mother.
