# CM-13 — Maps and statistics

Opened 2026-12-31. **First step** authorised by Danilo the same day ([DECISIONS.md](../DECISIONS.md)): density maps, statistics of the
tracks, comparison and download of cyclones, About split into Data and Methods, and I-46. LEC, CPS and explosive cyclones are the second
step, after CM-06, CM-07 and the two decisions of I-40. Rules: [AGENTS.md](../../../AGENTS.md). Swell is not needed.

Danilo decides the scientific definitions (how to count, normalise, season, region), publication and acceptance.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Compact file with the positions of every cyclone | made, waiting for preview | F1 |
| T2 — Way of counting for the density maps | decided 2026-12-31 | Danilo: circle around the place |
| T3 — New tab: maps, click on a place | made, waiting for preview | |
| T4 — New tab: statistics, one cyclone within the distribution, comparison | made, waiting for preview | |
| T5 — Download of one cyclone and of the filtered list, with citation and licence | made, waiting for preview | |
| T6 — About split into Data and Methods (I-34) | made, waiting for preview | |
| T7 — Waves of a cyclone stop at land (I-46) | made, waiting for preview | |
| T8 — Preview, publication, acceptance | published 2026-12-31, 20:00 BRT: [PUBLISH_MASTER.md](PUBLISH_MASTER.md); waiting for acceptance | Comparison map cut the second cyclone: fixed in the code (F3), enters with the next site change |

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

## Small decisions of the child (reversible)

- Positions every 3 h with straight lines; warning below 30 cyclones; grid of 1°; distances 100, 250, 500 (default) and 1000 km.
- The page opens with every cyclone, not only those born over South America as the map does; coming from the map, it keeps the map's filters.
- Month, year and season are those of the genesis in the filters; the panel of a place uses the month of the passage.
- Distance and speed from the hourly track; direction is the mean displacement of the whole life.
- CPS and explosive filters are hidden on this page until the second step.
- Sedimentary basins are used as places by the centre of their largest part.
- One switch turns every download off, if it is ever needed: `DOWNLOADS` in `site/src/lib/download.ts`.
- Licences of three sources added to the registry, because the downloaded files quote them.

## Decided by Danilo at the preview (2026-12-31)

- Publish with the downloads, although the updated Gramcianinov tracks are not published yet; every file says so.
