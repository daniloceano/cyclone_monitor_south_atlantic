# CM-14 — Extreme wind, waves and sea surface temperature

Opened 2026-12-22 with Danilo's authorisation ([DECISIONS.md](../DECISIONS.md)); opening
prompt from the mother conversation. Rules: [AGENTS.md](../../../AGENTS.md). Background:
[IDEAS.md](../IDEAS.md) I-28, I-29, I-32.

**Goal:** show, around each cyclone, where wind and waves were extreme and how warm the sea
was. Thresholds, climatologies and the rule that links wind or waves to a cyclone are
Danilo's decisions.

**Sharing Swell:** CM-06 (LEC) has priority; no CDS key; the large run starts only after
CM-11 ends. CM-10, CM-11 and CM-12 are published together: this front stays out of it.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Measure the source | done 2026-12-22 (cloud) | F1, F2, F4. |
| T2 — Catalogue code, provenance, method notes | done 2026-12-22 | Catalogue PR [#16](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/16), merged after CI: `scripts/era5/make_ocean_fields.py`, `docs/ocean-fields.md`, registry `era5_arco_0p25_ocean`. |
| T3 — Decisions with Danilo | in progress | See below. |
| T4 — Run on Swell | ready, waits for the end of CM-11 | [MANDATE-01.md](MANDATE-01.md). It does not depend on T3: the fields and both kinds of percentile are produced in any case. |
| T5 — Site layers (wind, waves, sea temperature) and texts in both languages | prototype done 2026-12-22 | Site PR [#35](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/35), draft: **not merged before the joint publication is accepted**. Seen with real 2009 fields and preliminary climatologies. |
| T6 — Passage of the cyclone (strongest value and duration at each place) | wind and waves done 2026-12-22 (PR #35) | The browser computes it from the same files, so nothing more is stored. Equal at every grid point to an independent Python calculation (wind: 20090012; waves: 20090012 and 20090910). CM-13 needs the same rule in Python for the whole catalogue. |
| T7 — Visual acceptance and publication | to do | After the joint publication of CM-10, CM-11 and CM-12; to be agreed with CM-07 and CM-08. |

## Decisions with Danilo (one at a time)

| Topic | State | Child's proposal |
|---|---|---|
| Percentiles of wind and waves: whole year or by month | **decided 2026-12-22: both, by a button**; whole year is the default | Done in site PR #35. |
| Rule that says which wind is the cyclone's | **decided 2026-12-22: as proposed** | Up to 1000 km from the centre; where two cyclones overlap, the nearest one. It holds about 98 % of the p95 excess of F3 above its far-away level, against about 74 % for 6° (667 km). |
| Rule for waves | **decided 2026-12-22: within 1000 km of the centre, same time** ("option A" of the comparison figure), as an approximation for now; Danilo expects to need a better method later | Not the proposal, which was to trace the waves back: from the mean direction and the deep-water group speed of the peak period, a high wave is the cyclone's if up to 72 h before it was within 1000 km of the centre. F7. |
| Fixed thresholds in m/s and m | to ask | They come from Danilo or the operators. |
| SST reference period and warming trend | to ask | 1991–2020, trend kept; see F4. |

## Findings

### F1 — Much less to read and keep than estimated

| | Mother's estimate | Measured (sample of 24 times, projected) |
|---|---|---|
| Wind, 0.25° | 400 GB read, 55 GB kept | 123 GB, 7.1 GB |
| Waves | 300 GB, up to 10 GB | 222 GB, 2.7 GB |
| Sea temperature | 21 GB, a few GB | 15 GB, 1.1 GB |

Because the source already has the wind speed (no need for the two components), only the
blocks of rows of the region are requested, and the region is 20° N – 75° S,
100° W – 40° E. 94 % of the 6-hourly positions of the 6,789 cyclones in this repository's
site data are inside it. The arrows on the map come from the 0.7° store of CM-11.

### F2 — Waves: 0.5° loses nothing

In the public copy the odd rows and columns of the wave fields are interpolated from the
even ones, so 0.25° would only repeat information.

### F3 — How far from the centre the extremes are (preliminary)

Share of sea points beyond their own whole-year p95 (5 % expected by chance), by distance to
the centre; one field every two days, 1979–2020, centres of the 6,789 cyclones between
55–20° S and 65° W – 5° E:

| Distance (km) | 0–100 | 300–400 | 500–600 | 700–800 | 900–1000 | 1200–1300 |
|---|---|---|---|---|---|---|
| Wind | 5.9 % | 14.1 % | 10.6 % | 6.5 % | 4.2 % | 3.2 % |
| Waves, same time | 5.6 % | 8.8 % | 7.1 % | 5.3 % | 4.1 % | 3.6 % |
| Waves 24 h after the centre was there | 6.8 % | 7.1 % | 7.1 % | 6.7 % | 6.2 % | 5.1 % |

The wind signal is gone beyond about 800 km. For waves it is weaker and spreads with time.
Other cyclones are not removed, so the values far away include them. Useful precedent
(CM-08, IDEAS I-36): the track database takes its own maximum wind within 6° of the centre.

### F4 — The sharpness of ERA5's sea temperature changes over the years

ERA5 takes it from external analyses, and small-scale detail near the Brazil–Malvinas
confluence jumps in 1995, 2007/2008, 2013 and 2018/2019 (numbers in the catalogue's
`docs/ocean-fields.md`). Anomalies of small features are not comparable between periods; the
site must say so.

### F5 — p90 is not extreme offshore

Preliminary whole-year p90 / p95 / p99 of the wind (m/s): Santos basin 10.3 / 11.2 / 12.7;
Rio Grande do Sul shelf 11.8 / 13.1 / 15.7; open ocean at 40° S 30° W about 14 / 15.5 / 18.
Percentiles alone would call 10 m/s "rare", so fixed thresholds are needed beside them.

### F6 — Published wind maximum of every cyclone (from CM-08, not used yet)

The `wind10` column of the track database is one hourly value per position, within 6° of the
centre. It can check the passage view (T6); it does not replace the field.

### F7 — Rules for the waves compared (8 cyclones of 2009, preliminary thresholds)

Sea points (0.5°) with waves beyond p95 attributed to the cyclone, by rule: same time within
1000 km / within 1000 km up to 48 h later / traced back up to 72 h.

| Cyclone | Same time | 48 h | Traced |
|---|---|---|---|
| 20091085 | 1930 | 1987 | 2154 |
| 20090774 | 3064 | 3942 | 8241 |
| 20090588 | 1796 | 2562 | 3089 |
| 20091031 | 2064 | 2130 | 3978 |
| 20091007 | 780 | 1527 | 2236 |
| 20090910 | 1628 | 1869 | 5320 |
| 20091145 | 899 | 991 | 1048 |
| 20090012 | 1229 | 1278 | 1403 |

Limits of tracing: peak period and mean direction describe the whole sea, not one wave train;
land in the way is not checked; other cyclones are not removed (for 20090910 a patch near
South Africa may be another system's).

## Small decisions taken by the child (reversible)

- 2026-12-22: wind speed only, region and 0.5° waves as in F1 and F2; peak period and mean
  direction kept with the height.
- 2026-12-22: rarity shown as three bands (between p90 and p95, p95 to p99, beyond p99), so
  the suggestions of Danilo (p90) and of the mother (p90, p95, p99) are on the same map.
- 2026-12-22: region confirmed against Danilo's request (whole South Atlantic for wind and
  waves): it covers the basin from coast to coast.
- 2026-12-22: on the map, one field at a time; "what is rare" and "departure from normal" are
  a second button of the same layer, so no new layer names are needed.
- 2026-12-22: percentiles from all 6-hourly times of the catalogue's years.
