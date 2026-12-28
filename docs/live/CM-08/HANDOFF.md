# CM-08 — Handoff

**State: live on MASTER since 2026-12-24 and accepted by Danilo the same day ([record](../CM-07/PUBLISH_MASTER.md)). He closed the front on 2026-12-24, with the items under Pending registered in IDEAS I-40.** Findings: [TASKS.md](TASKS.md).

## Result

- 2,570 of the 25,508 cyclones are explosive (10.1 %) by the relative criterion of Lim and Simmonds (2002); 1,124 are not assessed.
- **On the site:** filter "Explosive cyclones", panel with the times the threshold and the fastest 24 h, plain explanation, method and references in About.
  Publication and live checks: [report by CM-07](../CM-07/PUBLISH_MASTER.md).
- **Method and code:** `docs/explosive.md` and `scripts/explosive/` of the catalogue repository.
- **Data:** [explosive_final.csv.gz](explosive_final.csv.gz) → `scripts/build_explosive.py` → `site/public/explosive/explosive.json`. On Swell:
  `catalogue_explosive_final.parquet`, beside the catalogue ([report](RUN_03_REPORT.md)). `explosive.csv.gz` and `doubtful.csv.gz` are earlier steps, not for use.

## Pending

1. With Swell back: positions of the nine published cases (step in [CM-14's mandate 02](../CM-14/MANDATE-02.md)); compare with the papers (N1, N2).
2. After the LEC: with Danilo, whether the pressure should be calculated again from ERA5 (D2).
3. A new catalogue version needs a new list; the smoke test fails if the identifiers do not match.

The next section was asked by the mother conversation for the [review report](../REVIEW_REPORT.md).

## Problems, assumptions, corrections and deviations

"Site" says whether the item affects what visitors will see. This front is live since 2026-12-24.

### What went wrong

| # | What happened | Effect and correction | Evidence | Site |
|---|---|---|---|---|
| P1 | The pressure in the track database has two meanings: the value at a pressure minimum near the centre, or at the vorticity centre when no minimum was found. When it changes within the 24 h, the fall looks larger than it was. | 995 of the first 2,871 explosive cyclones were in doubt. All windows of this kind were measured again from ERA5; 301 cyclones left the class. **Corrected.** | F1, F6, F8; runs 01 to 03 | Yes, corrected |
| P2 | The four-year test led the child to expect 11 % of doubtful cyclones; the full run had 35 %. The test searched for pressure minima itself and found them more often than the database does. | Danilo had accepted a flag based on the low number. He was told the new one and decided again (D3). Cost: two more runs. | F6, run 01 | No |
| P3 | The child used a force push on its own branch of the catalogue repository, against the project's rule. | Only content already merged was overwritten; nothing lost. Told to Danilo; not repeated. | Conversation of the front, before catalogue PR #18 | No |
| P4 | A test of CM-07's code failed in the child's environment with several threads. | Not caused by this front. Reported to CM-07, which corrected it. | Catalogue PR #15 | No |
| P5 | The site's previous data use the same form of identifier for other cyclones. With them, the explosive list would mark the wrong ones. | Seen before merging. The site ignores the list with those data, and the smoke test checks identifiers and dates with the catalogue's data. Run with the real catalogue data before the publication: passed (reported by CM-07). | PR #36 | Avoided |

### What was assumed or chosen, and who decided

| # | Choice | Decided by | Risk |
|---|---|---|---|
| D1 | Criterion: fall of 24 h relative to the normal pressure of each place (Lim and Simmonds 2002), threshold 1. | Danilo | Fewer cyclones than with the classic criterion: 14 % against 25 % in the four-year test. |
| D2 | Pressure of the database, not recalculated for every hour. To be reviewed with him after the LEC. | Danilo | See P1 and N3. |
| D3 | The 359 not confirmed leave the class, unless another 24 h passes. | Danilo | 130 of them pass when the lowest pressure within 5° is used instead. |
| D4 | The 24 h start only at 00, 06, 12 and 18 UTC, and the pressure is not smoothed. | Claude | In the first calculation, starting at any hour gave 21 % more explosive cyclones (3,475 against 2,871). Shown on the About page; the number was given in run 01, not put to Danilo as a choice. |
| D5 | Normal pressure: mean of 1981–2020, one ERA5 field a day, at 1°. The paper does not describe its own. | Claude | Halves of the period differ by 0.5 hPa (median). |
| D6 | Latitude of the formula: mean over the 24 h. | Claude | Small; not measured. |
| D7 | Doubtful windows measured at the vorticity centre at both ends, not at the lowest pressure nearby. | Claude, in the method shown to Danilo | A rate at the centre is usually lower: 0.14 (median of the 995). 630 of the 2,570 have this basis; the site explains it only on the About page. |
| D8 | "Fastest 24 h" on the panel instead of "hour of fastest deepening", which the opening prompt asked for; a button goes to the middle of the 24 h. | Claude; look approved by Danilo | The data give a 24 h fall, not an hour. |

### Deviations from the plan

- One run on Swell was planned; there were **three** (first calculation, new measurement of the doubtful, final rule), because of P1 and P2.
- The doubt flag, accepted by Danilo at first, was replaced by the rule of D3.
- The images Danilo approved came from the 638-cyclone test. He authorised the publication on CM-07's preview, made with the live site's data.
- The site part was to wait for the joint publication of CM-10, CM-11 and CM-12 and go with CM-07 and CM-14. On 2026-12-24 Danilo chose to go ahead with
  only the CPS of the notable cases, without waiting for Swell, which was unreachable.

### What was checked

- **Verified by the child from the files:** the final list has 25,508 cyclones, 2,570 explosive and 1,124 not assessed; no new one entered; the unflagged
  ones kept class and rate. Pressure and wind columns against ERA5 on 214 points.
- **Reported by the runs on Swell, not repeated by the child:** 300 random points against ERA5, the older files unchanged, 1,891 windows measured again.
- **Site:** automatic checks passed, and the filter and panel were opened in a browser with test data.
- **Published cases:** seven of nine are in the class (F10).

### What was not verified

| # | Item | Risk of leaving it |
|---|---|---|
| N1 | The nine published cases were matched by **time only**, not position. | A match may be another cyclone. It was to be checked before publication; it needs Swell, so it is done **after** (CM-14's mandate 02 has the step). The site does not show the comparison. |
| N2 | The case of 2012-07-30 is 2.13 in the paper and 1.36 (classic) here. Cause unknown. | May hide a problem in some tracks. |
| N3 | Whether a pressure minimum belongs to a neighbouring cyclone. In 31 of 224 sampled points a pressure over 1 hPa lower exists within 5°. | Some classes may be wrong, in either direction. |
| N4 | The share of explosive cyclones is higher than published: 16 % against 11 % in the same area and years, classic criterion, first calculation (F9). Partly unexplained. | The total should not be quoted as a climatology without this note. |
| N5 | Sanders and Gyakum (1980) was not read in the original, nor the exact rule of Allen et al. (2010); the other papers were read through a tool that summarises. | Low for the threshold, which is widely quoted. |
| N6 | In 7 of 300 points the wind column is lower than ERA5, two by almost 4 m/s. | None here: this front does not show wind (IDEAS I-36). |
| N7 | Many classes are sensitive: 1,952 cyclones had a rate between 0.9 and 1.1 in the first calculation. | The yes or no of these depends on small choices; the panel shows the rate only for the explosive ones. |
