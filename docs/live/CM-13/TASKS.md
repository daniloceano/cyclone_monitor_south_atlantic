# CM-13 — Maps and statistics

Opened 2026-12-31. **First step** authorised by Danilo the same day ([DECISIONS.md](../DECISIONS.md)): density maps, statistics of the
tracks, comparison and download of cyclones, About split into Data and Methods, and I-46. LEC, CPS and explosive cyclones are the second
step, after CM-06, CM-07 and the two decisions of I-40. Rules: [AGENTS.md](../../../AGENTS.md). Swell is not needed.

Danilo decides the scientific definitions (how to count, normalise, season, region), publication and acceptance.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Compact file with the positions of every cyclone | in progress | F1 |
| T2 — Way of counting for the density maps | waiting for Danilo | Two ways compared in an image |
| T3 — New tab: maps, click on a place | in progress | |
| T4 — New tab: statistics, one cyclone within the distribution, comparison | in progress | |
| T5 — Download of one cyclone and of the filtered list, with citation and licence | in progress | |
| T6 — About split into Data and Methods (I-34) | in progress | |
| T7 — Waves of a cyclone stop at land (I-46) | in progress | |
| T8 — Preview, publication, acceptance | not started | |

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
