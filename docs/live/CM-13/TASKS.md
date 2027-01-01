# CM-13 — Maps and statistics

Opened 2026-12-31. **First step** authorised by Danilo the same day ([DECISIONS.md](../DECISIONS.md)): density maps, statistics of the
tracks, comparison and download of cyclones, About split into Data and Methods, and I-46. LEC, CPS and explosive cyclones are the second
step, after CM-06, CM-07 and the two decisions of I-40. Rules: [AGENTS.md](../../../AGENTS.md). Swell is not needed.

Danilo decides the scientific definitions (how to count, normalise, season, region), publication and acceptance.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Compact file with the positions of every cyclone | made | F1 |
| T2 — Way of counting for the density maps | decided 2026-12-31 | Danilo: circle around the place |
| T3 — New tab: maps, click on a place | made | |
| T4 — New tab: statistics, one cyclone within the distribution, comparison | made | |
| T5 — Download of one cyclone and of the filtered list, with citation and licence | made | |
| T6 — About split into Data and Methods (I-34) | made | |
| T7 — Waves of a cyclone stop at land (I-46) | made | |
| T8 — Preview, publication, acceptance | published 2026-12-31, 20:00 BRT: [PUBLISH_MASTER.md](PUBLISH_MASTER.md); waiting for acceptance | Not accepted yet: adjustments below. Comparison map cut the second cyclone: fixed in the code (F3), enters with the next site change |

### Adjustments asked by Danilo (2026-12-31, 20:26 BRT)

| Task | State | Notes |
|---|---|---|
| T9 — Statistics of wind, waves and sea temperature; LEC and CPS later | made | F4, F5. Pressure waits for I-40 |
| T10 — Filters that combine: order of the phases, type, explosive, region, and statistics of one phase only or near one place | made | CPS exists for 6,047 cyclones only: the page says so (6,059 come from the previous catalogue, 12 of them without CPS data) |
| T11 — Cyclones per year as a line | made | |
| T12 — Compare the statistics of two groups of filters | made | Address holds both (`vs`) |
| T13 — Articles on cyclones worldwide: what is missing here | done | F6; ideas I-47 to I-51 |
| T14 — El Niño / La Niña (RONI) by strength, and SAM positive / negative (asked 2026-12-31, 21:38 BRT) | made | F7. With a map of the difference between two groups |
| T15 — Publish the adjustments | published 2026-12-31, 22:12 BRT, checked from outside by the child; waiting for acceptance | The symbol of the download button showed as an empty box: fixed in the code, enters with the next site change |
| T14 — Tests, preview, publication together with F3 | preview sent 2026-12-31, 21:25 BRT | |

## Findings

### F1 — Positions every 3 h are enough for maps (2026-12-31)

Source: `details/{year}.json` of the live site (25,508 cyclones, 2,468,485 hourly positions, no gaps). Cyclones whose centre passed within a
distance of 20 test points (23–55° S, 60–20° W), against the hourly data:

| Positions | Compressed size | 250 km | 500 km |
|---|---|---|---|
| hourly, 0.1° | 4.5 MB | about 1 % where more than 500 cyclones passed | within 0.5 % there |
| **every 3 h, 0.1°, straight line between them** | **2.4 MB** | mostly 1 to 3 % low | about 1 % low |
| every 3 h, 0.1°, no line | 2.4 MB | up to 15 % low | up to 24 % low |

Sizes include vorticity, wind and phase. Distance, speed and direction of each cyclone are calculated from the hourly data, not from this file.

The final file has 2.8 MB. In the site's own code the counts are 1 to 3 % low at 500 km, about 1 % at 1000 km and up to about 8 % low at 100 km.

### F2 — Waves that would have crossed land (I-46, 2026-12-31)

Way back sampled every 25 km or less; land is a point without depth in `waves/static/depth`, so sea ice does not end it. Hours of rare waves
(p95, whole year) that no longer count, in 14 cyclones of 2009 born near the south of the continent: 0 to 5.5 % in eleven, and 9.1 % (20090033),
13.2 % (20090712) and 13.4 % (20090841). Seen on a map for 20090712: what leaves is east of Patagonia and north-east of the Antarctic
Peninsula. The numbers of CM-18's F4 (20091007 and others) are not site IDs. Limit: islands smaller than 0.5° are not seen.

### F3 — The comparison map framed only one cyclone (2026-12-31)

Found at the publication and reproduced on the live site. The second cyclone's data arrive while the map is still moving to the first, and the
second framing was lost. Fixed by framing without animation; both orders checked in the browser. Enters with the next change of the site.

### F4 — Distance for the wind and the waves of a cyclone (2026-12-31)

Danilo: 1000 km for both. The child had proposed 667 km (6°, the wind of the track database), overlooking the rule already approved for the map
(CM-14, F3: 1000 km holds about 98 % of the excess of rare wind, 667 km about 74 %). Articles do not agree: 500 km for altimeter waves
(Ponce de León and Bettencourt 2021, as cited by doi 10.1080/21664250.2023.2301181), 6° for the maximum wind (Gramcianinov et al. 2023),
1110 km for wind and rain (Owen et al. 2021, after Hawcroft et al. 2012), 1500 km for regions of extreme waves (NOAA repository 52231). Highest wave
of the 3,574 cyclones of the first six years, median: 5.5 m (500 km), 5.6 m (667 km), 6.0 m (1000 km); one in five gains 0.5 m or more from 667 to 1000 km.

### F5 — Cyclones at the edge of the fields (2026-12-31)

The fields end at 100° W and 40° E. Near these edges the circle is cut and the highest value may be outside, so hours whose circle crosses them
have no wind or wave. The waves here are those of the same time; they are not traced back as on the map (CM-14).
Positions with a value: wind 72 %, waves 72 %, sea temperature 77 %; most of the others are east of the fields. A cyclone that is strongest there shows
a lower maximum here than in the catalogue. 27 cyclones have no wind at all.

Check of the wind (2003): within 667 km at the same hours, 97.5 % of the values equal the catalogue's within 0.2 m/s; the rest are mostly points nearer to
another cyclone. The measured values by year, for 500, 667 and 1000 km, are kept in the project's files (`frentes/CM-13/medidas-vento-ondas-mar`).

### F6 — What articles on cyclones show and this page does not (2026-12-31)

| Topic | Article | Here |
|---|---|---|
| Density of centres, life time, speed, intensity, years; results depend on the method | Neu et al. 2013 (IMILAST) | have |
| Where they are strongest | Gramcianinov et al. 2023 (place of the highest wind) | added: map of the peak |
| Groups in sequence (clustering) | Priestley et al. 2018; Weijenborg and Spengler 2026 | I-47, positions are enough |
| Area of strong wind, severity index | Cornér et al. 2025 | I-48, fields of the site |
| Rain | Owen et al. 2021; Voigt et al. 2026 | I-49, needs new data |
| Relation with large-scale patterns | Sasaki et al. 2021 | made: F7 |
| Evolution along the life | Besson et al. 2026 | I-51; today one phase at a time |

Read through a tool that summarises, not in full.

### F7 — Climate modes (2026-12-31)

**What articles say about the cyclones of this region** (read through a tool that summarises, not in full):

| Mode | Evidence | Here |
|---|---|---|
| ENSO | Reboita et al. 2015 (doi 10.1007/s00382-014-2447-3): little change in number, more in place. Machado et al. 2020 (doi 10.1002/joc.6651): in summer, El Niño brings storm tracks to lower latitudes; little in winter | RONI of NOAA, by strength |
| SAM | Reboita et al. 2009 (Rev. Bras. Meteorol.): same, with the index beyond one standard deviation; negative, cyclones more to the north | AAO of NOAA, ±1 |
| Indian Ocean Dipole | Reboita et al. 2015: the two methods they used do not agree | left out |
| PSA, MJO | Sasaki et al. 2021 find PSA relevant for waves of some days; no simple monthly index; MJO is daily and no article on cyclones here was found | idea I-50 |

**Choices of the child, shown to Danilo before he chose to publish:** the cyclone takes the phase of its month of genesis; El Niño and La Niña need five seasons in a row at
±0.5 °C; strength is that of the month (weak below 1.0, moderate below 1.5, strong from 1.5), not of the peak of the event; SAM from ±1.

**Rates.** Cyclones are about 17 % more frequent in winter than in summer and a strong El Niño is mostly in summer, so each month of the calendar is averaged
over its own months in the phase and then the months are added. Without a mode the result is the same as before.

**What the data show** (passage, 500 km, 60–20° S, 65° W–20° E; "clear" is above twice the scatter of Poisson counts). The phases were also moved to other years,
eight times, to see what chance gives:

| Comparison | Cyclones per year, A / B | Clear area | Same, phases in other years |
|---|---|---|---|
| El Niño / La Niña, whole year | 612 / 615 | 3.5 % | 0.6 to 4.2 % |
| El Niño / La Niña, summer | | 8.7 % | 0.5 to 5.6 % |
| Strong El Niño / strong La Niña | 620 / 587 | 3.2 % | 1.3 to 10.0 % |
| SAM positive / negative | 609 / 593 | 28.8 % | 1.6 to 4.0 % |

So SAM has a clear signature (positive: cyclones nearer to Antarctica), as in the articles; El Niño has one only in summer, and the strong events alone are too few.

## Small decisions of the child (reversible)

- Positions every 3 h with straight lines; warning below 30 cyclones; grid of 1°; distances 100, 250, 500 (default) and 1000 km.
- The page opens with every cyclone, not only those born over South America as the map does; coming from the map, it keeps the map's filters.
- Month, year and season are those of the genesis in the filters; the panel of a place uses the month of the passage.
- Distance and speed from the hourly track; direction is the mean displacement of the whole life.
- CPS and explosive filters are on this page since the adjustments (they already were on the map); their own statistics stay in the second step.
- Pressure is left out of the statistics: how to read it at the centre is one of the open decisions of I-40.
- Two groups are compared as percentages, without a statistical test.
- Sedimentary basins are used as places by the centre of their largest part.
- One switch turns every download off, if it is ever needed: `DOWNLOADS` in `site/src/lib/download.ts`.
- Licences of three sources added to the registry, because the downloaded files quote them.

## Decided by Danilo at the preview (2026-12-31)

- Publish with the downloads, although the updated Gramcianinov tracks are not published yet; every file says so.
