# CM-05 — Mandate 01: life-cycle phases for the whole catalogue, and satellite imagery

For **Claude Code on Danilo's Mac** (Swell and the download machine through ssh). Scope is
only what is written here. Work until the acceptance criteria hold or you are truly
blocked; do not stop to ask about intermediate steps. Rules: this repository's
`AGENTS.md` and the catalogue repository's `AGENTS.md`.

**Input from Danilo, given in the prompt that hands you this mandate:** the name of the
**download machine on the Swell network** and that he has opened its session. It is
reached through the same MASTER entry point as in CM-04 (password + authenticator).
**Never ask for, read or store his password or codes.** Danilo opens the connection
himself in a terminal with SSH connection sharing (`ControlMaster`/`ControlPersist`, as
in CM-04 mandate 05) and leaves it open; reuse **only** that shared connection. If a
command would need a new login, stop and ask him to reopen the session: failed or
repeated logins get the IP blocked at the entry point. Without it, do Part A only
and stop Part B at step B1. **Never write that machine's name, address, user or paths in
Git** (public repositories); call it "the download machine" there.

## Context

- Catalogue repository `daniloceano/south-atlantic-cyclone-catalogue`, `main` at or after
  `ec29510` (PR #3): `src/sacatalogue/phases.py`, `scripts/run_cyclophaser.py`,
  `docs/phases.md`, `metadata/sources.json` → `cyclophaser` (configuration pending).
  Swell clone: `/home/danilocs/south-atlantic-cyclone-catalogue/` (was on branch
  `cm04/updated-database`, same content as the old `main`). Catalogue build:
  `data/processed/` of that clone (25,508 tracks, hourly points).
- Decisions (Danilo, 2026-12-17; see `docs/live/CM-05/TASKS.md`):
  1. CycloPhaser with the TRACK configuration calibrated for the Gramcianinov database:
     the preset **`params-track`**.
  2. Satellite: **GOES-16 ABI for 2018–2020** (true colour, enhanced IR, water vapour)
     and **GridSat-B1 for 1980–2017** (enhanced IR and water vapour; no true colour).
  3. **One time every 12 h, at 00 and 12 UTC**, for every cyclone; IR and water vapour at
     both; true colour only at 12 UTC.
  4. The site shows only the new phases; the old ones are set aside (no comparison).
- Lessons from CM-04: Swell → Mac copies are slow (~30 kB/s per connection); the MASTER
  entry point blocks an IP after failed or many connections.

## Part A — CycloPhaser for every catalogue track

A1. In the CycloPhaser repository (`daniloceano/CycloPhaser`, public; use Danilo's clone
    on the Mac if there is one, after `git fetch`, or a fresh clone in a temporary
    folder), take `research/labels/configs/cyclophaser_params-track.yaml` from the
    commit that matches the PyPI release 2.1.3 (tag `v2.1.3` or equivalent; if the file
    differs between that commit and `main`, use the 2.1.3 one and report the difference).
    Copy it **byte for byte** to the catalogue's `config/cyclophaser_params-track.yaml`.
    Fill `metadata/sources.json` → `cyclophaser.configuration`: `origin_commit`,
    `sha256`, `pending: false`. If the file sets `boundary_padding` to something other
    than `"edge"`, or sets `hemisphere`, or `load_params` refuses it, **stop Part A and
    report** (do not edit the preset).
A2. On Swell, in a Python ≥ 3.12 environment: `pip install -e ".[phases,build,test]"`,
    `pytest -q` (green), then a trial
    `python scripts/run_cyclophaser.py --processed data/processed --limit 300 --workers 8`.
    Look at 5 tracks (plot `vor42` coloured by phase into a temporary folder): the
    sequence must read incipient → intensification → mature → decay in time, not
    reversed. Then the full run with as many workers as Swell allows politely.
A3. Results into `docs/phases.md` § "Results of the first run" (counts from
    `phases_log.json`: tracks, labelled points, failures and their causes, points per
    phase, the 15 most common sequences, run time) and the `phases_log.json` sha256.
    Change no label by hand.
A4. Catalogue PR from branch `cm05/phases-run` (config file, sources entry, docs). Do
    not merge (the child does).

## Part B — Satellite imagery

Adapt [`Victorrani/sat_goes`](https://github.com/Victorrani/sat_goes) (MIT, Victor
Ranieri) where it helps: keep its copyright and licence notice in every adapted file and
credit it in the docs. Code lives in the catalogue repository
(`src/sacatalogue/satellite/`, `scripts/satellite/`), with unit tests on tiny synthetic
arrays (no downloads in tests).

B1. **Provenance first** (`metadata/sources.json`, schema as the other entries, plus
    `docs/satellite.md`): `goes16_abi` (NOAA GOES-R ABI, product used, NOAA open-data
    archive on AWS `noaa-goes16`, licence/use terms as stated by NOAA, access date) and
    `gridsat_b1` (NOAA CDR GridSat-B1 v02r01, DOI and citation Knapp et al. 2011, NOAA
    CDR use agreement, access method). Check **how far back** each archive actually goes
    (AWS for GOES-16; NCEI HTTPS/THREDDS for GridSat; the CPTEC archive if faster) and
    record it. Credit `sat_goes`. No image is made before both entries exist.
B2. **Products** (same look for both eras, so a 1995 and a 2019 image read alike):
    - `ir` — enhanced infrared: GOES ch13 (10.3 µm) / GridSat `irwin_cdr` (11 µm);
      greys for warm tops, a colour enhancement for cold tops below about −30 °C.
    - `wv` — water vapour: GOES ch09 (6.9 µm) / GridSat `irwvp` (6.7 µm); one colour
      table for both (moist = white/blue, dry = dark/brown).
    - `tc` — true colour, GOES only, 12 UTC only (channels 1–3 with the synthetic green,
      as `sat_goes`; 2 km resolution is enough).
    Fixed colour tables and value ranges, written in `docs/satellite.md` and as
    `data/processed/satellite_legend.json`, which the site shows as the colour bar
    (**no colour bar inside the images**). Schema the site reads (site PR #17):
    `{"products": {"ir": {"label": "...", "units": "°C", "stops": [[value, "#rrggbb"], ...]},
    "wv": {...}, "tc": {"label": "True colour", "units": null}}}`, stops in display order
    (warm to cold), enough of them to draw the table as a CSS gradient.
B3. **Images.** For every catalogue track, at every **00 and 12 UTC** time that is a point
    of the track (hourly points, so these times exist exactly), and only where the
    product exists for that date (GOES 2018-01-01 onwards for 2018–2020 cyclones;
    GridSat 1980–2017; cyclones of 1979 get none): one image per product, plate carrée
    crop **30° × 30° centred on the cyclone position at that time** (handle ±180°),
    **512 × 512 px WebP** (quality ~75), with Natural Earth coastlines (the catalogue
    already has them) and a light 10° grid; no title, no colour bar; pixels outside the
    satellite disk transparent or a neutral grey. GOES: the full-disk scan starting at
    the nominal hour (L2 CMI or MCMI, whichever downloads lighter; record which).
    Process **time by time** on the download machine: download the time's files once,
    make every cyclone's crops for that time, delete the raw files, move on. Images go
    to Swell under the catalogue clone,
    `data/processed/satellite/{product}/{year}/{track_id}_{YYYYMMDDHH}.webp` (`year` =
    year of the image time; products named exactly `ir`, `wv`, `tc`), and an index
    `data/processed/satellite_index.parquet` (`file` relative to `data/processed`, i.e.
    starting with `satellite/`): `track_id, time, product, file,
    source (goes16|gridsat_b1), source_file, lon_c, lat_c, west, east, south, north,
    bytes, status` (`ok` or the reason it is missing). Restartable (skip what exists).
B4. **Sample first**: 20 cyclones of 2018–2020 and 20 of 1980–2017 spread over the
    decades. Measure bytes per image per product, raw download size and time per time
    step, CPU time, transfer speed download machine → Swell. Project the full run
    (images, GB, days) and put the numbers in `docs/satellite.md` and the report.
    Commit 6 sample images (2 per product, < 100 kB each) to the catalogue's
    `docs/figures/satellite/` for the site work.
B5. **Full run only if** the projection is ≤ 30 GB of images, Swell has ≥ 3× that free in
    the target filesystem, and the projected time is ≤ 7 days; otherwise stop after the
    sample and report the numbers (the child decides with Danilo). Run it detached
    (`tmux`/`nohup`) with a log; the report may be written while it runs, with the
    command to check progress.
B6. Catalogue PR from branch `cm05/satellite` (code, tests, docs, sources, sample
    figures). Do not merge. Also mirror the final `goes16_abi` and `gridsat_b1` entries
    (DOI, licence, access date, `pending` removed) into this repository's
    `data/metadata/sources.json` (entries already there as `pending`), in a small PR from
    branch `cm05/sources`.

## Do not

- Change `vor42`, positions, times, identifiers, the selection or any existing table.
- Edit CycloPhaser parameters or phase labels by hand.
- Touch the MASTER **web machine**, or open new sessions at the entry point (use only
  Danilo's open shared connection, which leads to the download machine); nothing is
  published in this mandate.
- Write host names, users, addresses or private paths of the download machine into Git.
- Commit data (other than the 6 sample images and small test arrays), secrets or tokens.
- Delete anything outside the raw satellite files you downloaded yourself.

## Report

`docs/live/CM-05/RUN_01_REPORT.md` on `main` of this repository (documentation only):
what ran where (Swell paths), Part A counts and the 5-track check, Part B sources and
coverage found, sample measurements and projection, whether the full run started (and
how to watch it), links to the two catalogue PRs, what failed. Add a line under "Done" in
`docs/live/CM-05/TASKS.md`. Then tell Danilo, in Portuguese and in two or three lines,
that the report is on GitHub.

## Acceptance criteria

- [ ] `params-track` copied verbatim; sources entry filled; tests green.
- [ ] Phases for every catalogue track in `catalogue_phases.parquet`, with `phases_log.json`; 5-track check reported.
- [ ] `goes16_abi` and `gridsat_b1` provenance entries and `docs/satellite.md`, `sat_goes` credited.
- [ ] Sample of 40 cyclones done, measured and projected; sample images committed.
- [ ] Full run started (if within the limits) or stopped with the numbers.
- [ ] Two catalogue PRs open; `RUN_01_REPORT.md` and the TASKS line on `main`.
