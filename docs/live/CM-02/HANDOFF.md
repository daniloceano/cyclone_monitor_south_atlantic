# CM-02 — Handoff

**Status: closed. Validated by Danilo on 2026-12-15** ("Tudo certo" on the six-item
acceptance check of https://master.iag.usp.br/monitor/: map and tracks, filters, track
detail charts, wind layer, About page with sources and reload, logos). Atlas item
`cyclone-monitor/CM-02` is `done`.

## What was delivered

- **The site is live on MASTER** at https://master.iag.usp.br/monitor/ as a **static
  export** served by the lab's Apache under `/monitor/` (no Node server exposed). Guide:
  [`docs/deployment-master.md`](../../deployment-master.md).
- Code (merged after Danilo saw each result):
  [PR #1](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/1) login removed;
  [PR #2](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/2) lockfile, lint skipped in builds;
  [PR #3](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/3) static export under a sub-path;
  [PR #4](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/4) MASTER and project logos.
- Staged learning path (stages 0–9a) executed and recorded in [TASKS.md](TASKS.md); findings
  in [FINDINGS.md](FINDINGS.md). Server details are deliberately **not** in this public
  repository.
- IT made two changes on request: the `/monitor/` Apache alias and the map-tile host in
  the CSP. Test processes on the web machine were removed (2026-12-15).
- Published data are **byte-identical to Git** `site/public/data` (91 files, sha256).

## Decided in this front

See [DECISIONS.md](../DECISIONS.md) (2026-12-13 and 2026-12-15): static export first;
data route Swell → Mac → MASTER; close with data from Git; do not regenerate current data.

## Open, for the mother

1. **Vercel** is still active as fallback. Switching it off, and removing the unused
   `SITE_PASSWORD` from its dashboard, need Danilo's ok.
2. **T6 — move code to the MASTER GitLab** and document it to the lab's standard
   (Danilo, 2026-12-14). Changes the "GitHub is the only memory" rule: needs a decision.
3. **Catalogue rebuild** (IDEAS I-13): full Gramcianinov database filtered to South
   America / South Atlantic genesis, CycloPhaser, LEC reusing
   `lec-climatology-rerun_` (**current site LEC is outdated: old formula error**), CPS for
   all, explosive cyclones, satellite imagery. That front also moves the data origin to
   Swell using the tested route.
4. **Single copy of the current pipeline data** on Danilo's Mac (IDEAS I-14); raw 10 m
   wind files not found anywhere.
5. Smaller items: I-10 larger fonts, I-11 lint, I-12 Next.js advisories, I-15 logos at
   the top of the About page, I-02 OSM tile policy.
6. SSH entry to the web machine refused connections overnight 14→15 Dec and then came
   back; no cause known. If it repeats, a short note to IT.
