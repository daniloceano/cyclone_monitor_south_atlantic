# CM-04 — Mandate 01 report: Gramcianinov V4 imported, catalogue built, old IDs matched

Executed by Claude Code on Danilo's Mac, through ssh on Swell, 2026-12-15, following
[MANDATE-01.md](MANDATE-01.md). Nothing was written to the Swell safety copy, the MASTER
web machine, the site code or `site/public/data/`.

**Pull request:** [daniloceano/south-atlantic-cyclone-catalogue#1](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/1)
(branch `cm04/import-gramcianinov`). CI is green and `pytest -q` passes on Swell (32 tests).
The PR is **not merged**: the child merges it. The full build report is
`docs/build-report.md` in that branch.

## Swell paths

| Item | Path |
|---|---|
| Working clone (venv in `.venv/`) | `/home/danilocs/south-atlantic-cyclone-catalogue` |
| V4 download, untouched (1,968 files, 577,090,619 bytes; made read-only) | `…/data/raw/gramcianinov_v4/` |
| Manifest (`sha256  size  name`) | `…/data/raw/gramcianinov_v4/MANIFEST.sha256.txt` (sha256 `0b116e17…16fa82`; a copy is committed as `metadata/gramcianinov_v4_MANIFEST.sha256.txt`) |
| Mendeley API listing (provenance) | `…/data/raw/gramcianinov_v4/_mendeley_api/` |
| Catalogue tables | `…/data/processed/catalogue_points.parquet` (sha256 `ec8aac61…`), `catalogue_cyclones.parquet` (`e5924ef6…`) |
| Build log | `…/data/processed/build_log.json` (input sha256s, code commit `9adbfe0`, clean tree, counts, timing) |
| Old ↔ new link | `…/data/processed/old_to_new_ids.csv` (`62c980fa…`), `match_summary.json` |

## Existing copies on Swell (step 2)

Searched read-only (`find`) under `/home/danilocs`, `/p1-swell/danilocs`,
`/p1-sto-swell/danilocs` and `/p1-sto-swell/tc_petro`, for the dataset's file names
(`ff_cyc_*`), `tracks_SAt*` folders, `EXWAV` and `gramcian*`. **No copy of the original
Gramcianinov files was found**, so no sha256 comparison was possible. Only derived tables
from the old pipeline turned up:

| Path | Size (bytes) | Date (mtime) | Note |
|---|---|---|---|
| `/p1-swell/danilocs/cyclone_monitor_south_atlantic/data/raw/tracks_SAt_source.csv` | 180,778,076 | 2026-08-12 | Same sha256 as the safety copy's file (`bf1059ab…`) |
| `/home/danilocs/backups/cyclone_monitor/2026-12-15_mac_data/data/raw/tracks_SAt_source.csv` | 180,778,076 | 2026-04-01 | Safety copy; the input of the matching (read-only) |
| `/p1-swell/danilocs/paper_energy_patterns_legacy/from_mac/data/tracks_SAt_filtered_with_energetics_processed.csv` | 66,337,418 | 2026-01-25 | Filtered tracks with energetics (old paper) |

V4 was downloaded fresh from Mendeley Data: all 1,968 files (README, ERA5 and CFS, both
areas). Every file's sha256 was checked against the Mendeley Data public API.

## Key numbers (build at commit `9adbfe0`)

| | |
|---|---|
| ERA5 `ExSAt` files / tracks / points read | 492 / **29,967** / 2,864,233 |
| Genesis years; time range | 1979–2019; 1979-01-01 00 UTC to 2020-01-05 05 UTC |
| Time step; points per track | 1 h everywhere; 24 to 614 (median 79) |
| Tracks dropped for data problems | **0** (checked: NaNs, coordinate ranges, duplicated times, ID in more than one file) |
| **Selected** | **25,064** (2,424,695 points) |
| Continent only / South Atlantic only / both | 179 / 21,905 / 2,980 |
| Rejected | 4,903 |
| Samples vs the original files (5 selected + 3 rejected) | **all identical**, except the documented longitude change (0..360 to −180..180) |
| `vor42` | 1.02 to 15.95, no negative value (stored unchanged; the README gives no units) |

ERA5 `ExNAt` was checked as well: its southernmost point is at 9.97°N, so `ExSAt` alone
covers the whole selection.

**`genesis_region`:** I found the exact definition used for the old catalogue, in code:
`daniloceano/energetic_patterns_cyclones_south_atlantic`,
`src_compute_energetics/select_tracks.py`, constant `REGIONS`, commit `88ee7f6`. The
reference is Gramcianinov et al. 2019, Clim. Dyn. The boxes are copied verbatim into
`config/genesis_regions.yaml`. Applied to the first point of each old track, they
**reproduce the old label for 6,789 of 6,789 tracks**. Counts in the new catalogue:
ARG 4,015, LA-PLATA 1,854, SE-BR 1,244, SE-SAO 3,685, AT-PEN 866, SA-NAM 487,
WEDDELL 283, none 12,630. No genesis point falls on a shared box edge.

## Matching with the old monitor catalogue

Rule: same set of timestamps, and |Δlon|, |Δlat| ≤ 0.5·10⁻ᵈ + 10⁻⁹ at every point. Here
*d* is the precision the old file kept for that track, measured from the file (5 decimals
for 6,636 tracks and 6 for 153). Candidates were searched among all 29,967 ERA5 tracks.

| Result | Tracks |
|---|---|
| Old tracks | 6,789 |
| **Matched 1:1** | **5,923** (all of them in the new catalogue; same genesis region in all 5,923) |
| Unmatched | 866 = 715 with no point in V4 (713 with genesis in 1979–2019, 2 in the first days of 2020) + 151 with genesis after V4's last time step (2020-01-05 05 UTC) |
| Ambiguous | **0** |

The largest position difference per matched pair is 5·10⁻⁶° in 5,922 pairs and 4·10⁻⁶°
in 1 pair. That is exactly the effect of rounding V4's 6 decimals to the old file's 5.
Those 715 tracks have **no point** in V4: at the same timestamps,
the nearest V4 cyclone is at least 3.0° away (median 12.3°). They are short tracks
(median 33 points, against 84 for the matched ones).

**Identifiers differ:** only 5 of the 5,923 matched pairs share the same `track_id`.
All pairs share the year prefix, but the running numbers differ. Old and new IDs must
never be compared directly: `old_to_new_ids.csv` is the only link between them.

## What failed (and was fixed)

- The Mendeley Data API answers 403 to Python's default User-Agent. The script now sends
  a generic one (`sacatalogue-download/1.0`).
- The first matching run took one global precision for the whole old file. The file
  mixes 5-decimal values, 6-decimal values and float artefacts such as
  `-65.98846400000002`, so that run produced no matches. It was replaced by a
  per-track precision measured from the file. The rule is documented in the build report.
- Small code change, recorded in the PR: `masks.normalise_lon` is now exact and
  idempotent (`lon − 360` for lon ≥ 180) instead of a modulo formula that could change
  the last bit. Selection rule, parameters, units, signs and IDs are unchanged.

## Open questions (for the child / Danilo)

1. **The old catalogue was not built from V4.** Evidence: a different ID numbering,
   713 old 1979–2019 tracks absent from V4, 153 tracks from 2020 (V4 ends in 2019) and a
   mix of 5-decimal and 6-decimal precision. The likeliest source is the "more
   up-to-date tracks" that the V4 README points to (`ftp://masterftp.iag.usp.br/EXWAV`),
   but this was **not** investigated (out of scope). Staying with V4 (citable DOI) or
   looking at that newer version is a scientific decision.
2. **Genesis regions on the site:** the old code's `REGIONS` constant has 7 boxes, and
   the old monitor used only ARG, LA-PLATA and SE-BR. All 7 are labelled in the table
   (`null` outside them). Which ones the site shows is still to be decided.
3. Minor: setuptools warns that `project.license` as a TOML table is deprecated (it must
   become an SPDX string before 2027-02-18). Not changed here (outside the mandate).
