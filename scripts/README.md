# Scripts

Data pipeline of the South Atlantic Cyclone Monitor: from the published datasets to
the static JSON files the site reads. Run every command from the repository root.

Two stages, two folders:

- **`scripts/data/`** builds the consolidated per-cyclone base in `data/processed/`
  (the analysis product).
- **`scripts/`** turns that base into the site's files in `site/public/data/`.

Provenance of every input is in [`data/metadata/sources.json`](../data/metadata/sources.json)
(rendered as [`data/SOURCES.md`](../data/SOURCES.md)); details of the data in
[`data/README.md`](../data/README.md).

## Layout

```
scripts/
├── data/                              stage 1: consolidated base
│   ├── run_pipeline.py                orchestrator (start here)
│   ├── download_source_data.py        tracks + LEC from Zenodo → data/raw/
│   ├── build_consolidated_tracks.py   raw tracks (+ CPS) → consolidated CSV
│   ├── wind_levels.py                 registry of wind levels (10 m, 100 m)
│   ├── download_wind.py               wind archives from Zenodo → data/raw/wind{L}/
│   ├── load_wind.py                   module: reads one wind CSV, standardises columns
│   ├── merge_wind.py                  CSV + every wind level → per-cyclone Parquet
│   └── build_cyclone_categories.py    per-cyclone CPS categories → track_ids
├── build_site_data.py                 base → summary.json, details/, sources.json (previous catalogue)
├── build_site_data_from_catalogue.py  catalogue build → every site file (since CM-04)
├── generate_wind_json.py              base → wind/{year}.json, wind/meta.json
├── process_sedimentary_basins.py      basin shapefiles → basins.geojson
├── build_notable_cases.py             data/notable/ → site/public/notable/cases.json (gallery)
├── build_analysis.py                  site data (details/, summary.json) → site/public/analysis/ (maps and statistics)
├── build_climate_modes.py             El Niño (RONI) and SAM indices of NOAA → site/public/analysis/modes.json
├── build_analysis_fields.py           wind, waves and sea temperature of each cyclone (stores of the site) → site/public/analysis/fields.*
├── build_explosive.py                 catalogue's explosive cyclones → site/public/explosive/explosive.json
├── build_notable_cps.py               data/notable/cps_3hourly.csv → site/public/notable/cps.json (gallery)
├── compute_basin_intersections.py     tracks × basins → basin_intersections.json
└── data_status.py                     table of downloads: size, progress, state (--refresh measures on Swell)
```

## Since CM-04 — site data from the catalogue

The population now comes from the
[South Atlantic Cyclone Catalogue](https://github.com/daniloceano/south-atlantic-cyclone-catalogue)
(built on Swell). One command builds every site file from a catalogue build and the
previous site files (which supply the CPS for cyclones whose
track is identical, through the catalogue's `old_to_new_ids.csv`):

```bash
python scripts/build_site_data_from_catalogue.py \
    --catalogue <catalogue>/data/processed --old-data site/public/data --out <OUT>
python scripts/compute_basin_intersections.py --data-dir <OUT>
```

On Swell, `--from-config` instead of `--catalogue` takes every folder (tables, satellite, ERA5, ocean) from
[`config/paths.json`](../config/paths.json), the one place with the data paths.

`<OUT>` is published to MASTER through the route Swell → Mac → MASTER; it is not
committed to Git. The script writes `build_log.json` (input sha256, counts, problems)
and `catalogue_stats.json` (numbers on the About page). It exits non-zero if an old
cyclone does not agree timestep by timestep with its matched new one.

`build_consolidated_tracks.py` and `build_site_data.py` were both called
`preprocess_data.py` until December 2026 (renamed in front CM-03).

## Stage 1 — consolidated base (`data/processed/`)

```bash
python scripts/data/run_pipeline.py                  # download + consolidated CSV
python scripts/data/run_pipeline.py --wind           # also wind download, merge, categories
python scripts/data/run_pipeline.py --skip-download  # reuse data/raw/tracks_SAt_source.csv
```

| Step | Script | Output |
|---|---|---|
| 1 | `download_source_data.py` | `data/raw/tracks_SAt_source.csv` |
| 2 | `build_consolidated_tracks.py` | `data/processed/tracks_south_atlantic_consolidated.csv` (+ `.txt` validation report) |
| 3 (`--wind`) | `download_wind.py` | `data/raw/wind{L}/{YYYY}_wind{L}/*.csv` |
| 4 (`--wind`) | `merge_wind.py` | `data/processed/tracks_by_id/{YYYY}/{MM}/{track_id}.parquet`, `data/processed/cyclones.parquet`, `merge_report.txt` |
| 5 (`--wind`) | `build_cyclone_categories.py` | `data/processed/cyclone_categories.json` |

Each script can also run alone; see its docstring for options (`merge_wind.py
--dry-run / --year / --limit / --level`, `download_wind.py --level / --force /
--keep-inner / --no-verify`).

Things the scripts do that are easy to get wrong elsewhere (see the root README,
§ "Conventions that are easy to get wrong", and `AGENTS.md` § 5):

- LEC is native 3-hourly and is **linearly interpolated to 1-hourly** within each
  track in step 2, with the `lec_original` flag marking original rows.
- The per-timestep CPS state (`cps_class`, `cps_state`) and the per-cyclone category
  (`phase_class`) are kept apart: step 5 copies the per-cyclone classification as
  exported and never derives it from timesteps.
- Wind levels are defined once, in `wind_levels.py`; quadrant labels (`mx_mx_*`) and
  `dis` (Euclidean degrees) are explained there.

## Stage 2 — site files (`site/public/data/`)

```bash
python scripts/build_site_data.py             # summary.json, details/{year}.json, sources.json
python scripts/generate_wind_json.py          # wind/{year}.json, wind/meta.json
python scripts/process_sedimentary_basins.py  # basins.geojson
python scripts/compute_basin_intersections.py # basin_intersections.json (needs the three above)
```

`site/package.json` has `npm run preprocess` as a shortcut for the first one.

## Data flow

```
Zenodo tracks + LEC ── download_source_data.py ──▶ data/raw/tracks_SAt_source.csv
                                                     │ + CPS export (data/raw/)
                       build_consolidated_tracks.py ─┘
                                                     ▼
                       data/processed/tracks_south_atlantic_consolidated.csv
                                │                         │
Zenodo wind 10/100 m ── download_wind.py ── merge_wind.py ┘
                                │                         ▼
                                │      data/processed/tracks_by_id/…, cyclones.parquet
                                │                         │
                       build_site_data.py        generate_wind_json.py
                                ▼                         ▼
           site/public/data/summary.json, details/   site/public/data/wind/
                                └──────────┬──────────────┘
basin shapefiles ── process_sedimentary_basins.py ── compute_basin_intersections.py
                                           ▼
                        basins.geojson, basin_intersections.json
```

## Environment

Python 3.11+ with `pandas>=2.0,<3` (pandas 3 breaks a `groupby.apply` in step 2),
`numpy` and `pyarrow` (Parquet). The project environment is
[`environment.yml`](../environment.yml):

```bash
conda env create -f environment.yml
conda activate cyclone_monitor
```

The download steps need `curl` or `wget` (or Python `requests`).

## Where the data live

The raw and processed data are not in Git (see `.gitignore`); only the site's JSON
files under `site/public/data/` are. A safety copy of the pipeline data that produced
the current site is on Swell: see `docs/live/CM-03/`.
