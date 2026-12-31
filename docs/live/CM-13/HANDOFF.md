# CM-13 — Handoff of the first step

**Published on MASTER on 2026-12-31, 20:00 BRT** ([report](PUBLISH_MASTER.md)). **Waiting for Danilo's acceptance.**

**Delivered**, in Portuguese and English:

- New page **Maps and statistics**: maps of passages, genesis and lysis, by filter, season, life-cycle phase and distance; the numbers of any place, port or
  basin; statistics of the filtered cyclones and where one stands among them; two cyclones side by side.
- Download (CSV) of one cyclone or of a list, with citations and licences.
- About split into Data and Methods: the choices one by one, and the two reasons why the strongest wind can be too low.
- Waves of a cyclone stop at land (I-46).

**Second step, not started:** statistics of LEC (after CM-06), CPS (after CM-07) and explosive cyclones (after the two decisions of I-40). The page has no
empty options for them; their filters are hidden there.

**For CM-17:** the statistics scene of the video can be made. Good views: `analysis/?lang=en`, `analysis/?lang=en&p=santos`,
`analysis/?lang=en&a=stats&c=20190612`, `analysis/?lang=en&a=compare&c=20190612&c2=20090712`.

**Left:**

- The comparison map cuts the second cyclone on the live site. Fixed in the code (PR #54); enters with the next publication.
- The file of positions belongs to one set of site data: when the site data change, run `scripts/build_analysis.py` again ([how](../../site-texts-and-links.md)).
- When the updated Gramcianinov tracks get a DOI, change the entry `catalogue` in `data/metadata/sources.json`; downloads and About follow.
- MASTER: older data folders are listed in the report, none deleted.
- Not verified: Safari, Firefox, real phones.

Tasks, findings and small decisions: [TASKS.md](TASKS.md).

## Problems, assumptions, corrections and deviations

"Checked" = compared by a second method or by the child itself; "reported" = said by one side only.

### Problems

| What happened | Effect | What was done | Evidence |
|---|---|---|---|
| The comparison map frames only the first cyclone | Part of the second can be outside, on the live site; zooming out shows it | Fixed in the code, not live yet. The preview image already showed one end touching the edge, and the child did not notice | Checked |
| The 1000 km map took 4 s to draw | None: found before the preview | Faster calculation, under 1 s on the same machine | Checked |
| A note called the wind an "hourly mean", which it is not | None: found before the preview | Now "mean wind, without gusts" | Seen by the child |
| While the files were replaced, the site could mix old and new parts | About 5 minutes, until 20:00 | Nothing to do | Reported |

### Assumptions and choices

| Assumption | Who decided |
|---|---|
| Cyclones per year within a distance of each place, each counted once | Danilo |
| Publish with the downloads, although the tracks are not published by their author yet | Danilo (the child had recommended waiting) |
| Positions every 3 h, joined by straight lines | Claude, after measuring (F1) |
| Month, year and season of the genesis in the filters; month of the passage in the panel of a place | Claude, written in Methods |
| Warning below 30 cyclones; distances of 100, 250, 500 and 1000 km | Claude |
| Distance and speed from the hourly track; direction from the mean displacement | Claude, written in Methods |

### Limits

- Counts are 1 to 3 % low at 500 km and up to about 8 % low at 100 km, against the hourly data.
- The catalogue only has cyclones that cross the South Atlantic or are born over South America; the page says so beside the map.
- No trend is given: the chart of the years warns about the change of the observations.
- The wind of cyclones just east of Greenwich can be low (I-42).
- The way back of the waves does not see islands smaller than 0.5°.

### Deviations from the plan

- None in the scope. `test:analysis` ran on the Mac, because the Node of the web machine is too old for it.

## Checks of the live site by the child (2026-12-31, after publication)

- Santos: 583 cyclones within 500 km; statistics of 20090712 in English and the list of 25,508 cyclones downloaded; About, Methods. No page error, in Chromium.
- The file of positions and `sources.json` equal those of the repository, byte by byte.
