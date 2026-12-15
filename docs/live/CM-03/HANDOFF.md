# CM-03 — Handoff

**Status: closed. Validated by Danilo on 2026-12-15** (visual check of MASTER accepted,
then "Fechar a CM-03" on the closing question). Atlas item `cyclone-monitor/CM-03` is
`done`.

## What was delivered

1. **Site on MASTER updated** — https://master.iag.usp.br/monitor/ serves `main` at
   `95c7793` (includes [PR #7](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/7)),
   byte-identical to the build (141 files, sha256); data identical to Git
   `site/public/data` (91 files). Rollback copy kept on the server.
   [PUBLISH_MASTER.md](PUBLISH_MASTER.md)
2. **Site and repository items** (PR #7): larger type (I-10); logos at the top of About
   (I-15); period in the page metadata (I-04); Leaflet marker images self-hosted, OSM
   tiles kept within MASTER's CSP (I-02); Next.js 14.2 → 15.5 with React 19, `npm audit`
   0 vulnerabilities (I-12); ESLint back (I-11); smoke test of the static export and CI
   workflow `site-checks` (I-06); the two `preprocess_data.py` renamed (I-05);
   `scripts/README.md` rewritten (I-07); `wget-log` removed (I-08).
3. **Vercel switched off** — Git disconnected and `SITE_PASSWORD` removed by Danilo in
   the dashboard; pause was not available, but every project address requires a Vercel
   team login. Project **not** deleted. Docs no longer depend on Vercel
   (`docs/deployment.md` keeps the record).
4. **Safety copy of the pipeline data on Swell** (I-14) — 22,900 files (≈ 1.58 GB),
   sha256-verified, read-only: [BACKUP_I14.md](BACKUP_I14.md).

No science, data or units were changed. Tasks: [TASKS.md](TASKS.md); small decisions:
[DECISIONS_LOCAL.md](DECISIONS_LOCAL.md).

## Open, for the mother

1. **Delete the Vercel project?** Only with Danilo's separate authorisation. Nothing
   depends on it.
2. **Raw 10 m wind files** are still missing everywhere searched (Mac, Swell). They can
   be downloaded again from Zenodo (`scripts/data/download_wind.py`) when CM-04 needs
   them.
3. Generated data files still say `scripts/preprocess_data.py` in a `generated_by`
   string (`site/public/data/sources.json`, `data/SOURCES.md`, registry); they follow at
   the next regeneration (CM-04).
4. Still pending from before: **T6** (move code to the MASTER GitLab) and **CM-04**
   (catalogue rebuild, LEC with the corrected formula).
