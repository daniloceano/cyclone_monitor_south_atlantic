# CM-07 — CPS for all cyclones

Opened 2026-12-22 with Danilo's authorisation ([DECISIONS.md](../DECISIONS.md)); opening
prompt from the mother conversation. Rules: [AGENTS.md](../../../AGENTS.md).

**Goal:** the Cyclone Phase Space (Hart 2003: B, −VTL, −VTU) of the 19 notable cyclones and of the
whole catalogue, checked on known cases and satellite, and shown on the site.
**Out of scope:** LEC, explosive cyclones (CM-08), maps and statistics (CM-13), wind, waves and
SST (CM-14), real time.
**Limits:** CM-06 has priority on Swell and uses the CDS keys until about 2026-12-28; this front uses
neither. It must not delay the joint publication of CM-10, CM-11 and CM-12.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Find the code of the previous CPS | done 2026-12-22 | It is on GitHub (`paper_energy_patterns`, private): no mandate needed. |
| T2 — Reproduce previous values | done 2026-12-22 | F1. Catalogue PR [#11](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/11). |
| T3 — CPS of the 19 notable cases | done 2026-12-22 | F2, F3; [values](cps_notable_times.csv), [figure](comparison_19_cases.png). ERA5 read in the cloud, about 13 GB. |
| T4 — Danilo validates the method | done 2026-12-22 | Approved as in the proposal below. |
| T3b — Running mean of 3 times, tested against 5 | done 2026-12-22 | F5. Catalogue PR [#12](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/12); [3-hourly values](../../../data/notable/cps_3hourly.csv), [figure](running_mean_3_5.png). |
| T5 — CPS of the notable cases on the site | **done: published on MASTER and accepted by Danilo 2026-12-24** | PR [#34](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/34), together with CM-08's [#36](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/36), ahead of the Swell data (Danilo, 2026-12-24). Checked together at `73eedaa` in the cloud with the live site's data: build, lint, smoke test 10/10, ten views; background map not visible there. Published with [MANDATE-02.md](MANDATE-02.md); live site checked: [PUBLISH_MASTER.md](PUBLISH_MASTER.md). |
| T6 — Mandate for Swell: sample, gate, resumable run | ready, waits for CM-06 and its turn on Swell | [MANDATE-01.md](MANDATE-01.md); code in catalogue PRs [#13](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/13) and [#15](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/15) (compressed blocks in any order, found by CM-08; 400 random real files are all in order) and #17 (output folder), #23 (fewer connections, rate limit, stops when the source is down; 2026-12-28). The result goes to `/p1-sto-swell/danilocs`, as decided on 2026-12-22. |
| T7 — Product, checks with Danilo, site, publication, handoff | to do | [HANDOFF.md](HANDOFF.md) started 2026-12-24 with the problems, assumptions, corrections and deviations asked for the [review report](../REVIEW_REPORT.md); **add to it at every step**. |

## Method approved in T4

1. Keep the protocol of the previous data (levels, 500 km, motion from the previous position, thresholds),
   with the new code: it gives the same values and avoids the one-hour defect.
2. Running mean of 3 times (decided by Danilo, 2026-12-22), with the CPS computed every 3 h, so the mean spans 6 h.
   The catalogue tracks are hourly: a mean of 3 hourly values would smooth much less.
3. Centre = published position for the notable cases, track position for the catalogue.
4. Notable cases: show the class of each time only, and give the cyclone no type: several cases are too short
   for the 36 h rule.

## Findings

- **F1 — The previous CPS is reproduced; part of it used the wrong hour.** Of 72 sampled times, 50 are equal,
  21 are equal with the ERA5 field one hour before or after (21 of the 29 sampled times before 1994, none of
  43 later), and 1 differs in B by 0.25 m because the previous box cut the circle at 73° S. How much this
  changes the previous class of each cyclone was not measured. The previous CPS is also used in
  `paper_energy_patterns`: Danilo should know. Details: catalogue `docs/cps.md`.
- **F2 — The 19 cases.** 123 times have both a published class and a CPS class; they agree in 82 (hybrid counted as
  subtropical). Published subtropical: 54 of 74. Published tropical: 15 of 28, and the misses are mostly Iba.
  - Catarina: extratropical, then subtropical, then tropical; the tropical class starts at the same time as in
    the published table (2004-03-25 06 UTC). The CPS turns subtropical almost two days before the published
    "hybrid". From 2004-03-27 18 UTC, near the coast, it has no class at four times (cold lower core).
  - Akará: tropical in most of the published tropical period, and a day earlier.
    This fits de Souza et al. (2026, Clim. Dyn. 64:94, read through a web summary): tropical from 02-17 06Z to 02-21 06Z,
    shallow warm core from about 02-21 15Z. Here: tropical from 02-17 12Z to 02-20 12Z, except 02-18 12Z (−VTU = −15);
    warm at both layers but no B at 02-21 00Z; subtropical at 02-21 12Z. Same thresholds and, by all signs, the same calculator
    (Andres Rodriguez is a co-author; the plotting script names the Akará files). Differences: that script plots a
    5-step running mean and a 3-hourly track is used; here no smoothing and the Navy's 12-hourly positions.
  - Iba: published tropical, CPS subtropical at all 8 times: warm below, but cold above (−VTU from −25 to −139).
  - Anita has no published class in the source; the CPS gives mostly subtropical.
- **F3 — Sensitivity.** Moving the centre to the ERA5 pressure minimum (median 73 km away) keeps 87 % of the
  classes; taking the motion from the previous to the next position keeps 99 %; a 300 km radius keeps only
  66 % and gives more tropical classes. The radius is the choice that matters.
- **F4 — Gaps.** 23 of 165 times have no B: the first position of each case (19) and 4 times with a
  repeated position (Iba, Potira, Ubá, Akará).

- **F5 — Running mean of 3 or 5 times** (details: catalogue `docs/cps.md`).
  - Akará on the full 3-hourly track of the article: our values agree with the authors' file (median difference below 1
    in the three parameters; same class in 64 of 65 times after the 3-time mean). With 3 times the main tropical period runs from
    02-17 06Z to 02-21 06Z, the dates of the article; with 5 it starts at 02-16 21Z. Both show an interruption at 02-18 06Z–15Z
    (−VTU from −3 to −13), present in the authors' values as well. The script in their repository uses 5 times; Danilo states 3 for the paper.
  - 19 cases every 3 h (positions interpolated for the test): same class with 3 and 5 in 92 % of the times. Agreement with the published
    class: 99 of 144 (3) and 100 of 144 (5). Iba is never tropical.
  - Previous 3-hourly CPS: 3 times change 7 % of the classes and 5 times 10 %; single-time classes fall from 11,086 to 4,127 and 2,896.
    A longer mean also makes the 36 h rule easier to meet (subtropical: 754, 925 and 1,087 cyclones, no warm-seclusion guard).
  - The mean fills a time without B with its neighbours; long gaps (Iba's first times, stationary) stay without class.

## Step 2 — notes for the mandate

- Fixed 3-hourly times (00, 03, … UTC), about 123,000 fields. By asking only for the levels and latitudes in use, a time costs 11 to 17 MB
  instead of about 80 MB, with identical values: **about 1.6 TB instead of 10 TB**. At the 50 MB/s CM-06 measured on Swell, about 9 h.
- Tested in the cloud on 20 tracks (resumed after a kill, one across 180°, one at 86.5° S); 598 times agree with the previous CPS.
- Still Danilo's to decide, with the result in hand: how the class of a **cyclone** is given (36 h rule and warm-seclusion guards of
  the previous data, now with the running mean).
- The cyclones that cross the antimeridian, deferred by the LEC, are included.

## What did not work

- Comparison with the existing package CPyS (S. Bourdin, GPLv3): the download of its source was blocked in this
  session and was not pursued. The protocol is checked against the previous calculator's values instead.
