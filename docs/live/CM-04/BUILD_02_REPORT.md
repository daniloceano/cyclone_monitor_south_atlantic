# CM-04 — Mandate 02 report: catalogue rebuilt from the updated database; site build stopped

Executed by Claude Code on Danilo's Mac, through ssh on Swell, 2026-12-16, following
[MANDATE-02.md](MANDATE-02.md). Nothing was published, nothing was written to MASTER,
to Danilo's usual clone's `site/public/data`, to V4, to its build or to the Swell safety
copy.

**Status: steps 1–4 done; stopped at step 5, as the mandate requires.**
`build_site_data_from_catalogue.py` exited 1. The cause is a false alarm in that
script's own check (section 5 below), and the same happens with the V4 catalogue. Step 6
(static build, smoke test, screenshots, local address) was **not** run. Two decisions
are needed (section 7).

**Catalogue pull request:** [daniloceano/south-atlantic-cyclone-catalogue#2](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/2)
(branch `cm04/updated-database`). CI is green and `pytest -q` passes on Swell
(37 tests). **Not merged:** the child merges it. Full build report: `docs/build-report.md`
in that branch.

## 1. Swell paths

| Item | Path |
|---|---|
| Danilo's received file, as copied from the Mac (`~/Downloads/ExSat.zip`, left untouched) and unpacked | `/home/danilocs/received_data/2026-12-16_gramcianinov_ExSat/` (`ExSat.zip` + `ExSAt/`) |
| Read-only copy in the catalogue clone, with manifest | `/home/danilocs/south-atlantic-cyclone-catalogue/data/raw/gramcianinov_update_2026-12-16/` (`MANIFEST.sha256.txt`, sha256 `f4d9cda0…5861`; copy in Git: `metadata/gramcianinov_update_2026-12-16_MANIFEST.sha256.txt`) |
| `ExSat.zip` | 365,153,394 bytes, sha256 `6f7db7ecbb0a2187b67e6062806c35fbd3aaa98cd0d5e19fdf8612c102235cf2`. Measured on the Mac, again on Swell after `rsync`, and again for the copy: identical |
| New catalogue build (commit `9955b2c`, clean tree) | `…/south-atlantic-cyclone-catalogue/data/processed/` (`catalogue_points.parquet` sha256 `69a44443…`, `catalogue_cyclones.parquet` `c6dcbfe4…`, `build_log.json`, `old_to_new_ids.csv`, `match_summary.json`, `compare_v4.json`, `time_offset_wind_check.json`, `run_cm04_02.log`) |
| V4 build (mandate 01), moved and kept | `…/south-atlantic-cyclone-catalogue/data/processed/v4/` |
| Site repository clone (`main` at `06898c9`) | `/home/danilocs/cyclone_monitor_site_repo/` (new clone; the old `/p1-swell/danilocs/cyclone_monitor_south_atlantic` was left as it was) |
| Site data output (**exit 1, not for publishing**) | `/home/danilocs/cyclone_monitor_site_data/2026-12-16/data/` (92 files, 445 MB), `MANIFEST.sha256.txt` (sha256 `8f1f7162…bb76`), `run.log`, `STATUS_NOT_FOR_PUBLISHING.txt`, `v4_check_build_log.json` |

`sources.json` → `gramcianinov_tracks_update` is complete: origin "sent by C. B.
Gramcianinov to D. Couto de Souza", received 2026-12-16, `doi: null` with
`pending: true` and a note that the Zenodo DOI will be added, the received zip and all
504 file sha256s, the Swell paths, the measured coverage and the variables. `license` is
`null` with a note, because no licence came with the files. **No README came with the
files**, so `docs/data-format.md` says so and describes the format as measured.

## 2. What the updated database is (compared with V4)

| | V4 (Mendeley Data) | Update (received 2026-12-16) |
|---|---|---|
| Files | `ERA5/ExSAt/ff_cyc_ExSAt_era5_YYYYMM.csv`, 492 files, plus README, ExNAt, CFS | `ExSAt/ff_cyc_ExSAt_era5_YYYYMM_mslp_10spd.csv`, 504 files, no README |
| Columns | 5: id, date, lon, lat, vor42 | 12: id, **frame**, date, lon, lat, vor42, then six added fields (**inferred** from the name suffix and the values: MSLP minimum lon/lat/value in hPa, with −999 when there is no position; max 10 m wind lon/lat/value in m s⁻¹ on the 0.25° grid) |
| Period (genesis years) | 1979–2019 | 1979–**2020** |
| ERA5 ExSAt tracks / points | 29,967 / 2,864,233 | 29,743 / 2,842,693 |
| Tracks identical to a track of the other version (any id) | — | 23,901 |
| …of which under the same identifier | — | 189 (the update **renumbers** the tracks) |
| Identifiers in both versions | 24,796, of which only 189 are the same track |

The added fields are kept in `catalogue_points.parquet` and are not used by the selection
or by the site.

**Two defects in the update's dates were found:**

1. **Month wrap (repaired, documented, verified).** In 262 files, when a track goes on
   into the next month, its `frame` restarts at 1. The date written then jumps back to
   the start of the same month: for example, track 19790110 goes from
   1979-02-28 23 UTC to "1979-02-01 00 UTC". The reader moves those points one month
   later. It keeps the date as written in `time_source` and flags the changed points
   with `time_repaired` and the tracks with `has_repaired_time`. This affects 1,406
   tracks (91,135 points), 1,243 of them selected. **Check: all 1,406 are identical to
   a V4 track with the repaired dates, and none with the dates as written.** If left
   unrepaired, these tracks would be scrambled: sorting by time would put their last
   part at the start of the month.
2. **Constant time offset per file (NOT repaired: a scientific decision).** In 85 files
   of 2001–2019 (5,027 tracks), every track has exactly V4's positions and vorticity,
   but all its dates are **earlier** than V4's by the same number of hours for the
   whole file (1 to 42 h, e.g. `…200105…` by 2 h, `…200209…` by 12 h). The update's
   own `wind10` field shows which dates are right. It was compared with the old
   monitor's ERA5 10 m winds, which were computed at V4's times (random sample of 300
   tracks per group):

   | Tracks | Aligned on | Mean \|Δwind10\| (m s⁻¹) |
   |---|---|---|
   | not shifted (control) | either (same dates) | 0.46 |
   | shifted | **V4's dates** | **0.43** |
   | shifted | the update's dates as written | 1.47 |

   So the fields were sampled at V4's times, and **the dates written in these 85 files
   are early**. The catalogue keeps them as written. The full list of files and offsets
   is in the build report, § 6.

## 3. Catalogue built from the update (build at `9955b2c`)

| | |
|---|---|
| Tracks read / dropped for data problems | 29,743 / **0** (checks: NaNs, coordinate ranges, duplicated times, id in two files, step ≠ 1 h after the repair) |
| Time step | 1 h everywhere, after the repair |
| **Selected** | **25,508** (2,468,485 points), against 25,064 with V4 |
| Continent only / South Atlantic only / both | 159 / 22,300 / 3,049 |
| Genesis years selected | 1979–2020 |
| Genesis region | ARG 4,115 · LA-PLATA 1,886 · SE-BR 1,273 · SE-SAO 3,778 · AT-PEN 896 · SA-NAM 497 · WEDDELL 296 · none 12,767 |
| Samples against the source | 5 selected + 3 rejected random, plus 1 repaired track chosen on purpose: **all identical** to the source lines (the longitude normalisation is the only change, and the repaired dates differ by exactly whole months) |
| Genesis map | `docs/figures/genesis_map.png` in the PR |

## 4. Matching with the old monitor catalogue (same rule as mandate 01)

| Result | Update | (V4, mandate 01) |
|---|---|---|
| Old tracks | 6,789 | 6,789 |
| **Matched 1:1** | **5,039** (all selected, same genesis region in all) | 5,923 |
| Unmatched | 1,750 (all "no point within the tolerance") | 866 |
| Ambiguous | 0 | 0 |

Cross-check of the old tracks against both versions:

| | Matched to the update | Not matched to the update |
|---|---|---|
| **Matched to V4** | 4,901 | **1,022** (all 2001–2019) |
| **Not matched to V4** | 138 (2020: 137, 2021: 1) | 728 |

Why are old tracks unmatched?

- **1,022 old tracks matched V4 but not the update.** These are the shifted-time tracks
  of defect 2. Their counterparts in the update have the same positions at other times.
  If the 85 files were repaired, most of them would match again.
- **728 old tracks match neither version.** These are the short tracks absent from V4
  already reported in mandate 01, minus the 2020 ones that the update now covers.
- **The update now covers 2020:** 137 old 2020 tracks match.

The old catalogue therefore came from neither V4 nor this update exactly: its tracks
follow V4's dates up to 2019 and match the update in 2020. Old and new identifiers still differ
(25 matched pairs share an identifier). `old_to_new_ids.csv` remains the only link.

## 5. Site data on Swell: exit 1 (why)

```text
python scripts/build_site_data_from_catalogue.py --catalogue <catalogue>/data/processed \
    --old-data site/public/data --out /home/danilocs/cyclone_monitor_site_data/2026-12-16/data   → EXIT 1
python scripts/compute_basin_intersections.py --data-dir …/2026-12-16/data                      → EXIT 0
```

Site build log counts: 25,508 tracks, 2,468,485 points. Of 5,039 matched pairs, 4,584
were linked with old data (wind 10 m and 100 m, CPS). **455 were reported in `problems`
as "old track … does not agree timestep by timestep; not linked"**. The full list is in
`…/2026-12-16/data/build_log.json`. The first ones are:
`19790026 ↔ old 19790036`, `19790128 ↔ 19790178`, `19790169 ↔ 19790236`,
`19790234 ↔ 19790322`, `19790243 ↔ 19790336`, …, `19820380 ↔ 19820514`.

**Diagnosis:** all 455 have the same timestamps as the old data. The check rounds the
catalogue positions to 2 decimals (`COORD_DECIMALS`) and then compares them with the
old site positions, which are also rounded to 2 decimals, using a tolerance of
0.0051°. When a value lies near a rounding boundary, the two roundings differ by 0.01°.
Compared **unrounded**, the largest difference in all 455 pairs is **0.005005°**, which
is within the tolerance. With the V4 catalogue (mandate 01 build), the same script also
exits 1, with **543** such problems. So this is not caused by the updated database: it
is a false alarm in the site script's check. Front task T5 had tested the script on a
synthetic catalogue only. The unlinked pairs were left out, which is the conservative behaviour.

The mandate says to stop and report here. So steps 6 (static build, lint, smoke test,
screenshots, local server) were not run, and no screenshots were committed. The output
folder is marked `STATUS_NOT_FOR_PUBLISHING.txt`.

## 6. What failed (and what was done about it)

- The first `ssh … 'cat > script'` handoff left an empty script on Swell. Scripts are
  now sent with `rsync`.
- Matching wording: the mandate-01 sentence "absent from the database, not slightly
  different versions" no longer held, because some unmatched tracks are close to
  new tracks. The report now says this only when it is true.
- Site build exit 1: see section 5. It was not worked around.

## 7. Decisions needed

1. **Scientific (Danilo, likely with C. B. Gramcianinov): the dates of the 85 shifted
   files.** The options are:
   - ask the author for corrected files;
   - repair them in the reader with the per-file offset, which is measured exactly
     against V4 and confirmed by the wind check, documented and flagged like the month
     wrap;
   - keep them as written.

   This decision also covers the month-wrap repair, which should be confirmed with the
   author. Until it is decided, 5,027 cyclones have dates that are 1 to 42 h early, and
   1,022 old cyclones lose their wind and CPS link.
2. **Code (the child): the check in `build_site_data_from_catalogue.py`.** It should
   compare the old 2-decimal positions with the **unrounded** catalogue positions
   (tolerance 0.0051° unchanged), or compare rounded values with a tolerance of one unit
   in the second decimal. After that change and decision 1, mandate 02 steps 5–6 can be
   rerun as they are written.

The Atlas file was not changed. The child should set the front to `waiting` while these
decisions are open.
