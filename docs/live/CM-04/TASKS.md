# CM-04 — Full Gramcianinov database in the new catalogue repository

Opened 2026-12-15 with Danilo's authorisation (see [DECISIONS.md](../DECISIONS.md)).
Scope: [QUEUE.md](../QUEUE.md) § "CM-04 — proposed scope". Rules: [AGENTS.md](../../../AGENTS.md)
(autonomy rule of 2026-12-15).

Out of scope: CycloPhaser, satellite, LEC, CPS, explosive cyclones (CM-05 to CM-08);
recomputing wind; deleting the old data (the Swell safety copy stays intact); deleting
the Vercel project. Anything new goes to [IDEAS.md](../IDEAS.md).

## Interview (one question at a time; scientific or product questions only)

| # | Question | Answer |
|---|---|---|
| 1 | Exact masks: South American continent (genesis) and South Atlantic boundaries | **Decided by Danilo (decision card, 2026-12-15):** South Atlantic = ocean points from the Equator to 60°S, between the South American coast and 20°E (Cape Agulhas meridian), closed at 67°W (Cape Horn meridian) in the south-west. Continent = South America land polygon from Natural Earth (public domain), stated by the child, not contested. Genesis = first track point; "passed over the South Atlantic" = at least one track point inside the box. |
| 2 | Version of the Gramcianinov database | Proposed: V4 (`10.17632/kwcvfr52hp.4`, 2020-10-26, CC BY 4.0) is still the latest on Mendeley Data (checked 2026-12-15) |
| 3 | What the site shows in this stage (new cyclones, old processed set, outdated LEC, wind) | **Decided by Danilo (decision card, 2026-12-15):** new population with tracks for all; the old wind (10 m and 100 m) and CPS are shown only for cyclones proven to be the same as an old one (identical track); the old LEC is hidden until CM-06. |
| 4 | Cyclone IDs in the new catalogue | **Child's decision (small, reversible; AGENTS.md § 5):** keep the source's own track identifiers unchanged. An old cyclone is linked to a new one only when the match is exact and verifiable (same timestamps and positions within a documented tolerance); method, counts and unmatched cases are recorded. No association otherwise. |
| 5 | Licence of the catalogue repository | **Decided by Danilo (decision card, 2026-12-15):** code MIT, data CC BY 4.0. |

## In progress

| Task | Since | Notes |
|---|---|---|

## Done

| Task | Date | Result |
|---|---|---|
| T6 — Mandate 02: rebuild with the updated database ([MANDATE-02.md](MANDATE-02.md)) — **partial, stopped at step 5** | 2026-12-16 | Claude Code: `ExSat.zip` (sha256 `6f7db7ec…`) copied to Swell, read-only copy + manifest, `sources.json` entry `gramcianinov_tracks_update` (DOI pending). New format (12 columns, no README) read; month-wrap date defect repaired and verified against V4 (1,406/1,406 tracks). **25,508 selected** (V4: 25,064), genesis 1979–2020; old catalogue **5,039 / 6,789 matched** (V4: 5,923), 0 ambiguous. **Found: 85 files (5,027 tracks) with dates early by 1–42 h vs V4; the wind check says V4's dates are right; kept as written (scientific decision).** Site data build exited 1: 455 "does not agree" are a double-rounding false alarm in the builder's check (543 with V4 too); steps 6–7 of the site not run. PR [catalogue#2](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/2) (CI green, not merged). Details and decisions needed: [BUILD_02_REPORT.md](BUILD_02_REPORT.md). |
| T5 — Site reads the catalogue ([PR #13](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/13), merged) | 2026-12-15 | New builder `scripts/build_site_data_from_catalogue.py` (wind/CPS/phases only for exact matches, checked timestep by timestep; no LEC; `catalogue_stats.json`); region filter = 3 hotspots + South Atlantic (ocean) + South America (continent), OR-ed (Danilo, 2026-12-15); track panel notice; About rewritten with counts read from the data; registry entries `catalogue`, `natural_earth`. Checked: tsc, lint, static build + smoke 5/5 with current data; synthetic catalogue at real scale (26,236 tracks): summary 16 MB (3.6 MB gzip), map ~5 s headless, screenshots of filter, panels, About; CI green. Map lines thinned to 6-hourly (track panel keeps hourly) — child's decision, display only. |
| T3v — Child's check of mandate 01 | 2026-12-15 | Read IMPORT_REPORT and the PR diff; 32 tests pass here and CI green; `normalise_lon` change is exact and idempotent (rule unchanged); genesis-region boxes copied verbatim with source commit and reproduce all 6,789 old labels; genesis map consistent with the mask. **Catalogue PR #1 merged** (`6a0e4e8`). |
| T3 — Mandate 01: import V4 on Swell, build the catalogue, match old IDs ([MANDATE-01.md](MANDATE-01.md)) | 2026-12-15 | Claude Code: all 1,968 V4 files on Swell (sha256 checked against Mendeley; manifest); `sources.json` filled from measured values. ERA5 ExSAt: 29,967 tracks read, 0 dropped, **25,064 selected** (continent only 179, South Atlantic only 21,905, both 2,980), genesis 1979–2019; 8 samples identical to the source. `genesis_region` uses the old catalogue's own boxes (they reproduce 6,789/6,789 old labels). Old catalogue: **5,923 / 6,789 matched 1:1**, 866 unmatched, 0 ambiguous; old and new IDs use different numbering. PR [catalogue#1](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/1) open (CI green, not merged). Open questions: the old catalogue was not built from V4; which genesis regions the site shows. Details: [IMPORT_REPORT.md](IMPORT_REPORT.md). |
| T1 — Short interview | 2026-12-15 | Five answers in the table above. |
| T2 — Catalogue repository created | 2026-12-15 | [`daniloceano/south-atlantic-cyclone-catalogue`](https://github.com/daniloceano/south-atlantic-cyclone-catalogue) (created private: this session can only create private repositories). Name chosen by the child (reversible). Initial structure on `main`: selection rule (`config/selection.yaml`, `docs/selection.md`), masks and selection code with 20 passing tests on Natural Earth v5.1.2 (sha256 pinned), provenance registry, MIT + CC BY 4.0 licences, `CITATION.cff`, `AGENTS.md`, CI workflow. GitLab mirror: options written in `docs/mirror-gitlab.md`, pending a project in the lab GitLab (Danilo/IT). |
| T0 — Open the front | 2026-12-15 | Atlas item `cyclone-monitor/CM-04` set to `active`; this folder created; queue line updated. |

## Paused / abandoned

| Task | Date | Reason |
|---|---|---|

## Small decisions taken by the child (reversible)

- Repository name `south-atlantic-cyclone-catalogue`.
- Cyclone identifiers: the source's own, unchanged (AGENTS.md § 5); old ↔ new link only on an exact match.
- ERA5 tracks only (the monitor has always been ERA5-based); CFSR/CFSv2 files kept in the download for complete provenance.
- Continent mask: Natural Earth 1:50m countries with `CONTINENT == "South America"` (includes coastal islands and the Falklands/Malvinas).
- South Atlantic west of the Cape Horn meridian: the Argentine shelf (ocean with South American land to its west, north of 55.98°S, east of 70°W) counts as Atlantic, so "between the coast and 20°E" holds where the coast lies west of 67.27°W.
