# CM-05 — Mandate 02: run CycloPhaser and make the satellite images, all on Swell

For **Claude Code on Danilo's Mac** (Swell through ssh with key, as in CM-04 and run 01).
Scope is only what is written here. Work until the acceptance criteria hold or you are
truly blocked; do not stop for intermediate steps. Rules: this repository's `AGENTS.md`
and the catalogue repository's `AGENTS.md`. Background: [RUN_01_REPORT.md](RUN_01_REPORT.md)
and [MANDATE-01.md](MANDATE-01.md), whose Part B specification (B2–B6) still holds
except where this mandate changes it.

## What changed since mandate 01 (child's decisions, 2026-12-18)

1. **Loader fixed.** Catalogue `main` at or after `4056021` (PR #4 merged) reads the `params-track` sections
   (`filter_params` + `phase_params`, `metadata` ignored); tests cover the real preset.
2. **`use_filter`:** the preset says `true`; CycloPhaser 2.1.3 reads it as `'auto'`.
   Danilo's decision is recorded in the catalogue's `docs/phases.md` § "Results of the
   first run" (see also `docs/live/CM-05/TASKS.md`). **Run exactly that**: if it says
   "as 2.1.3 reads the file", run the preset unchanged; if it says "without filter",
   pass `use_filter=False` through `scripts/run_cyclophaser.py --use-filter false`
   (option on `main`) and keep the preset file unchanged. If nothing is recorded yet,
   do Part B first and Part A last; if still nothing, stop Part A and report.
3. **Satellite route: download on Swell directly** (run 01 measured ~1.6–1.7 MB/s per
   connection from Swell to AWS `noaa-goes16` and NCEI/AWS GridSat). The download
   machine and the MASTER entry point are **not used at all** in this mandate: do not
   connect to them, and do not open their menus.

## Part A — CycloPhaser (A2–A4 of mandate 01)

On Swell, env `sacat312`, catalogue clone on `main` (`git pull`): `pytest -q`, trial
(`--limit 300`), the 5-track check (phases in time order, not reversed), full run,
results into `docs/phases.md` § "Results of the first run", PR from `cm05/phases-results`
(docs only; do not merge). The `UserWarning` about `use_filter=True` is expected when the
preset is run unchanged; count it in `phases_log.json`, do not silence it by editing
anything.

## Part B — Satellite (B2–B6 of mandate 01, on Swell)

- Build on the draft catalogue PR #5 (branch `cm05/satellite`: sources and
  `docs/satellite.md` from B1). Code, tests, colour tables, legend, index and image
  layout exactly as mandate 01 B2–B3.
- **Sources** (run 01): GOES-16 from AWS `noaa-goes16`, 2018 onwards (L2 CMIPF bands 09
  and 13 at 00 UTC; MCMIPF at 12 UTC, the lighter option measured); GridSat-B1 v02r01
  from NCEI HTTPS or its AWS mirror `noaa-cdr-gridsat-b1-pds`, whichever is faster from
  Swell. Use HTTP range reads (only the subset needed) where the format allows it and it
  is measurably lighter; otherwise whole files.
- **Time by time:** download one time's files into a scratch folder on Swell, crop every
  cyclone present at that time, delete the raw files, next time. Keep at most a few
  times on disk. Up to 6 parallel downloads; back off on HTTP errors; restartable.
- **Sample first** (B4): 20 cyclones of 2018–2020 and 20 of 1980–2017, measured and
  projected for the whole catalogue (images, GB, raw TB, days with the parallelism used).
  Commit 6 sample images to the catalogue's `docs/figures/satellite/`.
- **Full run only if** the projection is ≤ 30 GB of images, Swell has ≥ 3× that free in
  the target filesystem **plus** the scratch space, and the projected time is ≤ 7 days.
  Run it detached (`tmux`/`nohup`) with a log and a progress command. Do the GOES era
  first (2018–2020), then GridSat from the most recent year backwards, so a usable part
  exists early.
- **B6:** catalogue PR from `cm05/satellite` (do not merge) and, once the entries are
  final, the small PR here from `cm05/sources` mirroring `goes16_abi` and `gridsat_b1`
  into `data/metadata/sources.json`.

## Do not

- Connect to the download machine or the MASTER entry point; publish anything.
- Change `vor42`, positions, times, identifiers, the selection, the preset file or any
  phase label.
- Commit data (other than the 6 sample images and small test arrays), secrets or tokens.
- Delete anything outside the raw satellite files you downloaded yourself.

## Report

`docs/live/CM-05/RUN_02_REPORT.md` on `main` here: Part A counts, 5-track check and
which `use_filter` was used; Part B sample numbers, projection, whether the full run
started and how to watch it; PR links; what failed. A line under "Done" in
`docs/live/CM-05/TASKS.md`. Then tell Danilo in Portuguese, in two or three lines.

## Acceptance criteria

- [ ] `catalogue_phases.parquet` + `phases_log.json` for every track, 5-track check reported, results in `docs/phases.md`.
- [ ] Satellite code, tests, legend, sample of 40 cyclones measured, 6 sample images committed.
- [ ] Full run started within the limits (or stopped with the numbers).
- [ ] PRs open; `RUN_02_REPORT.md` and the TASKS line on `main`.
