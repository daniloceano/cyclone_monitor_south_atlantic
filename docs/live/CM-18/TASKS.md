# CM-18 — Period, energy and origin of the waves

Opened 2026-12-31, authorised by Danilo on 2026-12-30 ([DECISIONS.md](../DECISIONS.md)); condition (CM-14 accepted) met the
same day. Ideas I-43 and I-38, plus I-44 and I-45 if nobody did them before. Rules: [AGENTS.md](../../../AGENTS.md).

Danilo decides the formula, the period used, the method for the origin of the waves, connections to Swell, publication and
final acceptance.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Which ERA5 period is the energy period; is it public | done 2026-12-31 | F1 |
| T2 — Energy flux with the right period against the estimate from the peak period | done 2026-12-31 | F2. Danilo, 2026-12-31: read `mwp` |
| T3 — Origin of the waves: present rule against separate swell and wind sea, 8 cyclones of 2009 | done 2026-12-31: no gain, the present rule stays | F3, F4 |
| T4 — List of variables, size, time, cost | done 2026-12-31 | One field, `mean_wave_period`, about 0.9 GB kept, and the model's depth once (F5). No swell or wind-sea field is needed |
| T5 — Provenance and catalogue code | done 2026-12-31 | Catalogue PR [#27](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/27); registries of both repositories |
| T6 — Site: period and energy layers, texts, whole track line (I-44), edge of the data (I-45) | done 2026-12-31, live | PR [#51](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/51). The period is drawn by the nearest point, because it jumps between groups of waves |
| T7 — Fields for all years, on GitHub | done 2026-12-31 | Read apart in the cloud on 2026-12-31: 61,392 of 61,392 times, 0.92 GB, `check` passes and 60 random times equal the source within rounding. Checksums: [publish/te_years.txt](publish/te_years.txt) |
| T8 — Preview, acceptance, publication | done 2026-12-31: published 16:19, accepted by Danilo 18:31 | Preview accepted; [MANDATE-01.md](MANDATE-01.md), report in [PUBLISH_MASTER.md](PUBLISH_MASTER.md); live site checked again by the child. Handoff: [HANDOFF.md](HANDOFF.md) |

## Findings

### F1 — The mean wave period of ERA5 is the energy period, and it is public (2026-12-31)

ECMWF's [wave parameters note](https://confluence-test.ecmwf.int/download/attachments/59774192/wave_parameters.pdf?api=v2) defines
parameter 140232 (`mwp`) as the ratio of the moments m₋₁/m₀, "commonly known as the energy mean wave period", and gives the deep-water
energy flux as P = ρg²/(64π)·Te·Hs² with this period: the formula of I-43. Read through an automatic page reader.
The public ARCO-ERA5 copy lists it (`mean_wave_period`), with total swell, wind sea, three swell partitions and the
model's depth (`model_bathymetry`).

### F2 — Estimating from the peak period is poor where seas are mixed (2026-12-31)

56 times spread over 1979–2020, every sea point of the store (1.9 million values). Error of the flux when Te is replaced by a fixed
share of the peak period Tp (Hs is the same in both, so it is also the error of Te):

| Points | Te/Tp, median (5–95 %) | Best fixed share: typical error; share of points beyond 20 % | Usual 0.9·Tp: the same |
|---|---|---|---|
| All sea | 0.83 (0.63–1.02) | 8 %; 17 % of the points | 10 %; 26 % |
| 20° S – 20° N | 0.79 (0.59–1.02) | 11 %; 21 % | 15 %; 38 % |
| Beyond the local p95 | 0.86 (0.71–0.96) | 3 %; 7 % | 6 %; 10 % |

"Typical" is the median of the absolute error; "best share" is the median ratio of the same sample, so it flatters the estimate.
Rounding as in the store (0.05 m, 0.1 s) changes the flux by 1 % (median), 2.8 % at most in 95 % of the points with Hs > 1 m.
ERA5's own parts agree: energy flux of total swell plus wind sea equals the flux of the whole sea (median ratio 1.000).

### F3 — Following swell and wind sea apart does not tell the cyclone's waves better (2026-12-31)

Same rule and same 8 cyclones as CM-14's F7, final p95, centres of this repository's subset (175 cyclones in 2009, not the full
catalogue). A place counts when at least half of the wave energy is traced to the cyclone.

| Method | Fields | Place-times of the 8 cyclones | Of these, not in the present method |
|---|---|---|---|
| A — whole sea, peak period (present) | in the store | 101,572 | — |
| B — total swell and wind sea apart | 6 more | 98,317 | 0.7 % |
| C — three swell parts and wind sea apart | 12 more | 96,952 | 0.7 % |

The rows are sums of the per-cyclone output of `tests/origin.py`. B and C mostly remove places (3 % and 5 % in the sum, up to 8 %
in one cyclone); in 20091145 and 20090012 almost nothing changes.

**Control.** Each track was moved 20 days back and forward, where it should find waves only by chance. Place-times with the real
date divided by those with the moved dates (higher is better; nearest-cyclone rule switched off in both):

| Method | As it is | Also asking for wind sea in the wave's direction inside the cyclone |
|---|---|---|
| A | 2.01 | 2.13 |
| B | 1.96 | 2.10 |
| C | 1.89 | 2.09 |

So the separate fields do not help, and **the present method stays**, as the opening prompt asks. The extra condition gives a small
gain (2.05 to 2.31 for other angles and shares), needs two more fields and three arbitrary numbers, and is not proposed.

Limits: eight cyclones of one year; the moved tracks meet other real cyclones, so the control is not free of real waves, and it varies a
lot between the two dates (20090774: 43,617 and 6,742). No comparison with buoys.

### F4 — Some traced waves cross land (2026-12-31)

In the present method 0 to 2 % of the place-times reach the cyclone only after a point without sea, and **13 % in 20091007**, a cyclone
that starts beside Patagonia: mostly places around the southern tip of South America (42–62° S). "Without sea" is no wave data
in ERA5, so sea ice counts too. Stopping the trace at land needs no new field, only code, but changes Danilo's rule: approved by him
on 2026-12-31 for the next site change (I-46), not done.

### F5 — Where the deep-water formula fails (2026-12-31)

With ERA5's model depth and the same 56 times, the flux with the group speed for the real depth was compared with the deep-water one.
Depth is less than half the wavelength in 1.1 % of the sea point-times of the region (3.3 % in a box off Brazil, Uruguay and
Argentina). Outside those, the difference is at most 1.9 %; inside, the formula is mostly too low, by up to about 17 %.
"Depth below half the wavelength" is therefore a good mark for the site. This is about the formula only: how well 0.5° waves represent
the coast was not measured.

Scripts of F2 to F5: [tests/](tests/), with paths of the cloud machine; 13,000 fields read from the public ARCO-ERA5 copy.

## Small decisions taken by the child (reversible)

- Peak period for the period layer (it is what CM-14 already showed under the cursor); the energy period only under the cursor of the energy layer.
- Water density 1025 kg/m³. Colours of the energy from 10 kW/m, in steps that grow (10 to 500).
- The track line is drawn over the faded dots when a time is chosen; the dots can still be clicked (tested).
- No extremes nor passage for period and energy: not asked, and they would need percentiles.
