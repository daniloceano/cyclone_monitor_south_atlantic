# CM-04 — Mandate 02: rebuild with the updated track database and show the site on the Mac

For **Claude Code on Danilo's Mac** (Swell through ssh). Scope is only what is written
here. Work until the acceptance criteria hold or you are truly blocked. Rules: this
repository's `AGENTS.md` and the catalogue repository's `AGENTS.md`.

**Input from Danilo, given in the prompt that hands you this mandate:** where he put the
updated track database sent by Carolina B. Gramcianinov (on the Mac or on Swell), and the
date he received it. Without that location, stop. If it is on the Mac (e.g. a zip in
`~/Downloads`), first record its sha256 on the Mac, copy it to Swell with `rsync`,
check the sha256 there, and unpack it on Swell (keep the zip); leave the Mac file as
it is.

## Context

- Mandate 01 ([IMPORT_REPORT.md](IMPORT_REPORT.md)) built the catalogue from Mendeley
  V4 and showed that the old monitor catalogue came from a **newer** version (2020
  cyclones, different numbering, 715 old tracks absent from V4).
- **Decision (Danilo, 2026-12-15):** the catalogue uses the **updated database** that
  C. B. Gramcianinov sent him. She will publish it on Zenodo later; its DOI is added
  then. Until then its provenance record says "sent by the author" with the date, the
  file sha256 and the Swell path.
- The selection rule, masks, genesis boxes, ID rule and matching rule of the catalogue
  repository stay exactly as they are.
- The site code that reads the catalogue is on `main` of this repository
  (`scripts/build_site_data_from_catalogue.py`, PR #13); see `scripts/README.md`
  § "Since CM-04". Site data are **not** committed to Git any more: they go Swell →
  Mac → MASTER.

## Do

1. **Provenance first.** Copy the received files untouched into the catalogue clone
   on Swell, `data/raw/gramcianinov_update_<YYYY-MM-DD received>/` (leave Danilo's
   original folder as it is), write `MANIFEST.sha256.txt` there and make the copy
   read-only. Add an entry `gramcianinov_tracks_update` to the catalogue's
   `metadata/sources.json` (same schema as `gramcianinov_tracks`): origin "sent by
   C. B. Gramcianinov to D. Couto de Souza", date received, `doi: null` with
   `"pending": true` and a note that the Zenodo DOI will be added, file sha256s,
   Swell path, measured coverage, variables. Quote any README that came with it in
   `docs/data-format.md`. Keep the V4 entry and files as they are.
2. **Compare with V4** (section in `docs/build-report.md`): file layout and format
   differences, period, number of ERA5 South-Atlantic tracks, identifiers in common
   and whether tracks with the same identifier are identical. Report; change nothing
   in V4.
3. **Reader and build.** If the format differs, extend `read_gramcianinov.py` (keep V4
   working, add a test with a small excerpt). Add an input-selection option to
   `scripts/build_catalogue.py` if needed, then build the catalogue from the updated
   database into `data/processed/` (keep the V4 build: move it to
   `data/processed/v4/` first, do not delete it). Regenerate `docs/build-report.md`
   (counts, dropped tracks, 8 samples identical to the source, genesis map) and rerun
   `scripts/match_old_catalogue.py` against the old monitor catalogue (same rule).
   Report matched / unmatched / ambiguous; if any old track is still unmatched, list
   why (as in mandate 01).
4. **Catalogue PR** from branch `cm04/updated-database`, `pytest -q` green. Do not
   merge (the child does).
5. **Site data on Swell.** Clone or update this repository (`main`) on Swell outside
   the catalogue clone. Run, with a Python environment that has pandas, pyarrow and
   shapely:
   ```bash
   python scripts/build_site_data_from_catalogue.py \
       --catalogue <catalogue clone>/data/processed \
       --old-data site/public/data \
       --out /home/danilocs/cyclone_monitor_site_data/<YYYY-MM-DD>/data
   python scripts/compute_basin_intersections.py \
       --data-dir /home/danilocs/cyclone_monitor_site_data/<YYYY-MM-DD>/data
   ```
   The first command must exit 0 (non-zero means an old cyclone disagreed with its
   match: stop and report the `problems` list). Write `MANIFEST.sha256.txt` of the
   output folder next to it.
6. **Look at it on the Mac (no publishing).** Copy the output folder to a temporary
   folder on the Mac (not inside Danilo's usual clone's `site/public/data`). In a
   **temporary copy** of the site folder (`rsync -a --exclude node_modules --exclude
   public/data site/ <tmp>/site/`), put the new data in `<tmp>/site/public/data/`,
   then:
   ```bash
   cd <tmp>/site && npm ci && npm run lint
   STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build
   BASE_PATH=/monitor npm run test:smoke
   ```
   Serve `<tmp>/site/out` under `/monitor/` on a free local port (e.g. a small
   `python3 -m http.server` from a folder with a `monitor` link to `out`). Take
   screenshots (map, region filter on "South America (continent)", one linked cyclone,
   one new cyclone, the About "Catalogue and Coverage" section) into
   `docs/live/CM-04/screens/` (PNG, each < 500 kB). Leave the server running and give
   Danilo the local address so he can look.
7. **Report** on `main` here (documentation only): `docs/live/CM-04/BUILD_02_REPORT.md`
   with the Swell paths, the comparison with V4, key counts (catalogue and site build
   log), matching result, the catalogue PR link, screenshot links, what failed, and a
   line under "Done" in `docs/live/CM-04/TASKS.md`. Then tell Danilo in Portuguese that
   the site is ready to look at, with the local address.

## Do not

- Change the selection rule, masks, genesis boxes, units, signs or identifiers.
- Publish anything on MASTER, touch the web machine, or write to Danilo's usual clone's
  `site/public/data`.
- Delete V4, its build, Danilo's original folder of the received files or the Swell
  safety copy.
- Commit data files (other than small test excerpts, the genesis figure and the
  screenshots), secrets or tokens.
- Publish a catalogue release or mint a DOI.

## Acceptance criteria

- [ ] Received files copied with a manifest; `gramcianinov_tracks_update` entry complete (DOI pending).
- [ ] Catalogue rebuilt from the update; build report and matching regenerated; V4 build kept.
- [ ] Catalogue PR open, tests green.
- [ ] Site data built on Swell with exit code 0, basin intersections computed, manifest written.
- [ ] Static build, lint and smoke test pass on the Mac with the new data; screenshots committed; local address given to Danilo.
- [ ] `BUILD_02_REPORT.md` and the TASKS line on `main`.
