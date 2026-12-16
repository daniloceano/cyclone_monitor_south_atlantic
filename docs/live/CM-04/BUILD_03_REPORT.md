# CM-04 — Mandate 03 report: per-file time offsets corrected, catalogue rebuilt, site previewed on the Mac

Executed by Claude Code on Danilo's Mac, through ssh on Swell, 2026-12-16, following
[MANDATE-03.md](MANDATE-03.md). Nothing was published, nothing was written to MASTER, to
the web machine, to Danilo's usual clone's `site/public/data`, to V4, to its build, to the
received files or to the Swell safety copy. No previous build was deleted.

**Status: all four steps done.** The catalogue PR is updated and **not merged**:
[daniloceano/south-atlantic-cyclone-catalogue#2](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/2)
(branch `cm04/updated-database`, head `1ad4156`, CI green, `pytest -q` 42 passed on Swell).

## 1. Offsets applied

`scripts/measure_time_offsets.py` (new) reads V4 and the update (with the month-wrap
repair, **without** any offset correction). For each update track it looks for the V4
track with exactly the same sequence of source longitude, latitude and T42 vorticity.
The pair counts only if the V4 partner is unique and no other update track has that
sequence. The offset is then `V4 time − update time`, checked at **every** point.

| Update tracks (29,743) | |
|---|---|
| Identical to a V4 track (offset 0) | 23,901 |
| Same as a V4 track shifted by one constant offset | 5,027 |
| No V4 partner (mostly 2020 genesis, after V4's end) | 815 |
| Ambiguous partner or irregular offset | 0 |

A file is listed only if **100 %** of its tracks share one offset.
**85 files are listed, holding 5,027 tracks. No file was left out because of mixed
offsets or a partial match.** The output is
[`config/time_offsets_update_2026-12-16.yaml`](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/blob/cm04/updated-database/config/time_offsets_update_2026-12-16.yaml).
It is generated, not hand-edited. Its header records the V4 DOI, the decision of
2026-12-16 and the wind check. Offsets range from +1 h to +42 h (tracks per offset:
+1: 665, +2: 427, +3: 67, +4: 434, +5: 240, +6: 182, +7: 238, +8: 314, +9: 121,
+10: 411, +11: 191, +12: 117, +13: 51, +14: 270, +15: 102, +16: 170, +17: 125,
+18: 220, +19: 182, +20: 52, +21: 53, +22: 213, +29: 72, +30: 60, +42: 50). All 85
files are in 2001–2019. The full per-file table is in `docs/build-report.md` § 6 of the PR.

**Reader** (`read_gramcianinov(..., fmt="update", time_offsets=...)`): after the
month-wrap repair it adds the file's offset to `time`. It keeps the written date in
`time_source`, flags the points with `time_shifted` and `time_offset_hours`, and flags
the tracks with `has_shifted_time` in `catalogue_cyclones.parquet`. Unlisted files are
untouched. To undo the correction, use `build_catalogue.py --time-offsets none`, or
remove a line from the YAML. **Tests** (`tests/test_time_offsets.py`) use two real
excerpts: update track 20010336 from a listed file (+2 h) and its V4 partner 20010276.
They check that the listed file is shifted and then equals V4 including times, that an
unlisted file (1979-02) is untouched with its month-wrap repair intact, and that offsets
are refused for the V4 format.

`docs/data-format.md` (new section "Per-file time-offset correction") and
`metadata/sources.json` → `gramcianinov_tracks_update.transforms` (new transform, plus
coverage `time_offset_corrected_files_tracks_points: [85, 5027, 487302]`) are updated.

## 2. Tracks corrected and check against V4

| | |
|---|---|
| Files / tracks / points corrected | 85 / 5,027 / 487,302 |
| …of which selected in the catalogue | 4,352 tracks / 424,230 points |
| Corrected tracks identical to their V4 track **including times** | **5,027 of 5,027** (all with a unique V4 partner) |
| Same tracks identical to V4 with the dates before the correction | 0 |
| Corrected files in which every track equals V4 | 85 of 85 |
| Update tracks still equal to V4 at other times after the correction | **0** |
| Update tracks identical to a V4 track (all) | 28,928 (was 23,901) |
| Month-wrap repair (unchanged) | 1,406 tracks, all identical to V4 with repaired dates |

The build sample now includes one offset-corrected track chosen on purpose
(20150864, from a +20 h file). Like the 9 other samples, it is identical to its source
lines. The correction changes only times, so the selection is unchanged: **25,508
selected** (continent only 159, South Atlantic only 22,300, both 3,049) and the same
genesis-region counts.

## 3. Matching with the old monitor catalogue (same rule)

| Result | Before (mandate 02) | **After the correction** |
|---|---|---|
| Matched 1:1 | 5,039 | **6,059** (all selected, same genesis region in all) |
| Unmatched | 1,750 | **730** (all "no point of the track is in the new database") |
| Ambiguous | 0 | 0 |

Old tracks against both versions, after the correction:

| | Matched to the update | Not matched |
|---|---|---|
| **Matched to V4** | 5,921 | 2 (one each in 2014 and 2019) |
| **Not matched to V4** | 138 (2020: 137, 2021: 1) | 728 |

So the 1,022 old tracks that mandate 02 lost because of the offset now match again,
except 2. Those 2 match a V4 track that has no identical track in the update (V4 has
1,039 such tracks). The 730 unmatched old tracks are short cyclones (median 34 points)
whose positions are nowhere in the new database (nearest point at least 2.99° away at
the same time). They are the same 728 reported in mandates 01 and 02, plus these 2.

## 4. Site data on Swell

Site clone `main` at `69ef1c0` (includes the builder fix of PR #14), catalogue at
`1ad4156` (build `9636f8e`):

```text
python scripts/build_site_data_from_catalogue.py --catalogue …/south-atlantic-cyclone-catalogue/data/processed \
    --old-data site/public/data --out /home/danilocs/cyclone_monitor_site_data/2026-12-16-b/data   → EXIT 0
python scripts/compute_basin_intersections.py --data-dir …/2026-12-16-b/data                      → EXIT 0
```

| Site build log | |
|---|---|
| Tracks / points | 25,508 / 2,468,485 |
| Matched pairs in the match table | 6,059 |
| **Linked with old data** (checked timestep by timestep) | **6,059** (wind 10 m, wind 100 m, CPS, phases: 6,059 each) |
| `problems` / `warnings` | **none / none** |
| Genesis on the continent / touching the South Atlantic | 3,208 / 25,349 |
| Hotspot regions | Southeastern Argentina 4,115 · La Plata River Discharge 1,886 · Southeast Brazil 1,273 · none 18,234 |
| `summary.json` | 15.8 MB |
| Output | 92 files, 542 MB; `MANIFEST.sha256.txt` sha256 `d45aca13…12d3b5` |

The 2026-12-16 folder of mandate 02 is kept and now has `SUPERSEDED.txt` pointing to
`2026-12-16-b`.

## 5. Preview on the Mac

The output folder was copied to the Mac as a tarball, and the sha256 was checked at both ends.
All 92 files match `MANIFEST.sha256.txt`. The temporary copy of the site
(`rsync -a --exclude node_modules --exclude public/data site/ <tmp>/site/`, site at
`69ef1c0`) is in the session scratch folder, not in Danilo's clone. The new data is in
`<tmp>/site/public/data/`.

| Step | Result |
|---|---|
| `npm ci` | ok (401 packages) |
| `npm run lint` | **no issues** |
| `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build` | **exit 0** (`/` 16.3 kB, `/about` 11.8 kB, first load JS 104 kB shared) |
| `BASE_PATH=/monitor npm run test:smoke` | **5 / 5 pass** |
| Map load in headless Chrome (local) | ≈ 7 s |

**Local server (left running):** `python3 -m http.server 8765 --bind 127.0.0.1` from a
folder with a `monitor` link to `<tmp>/site/out`. Address: **http://localhost:8765/monitor/**
(About: http://localhost:8765/monitor/about/). It runs until the Mac restarts or the
process is stopped.

Screenshots (headless Chrome 1440×900, `docs/live/CM-04/screens/`, each < 500 kB):

| | |
|---|---|
| [01_map.png](screens/01_map.png) | Map, no filter: 25,508 tracks |
| [02_region_south_america_continent.png](screens/02_region_south_america_continent.png) | Region filter "South America (continent)": 3,208 tracks |
| [03_linked_cyclone_20190361.png](screens/03_linked_cyclone_20190361.png) | A linked cyclone **whose dates were corrected** (file `…201906…`). Its old data are linked again: CPS "Extratropical · EC" and the warm-seclusion note |
| [04_new_cyclone_20100308.png](screens/04_new_cyclone_20100308.png) | A new cyclone (genesis over South America, May 2010, not in the old catalogue): track and vorticity only, wind "—" |
| [05_about_catalogue_and_coverage.png](screens/05_about_catalogue_and_coverage.png) | About → "Catalogue and Coverage": 25,508 cyclones, 6,059 (23.8 %) with old wind, phases and CPS; LEC not shown |

## 6. Swell paths

| Item | Path |
|---|---|
| Catalogue clone (branch `cm04/updated-database` at `1ad4156`, clean) | `/home/danilocs/south-atlantic-cyclone-catalogue/` |
| New catalogue build (with the correction) | `…/data/processed/` (`catalogue_points.parquet` sha256 `ee6fa812…`, `catalogue_cyclones.parquet` `658e99d3…`, `build_log.json`, `old_to_new_ids.csv`, `match_summary.json`, `compare_v4.json`, `time_offsets_measure.json`, `time_offset_wind_check.json` (copy), `run_cm04_03.log`) |
| Previous build (mandate 02, no offset correction), moved and kept | `…/data/processed/update_uncorrected/` |
| V4 build (mandate 01), kept | `…/data/processed/v4/` |
| Site repository clone (`main` at `69ef1c0`) | `/home/danilocs/cyclone_monitor_site_repo/` |
| **Site data (exit 0)** | `/home/danilocs/cyclone_monitor_site_data/2026-12-16-b/` (`data/`, `MANIFEST.sha256.txt`, `run.log`) |
| Superseded site data (mandate 02, exit 1), kept | `/home/danilocs/cyclone_monitor_site_data/2026-12-16/` (+ `SUPERSEDED.txt`) |
| Transfer copy (tarball and its 8 MB parts, used only to copy to the Mac) | `/home/danilocs/g04_scratch/cm04_03/` |

## 7. What failed (and what was done about it)

- **Copying 542 MB from Swell to the Mac was very slow** (about 30 kB/s per ssh connection
  through `master`). A plain `rsync` was stopped, and the folder was sent instead as a
  126 MB tarball in 16 parts of 8 MB, in parallel. Three parts arrived empty on the first
  try (refused connections) and were fetched again. Every part was checked by sha256, and so were the
  whole tarball and all 92 files. Publishing to MASTER (CM-03 flow) will hit the same
  bottleneck if it goes through the Mac. The tarball and parts were left in
  `/home/danilocs/g04_scratch/cm04_03/` (they can be removed at any time; they hold no new data).
- **Display issue found in the screenshots (not fixed, outside this mandate):** **438
  tracks cross the antimeridian** (they move east past 180°, e.g. 20190361 ends at
  171.71° E). Their map line goes from +179° to −179°, so Leaflet draws a straight
  horizontal line across the whole map (visible in `01_map.png` and `02_…png`). None of the 438
  is linked to the old catalogue, so the old site never showed this. Suggested site fix
  for the child: split the map line (and the track panel line) at the antimeridian, or
  unwrap the longitudes, when building `coords`. This is display only; the catalogue's
  data are right.
- In the screenshots the "Year" filter section is open by default. This is how the site
  behaves, not a change.
- Nothing else failed: the site builder exited 0 with no problems, and the PR #14 fix
  works on real data (0 false alarms; 6,059 of 6,059 pairs linked).
