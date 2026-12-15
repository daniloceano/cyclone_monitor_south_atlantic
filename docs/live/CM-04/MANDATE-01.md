# CM-04 — Mandate 01: import the full Gramcianinov database and build the catalogue

For **Claude Code on Danilo's Mac** (Swell through ssh). Scope is only what is written
here. Work until the acceptance criteria hold or you are truly blocked; do not stop to
ask about intermediate steps. Rules: this repository's `AGENTS.md` and the catalogue
repository's `AGENTS.md`.

## Context

- Front CM-04 rebuilds the monitor's catalogue from the **full** Gramcianinov et al.
  (2020) ERA5 track database (Mendeley Data **V4**, `10.17632/kwcvfr52hp.4`, CC BY 4.0;
  V4 is still the latest, checked 2026-12-15).
- New repository: **`daniloceano/south-atlantic-cyclone-catalogue`** (code MIT, data
  CC BY 4.0). It already has the selection rule decided by Danilo
  (`config/selection.yaml`, `docs/selection.md`), the masks and selection code
  (`src/sacatalogue/`), the Natural Earth download with pinned sha256, tests and a
  provenance registry (`metadata/sources.json`) with `null` fields for you to fill.
- Decisions (`docs/live/DECISIONS.md`, `docs/live/CM-04/TASKS.md`):
  - **Selection:** genesis (first point) over the South American continent **or** at
    least one point over the South Atlantic (Equator–60°S, coast–20°E, closed at
    67.27°W). Already coded; do not change the rule or its parameters.
  - **IDs:** keep the source's own track identifiers unchanged. Link an old monitor
    cyclone to a new one **only** with an exact, verifiable match (below).
  - **Site content (later mandate):** old wind and CPS only for matched cyclones; old
    LEC hidden. Nothing on the site changes in this mandate.
- Old monitor data (for the matching only, read-only): the Swell safety copy
  `/home/danilocs/backups/cyclone_monitor/2026-12-15_mac_data/` (`raw/tracks_SAt_source.csv`
  and `processed/`), see [CM-03/BACKUP_I14.md](../CM-03/BACKUP_I14.md). Never write there.
- **Reanalysis:** use the **ERA5** tracks only (the monitor has always been ERA5-based);
  CFSR/CFSv2 files are downloaded with the rest (complete provenance) but not used.

## Do

1. **Working area on Swell.** Clone the catalogue repository on Swell (if Swell cannot
   reach GitHub or the repository is still private there, clone on the Mac and `rsync`
   the code over; never copy secrets). Data go in the clone's `data/` (ignored by Git).
   Create a Python environment there (`pip install -e ".[test]"`); run
   `python scripts/download_natural_earth.py` and `pytest -q` (must pass).
2. **Look for an existing copy first.** Search Swell (read-only: `find`/`ls` in Danilo's
   home and the usual data folders) for Gramcianinov track files that may already
   exist (e.g. used by `lec-climatology-rerun_` or older projects). Record what you
   find (path, size, date) but **download V4 fresh** from Mendeley Data into
   `data/raw/gramcianinov_v4/` (all files of the dataset, untouched, including its
   README). If an old copy exists, compare sha256 and report.
3. **Provenance before use.** Write `data/raw/gramcianinov_v4/MANIFEST.sha256.txt`
   (`sha256  size  name`), then fill every `null` in `metadata/sources.json` →
   `gramcianinov_tracks`: `access_date`, `files` (name → sha256), `swell_path`
   (absolute path is fine, Swell is not the MASTER web machine), `variables`
   (columns used), `coverage` (period, hemisphere/domain, time step, number of tracks
   and points **as measured**, not typed by hand). Quote in `docs/data-format.md` what
   the dataset README says about the domain, tracking filters (lifetime, distance),
   time step and file format, with the file name.
4. **Reader.** Add `src/sacatalogue/read_gramcianinov.py` that turns the ERA5
   Southern-Hemisphere track files into one tidy table: `track_id` (source identifier,
   unchanged; if the source numbers tracks per file/year, document how the identifier
   is formed so it is unique and reproducible), `time` (UTC), `lon` (normalised to
   −180..180), `lat`, and every other per-point field the source provides (e.g. T42
   vorticity, with its units and sign **as in the source** — do not change units or
   sign; write them down). Add a unit test with a small excerpt of a real file (a few
   tracks, with attribution in the test file).
5. **Build.** Add `scripts/build_catalogue.py` (inputs and outputs as arguments,
   writes a JSON build log with input sha256s, code commit, counts and timing):
   - read → `select_tracks` → write to `data/processed/`:
     `catalogue_points.parquet` (all points of the selected tracks, plus
     `on_continent`, `in_south_atlantic`) and `catalogue_cyclones.parquet` (one row per
     selected track: genesis time/position, the two flags, `n_points`, first/last time,
     lifetime in hours, `genesis_region`).
   - **`genesis_region`:** use it only if the source provides it, or if you find the
     exact hotspot definition used for the old catalogue (code or paper table) with a
     reference; record which. Otherwise leave it null and report — **do not invent
     region boxes** (scientific decision).
   - No cyclone count hard-coded anywhere.
6. **Checks** (write them to `docs/build-report.md` in the catalogue repository):
   - counts: total ERA5 SH tracks read; selected; by criterion (continent only,
     Atlantic only, both); per year (table) and per month; years covered;
   - tracks dropped for data problems (duplicated times, NaNs, longitudes out of
     range), with reasons; must be zero or explained;
   - **samples:** 5 random selected tracks + 3 random rejected tracks compared
     point by point with the original file (show source line ranges); all identical
     except the documented longitude normalisation;
   - a map (`docs/figures/genesis_map.png`, < 1 MB): genesis points of the selected
     tracks coloured by criterion, with the South Atlantic box outline.
7. **Match with the old monitor catalogue** (`scripts/match_old_catalogue.py`,
   output `data/processed/old_to_new_ids.csv` and a section in `docs/build-report.md`):
   an old `track_id` is linked to a new one only if both tracks have **the same set of
   timestamps** and every point is within a tolerance justified by the stored precision
   of the two files (state it; e.g. equal after rounding to the old file's decimals).
   Report: old tracks, matched 1:1, unmatched, ambiguous (more than one candidate —
   never resolve these by guessing), and the distribution of the largest position
   difference among matched pairs. Unmatched old tracks stay unmatched.
8. **Pull request** in the catalogue repository from branch `cm04/import-gramcianinov`
   with all code, tests, docs and the filled `metadata/sources.json` (no data files;
   the figure is fine). `pytest -q` passes. Do not merge it (the child does).
9. **Report here** on `main` (documentation only): `docs/live/CM-04/IMPORT_REPORT.md`
   with the Swell paths, the key numbers (counts by criterion, years, matching result),
   the PR link, what failed and any open question; add a line under "Done" in
   `docs/live/CM-04/TASKS.md`. Then tell Danilo, in Portuguese, that it is done.

## Do not

- Change the selection rule, its parameters, units, signs or identifiers.
- Touch the MASTER web machine, the monitor site code or `site/public/data/`.
- Write to or delete anything in the Swell safety copy or other existing data folders.
- Commit data files (other than the small test excerpt and the figure), secrets or
  tokens.
- Publish a release or mint a DOI (Danilo's decision, later).

## Acceptance criteria

- [ ] V4 downloaded on Swell with a sha256 manifest; `sources.json` has no `null` left for `gramcianinov_tracks`.
- [ ] `catalogue_points.parquet` and `catalogue_cyclones.parquet` built by the script, with a JSON build log.
- [ ] `docs/build-report.md` with counts, dropped tracks, samples identical to source, map, matching result.
- [ ] `pytest -q` passes, including the reader test.
- [ ] PR open in the catalogue repository; `IMPORT_REPORT.md` and the TASKS line on `main` here.
