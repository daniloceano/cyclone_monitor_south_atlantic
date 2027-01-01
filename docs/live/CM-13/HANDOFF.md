# CM-13 — Handoff of the first step

**Accepted by Danilo on 2027-01-01, 08:41 BRT** (decision card). Published on MASTER on 2026-12-31, at 20:00 and, with his adjustments, at 22:12 BRT
([report](PUBLISH_MASTER.md)). The front stays `waiting` for the second step.

**Delivered**, in Portuguese and English:

- New page **Maps and statistics**: maps of passages, genesis and lysis, by filter, season, life-cycle phase and distance; the numbers of any place, port or
  basin; statistics of the filtered cyclones and where one stands among them; two cyclones side by side.
- Download (CSV) of one cyclone or of a list, with citations and licences.
- About split into Data and Methods: the choices one by one, and the two reasons why the strongest wind can be too low.
- Waves of a cyclone stop at land (I-46).
- Adjustments of the same night: statistics of wind, waves and sea temperature; filters that combine, with one phase only or near one place; cyclones per year
  as a line; two groups compared; map of the peak; El Niño / La Niña by strength (RONI) and SAM, with a map of the difference between two groups.

**What El Niño and SAM show** (F7 in [TASKS.md](TASKS.md)): SAM changes clearly where the cyclones pass (29 % of the South Atlantic); El Niño against La Niña is
about what chance gives over the whole year, with a sign only in summer. The number of cyclones hardly changes.

**Second step, not started:** statistics of LEC (after CM-06), CPS (after CM-07) and explosive cyclones (after the two decisions of I-40). The page has no
empty options for them; their filters are hidden there.

**For CM-17:** the statistics scene of the video can be made. Good views: `analysis/?lang=en`, `analysis/?lang=en&p=santos`,
`analysis/?lang=en&a=stats&c=20190612`, `analysis/?lang=en&a=compare&c=20190612&c2=20090712`, and the difference between the
phases of SAM, `analysis/?lang=en&cm=sp&d=1&vs=cm%3Dsm`.

**Left:**

- The symbol of the download button shows as an empty box on the live site. Fixed in the code (PR #57); enters with the next publication of any front.
- The file of positions belongs to one set of site data: when the site data change, run `scripts/build_analysis.py` and `build_analysis_fields.py` again, and
  `build_climate_modes.py` if the years change ([how](../../site-texts-and-links.md)).
- When the updated Gramcianinov tracks get a DOI, change the entry `catalogue` in `data/metadata/sources.json`; downloads and About follow.
- MASTER: older data folders are listed in the report, none deleted.
- Not verified: Firefox, real phones; in Safari only the top of the comparison page was seen. The articles were read through a tool that summarises.

Tasks, findings and small decisions: [TASKS.md](TASKS.md).

## Problems, assumptions, corrections and deviations

"Checked" = compared by a second method or by the child itself; "reported" = said by one side only.

### Problems

| What happened | Effect | What was done | Evidence |
|---|---|---|---|
| The comparison map frames only the first cyclone | Part of the second can be outside, on the live site; zooming out shows it | Fixed, live since 22:12. The preview image already showed one end touching the edge, and the child did not notice | Checked |
| The 1000 km map took 4 s to draw | None: found before the preview | Faster calculation, under 1 s on the same machine | Checked |
| A note called the wind an "hourly mean", which it is not | None: found before the preview | Now "mean wind, without gusts" | Seen by the child |
| The child proposed 667 km for wind and waves, forgetting the 1000 km that Danilo had approved for the map | Danilo noticed; the wind was measured again | 1000 km for both | Seen by Danilo |
| Waves of cyclones at the edge of the fields were too low | None: found before the preview | No value when the circle crosses the edge (F5) | Checked |
| The symbol of the download button is missing in some fonts | Empty box beside the text | Fixed in the code, not live yet | Reported, fix seen by the child |
| While the files were replaced, the site could mix old and new parts | About 5 minutes, until 20:00 | Nothing to do | Reported |

### Assumptions and choices

| Assumption | Who decided |
|---|---|
| Cyclones per year within a distance of each place, each counted once | Danilo |
| Publish with the downloads, although the tracks are not published by their author yet | Danilo (the child had recommended waiting) |
| Positions every 3 h, joined by straight lines | Claude, after measuring (F1) |
| Month, year and season of the genesis in the filters; month of the passage in the panel of a place | Claude, written in Methods |
| Wind and waves: highest within 1000 km of the centre | Danilo |
| El Niño and La Niña: five seasons in a row at ±0.5 °C, strength of the month of genesis (limits 1.0 and 1.5); SAM from ±1 | Claude, from NOAA and articles, shown to Danilo before publishing |
| Each month of the calendar weighs the same in the rates of a climate phase; a difference is "clear" above twice the scatter of counts | Claude, written in Methods |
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
