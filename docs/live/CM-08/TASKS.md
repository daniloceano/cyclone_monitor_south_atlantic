# CM-08 — Explosive cyclones

**Closed on 2026-12-24 by Danilo.** Handoff: [HANDOFF.md](HANDOFF.md). Opened 2026-12-22 with Danilo's authorisation ([DECISIONS.md](../DECISIONS.md)); opening prompt from the
mother conversation. Rules: [AGENTS.md](../../../AGENTS.md).

**Goal:** identify the catalogue's explosively deepening cyclones with a published, cited criterion and show
them on the site (filter, and the cyclone panel with the hour of fastest deepening).
**Out of scope:** LEC, CPS (CM-07), wind, waves and SST (CM-14), statistics (CM-13), real time.
**Limits:** CM-06 has priority on Swell; no CDS keys; outside the joint publication of CM-10, CM-11 and CM-12.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Meaning of the `mslp` and `wind10` columns | done 2026-12-22, small sample | F1, F2. To repeat on a larger sample in the Swell mandate. |
| T2 — Published criteria, with the number of cyclones each one marks | done 2026-12-22, on four years | F3. |
| T3 — Danilo chooses the criterion | done 2026-12-22 | Relative (Lim and Simmonds 2002); the classic rate is kept in the data. |
| T3b — Danilo chooses the pressure: column or recalculated | done 2026-12-22 | Column of the database, with the doubtful cyclones flagged (F1, F4, F5). After the LEC run, see with Danilo whether anything should change. |
| T4 — Calculation for the whole catalogue | done 2026-12-22, checked | [RUN_01_REPORT.md](RUN_01_REPORT.md): gate passed; 2,871 of 25,508 explosive, 995 of them with the pressure changing meaning; [explosive.csv.gz](explosive.csv.gz). Code: catalogue PR [#18](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/18). |
| T4b — Flagged cyclones measured again, counts under published conventions | done 2026-12-22, checked | [RUN_02_REPORT.md](RUN_02_REPORT.md): 636 of the 995 flagged confirmed at the vorticity centre, 359 not; control counts match; [doubtful.csv.gz](doubtful.csv.gz). Mandate: [MANDATE-02.md](MANDATE-02.md). |
| T4c — Danilo decides about the 359 not confirmed | done 2026-12-22 | They leave the class; only windows with the pressure measured in one way count. |
| T4d — Final class on Swell | done 2026-12-22, checked | [RUN_03_REPORT.md](RUN_03_REPORT.md): gate passed; 2,570 of 25,508 explosive (10.1 %), 301 left the class; [explosive_final.csv.gz](explosive_final.csv.gz). Mandate: [MANDATE-03.md](MANDATE-03.md). |
| T5 — Comparison with published climatologies and known cases | done 2026-12-22, positions to confirm | F9, F10. |
| T6 — Site, method note, sources | done 2026-12-22, look approved by Danilo | PR [#36](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/36), with the final data. Merged on 2026-12-24, after PR #34. |
| T7 — Publication on MASTER, handoff | done 2026-12-24: published, accepted by Danilo, front closed | [Report](../CM-07/PUBLISH_MASTER.md). Changed on 2026-12-24 (Danilo): in one preview with the CPS of the notable cases, prepared by CM-07, without Swell; on MASTER only after his ok. The step of positions waits for Swell and does not hold the publication. Also confirm the positions of the candidates of F10. [HANDOFF.md](HANDOFF.md) started: problems, assumptions and deviations, to be kept up to date. |

## Findings

Details, sources and limits: `docs/explosive.md` in the catalogue repository.

- **F1 — The pressure column has two meanings.** With a position, it is the pressure at a minimum near the centre. With −999, it is
  the pressure at the vorticity centre, because no closed low was found. The minimum is 2.5 hPa lower (median, 5.4 at most), so a cyclone
  that gains a closed low within the 24 h seems to deepen more than it did. Checked on 214 points of four tracks.
- **F2 — `wind10` is the highest 10 m wind within 6° of the centre**, for every hour of every cyclone (IDEAS I-36).
- **F3 — The criterion halves the number.** 638 cyclones of 1985, 1995, 2005 and 2015 in the previous catalogue: classic
  (Sanders and Gyakum 1980) marks 162 (25 %), relative to the climatological pressure (Lim and Simmonds 2002) 87 (14 %), both 81. Using only
  closed lows gives 140 and 79. Not to be extended to the 25 thousand cyclones: most form in other regions.
- **F4 — Recalculating the pressure is cheap.** About 2.2 MB per hour of ERA5, i.e. about 135 GB every 6 h or 270 GB every 3 h, nothing
  stored. The cloud session read about 15 GB in one minute; Swell would take about 1 or 2 h at the 50 MB/s seen in CM-06. The relative
  criterion needs a pressure climatology in any case, which costs a few GB.
- **F5 — Effect of the pressure used, relative criterion, same 638 cyclones.** Like the column: 87 marked; lowest value within 5°: 73;
  vorticity centre: 71; 54 are marked by all three, and 67 by both of the first two. In 10 of the 87 the pressure changes meaning between the start and
  the end of the fastest 24 h; 2 of these 10 are also marked with the lowest value within 5°, 7 with the vorticity centre.
  Computed from the files of `compare_criteria.py` with a throwaway script; to be part of the product's code.
- **F6 — The full run marks 2,871 cyclones (11.3 %), 995 of them flagged (35 %).** The test had 11 % because its search finds closed lows more often than
  the database does. The flag alone does not mean a wrong class: 343 flagged cyclones have a rate of 1.3 or more. Mandate 02 measures them again.
- **F7 — The number is high against published ones** (about 68 a year here; Lim and Simmonds 26 a year in the whole hemisphere with coarse data
  and windows from 00 UTC; Andrade et al. 271 and 299 in 2010–2020 in their box, 436 here). To explain in T5 before it goes to the site.
- **F8 — 359 flagged cyclones fall below 1 when both ends are measured at the vorticity centre** (median 0.90; 130 of them reach 1 with the lowest
  pressure within 5°). At least 268 of the 995 flagged also reach 1 in another window with a closed low at both ends (2,144 − 1,876), so some of the 359 may
  stay explosive under a rule that accepts any window measured in one way. Without the 359: 2,512 cyclones (9.8 %), about 60 a year.
- **F9 — Against published counts.** With windows from 00 UTC, as Lim and Simmonds: 1,631 (39 a year) against their 26 for the whole hemisphere. In the box of
  Andrade et al., 2010–2020: classic 856 of 5,324 cyclones (16 %) against 299 of 2,705 (11 %). This database follows twice as many cyclones there, on data finer than
  theirs; that part explains the total, not the higher share. Not resolved.
  Xu et al. (2024, Geosci. Lett. 11, 38), same criterion on ERA5 at 100 km: 51.7 a year at 50–70° S around the globe, most in winter and autumn, as here.
- **F10 — Published cases.** Nine explosive cyclones of 2012–2020 described in papers, looked up by the time of the fastest 24 h. Seven are in the class. The other
  two, the weakest of their series, pass the classic threshold but not the relative one, which discounts the move to higher latitudes. The table shows the
  best candidate by **time only**: the exported file has no positions, so the match is to be confirmed on the map or in the catalogue's points.

  | Published start (UTC) | Published (classic) | Source | Candidate | Relative | Classic, highest of its life |
  |---|---|---|---|---|---|
  | 2020-06-30 12 | 2.28 | Costa et al. 2023, Rev. Bras. Meteorol. 38 | 20200575 | 2.27 | 2.33 |
  | 2019-01-02 | 2.73 | Andrade, Nunes and Alves 2022, 10.26848/rbgf.v15.6.p2781-2795 | 20190006 | 2.25 | 2.57 |
  | 2016-10-26 18 | not given | Schossler et al. 2018, Rev. Geografia PPGEO-UFJF 8(2) | 20160751 | 1.94 | 1.80 |
  | 2014-01-03 00 | 2.1 | Avila, Nunes and Alves 2021, 10.1590/0001-3765202120190157 | 20140005 | 1.16 | 1.77 |
  | 2014-02-12 12 | 1.37 | same | 20140078 | 1.08 | 1.19 |
  | 2014-01-15 00 | 1.08 | same | 20140030 | 0.97 | 1.26 |
  | 2012-07-30 06 | 2.13 | same | 20120497 | 1.14 | 1.36 |
  | 2012-07-13 00 | 1.39 | same | 20120444 | 1.59 | 1.82 |
  | 2012-07-10 12 | 1.18 | same | 20120437 | 0.64 | 1.54 |

  The case of 2012-07-30 is the largest difference; its cause was not investigated. Papers read through a page reader that summarises.

## Open points

- After the LEC run: is a recalculation of the pressure from ERA5 worth it (F1, F4, F5)?
- Read Sanders and Gyakum (1980) and the exact rule of Allen et al. (2010) in the originals: not reachable from this session.
- Whether a pressure minimum can belong to a neighbouring cyclone was not tested.
