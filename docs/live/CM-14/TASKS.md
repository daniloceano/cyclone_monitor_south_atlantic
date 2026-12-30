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
| T3 — Decisions with Danilo | done 2026-12-22 | See below. |
| T4 — Run on Swell | **done 2026-12-29, the three stores**: **wind done and checked** (Part B, [report](RUN_01_REPORT.md); percentiles in [climatology/wind025/](climatology/wind025/)); **sea temperature done and checked** (climatology 1991–2020 on Swell; caveat on 55 points beside the Antarctic Peninsula in the report); **waves done and checked** 2026-12-29: 61,392 of 61,392 times, the 5,228 lost in the outage included (percentiles in [climatology/waves/](climatology/waves/)). Condition 1 of mandate 02 is met | [MANDATE-01.md](MANDATE-01.md). Part A stopped at its gates ([report](RUN_01_REPORT.md)). Decided with Danilo: waves and sea temperature with 2 connections, up to about 70 h (Part A2); wind from the ERA5 files already on Swell, catalogue PR [#22](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/22) (Part A3). It does not depend on T3: the fields and both kinds of percentile are produced in any case. |
| T5 — Site layers (wind, waves, sea temperature) and texts in both languages | prototype done 2026-12-22 | Site PR [#35](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/35), merged on 2026-12-29 as `308a687`. Not live: without the data the site does not show the new control. Seen with real 2009 fields and preliminary climatologies. |
| T6 — Passage of the cyclone (strongest value and duration at each place) | wind and waves done 2026-12-22 (PR #35) | The browser computes it from the same files, so nothing more is stored. Equal at every grid point to an independent Python calculation (wind: 20090012; waves: the eight cyclones of F7). The same rules in Python for the whole catalogue, for CM-13: catalogue PR [#21](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/21) (`passage` command), equal to the site's code at every point on those cyclones; it runs in Part B of the mandate. |
| Method note for the "Methods" page (I-34) | draft 2026-12-22 | [METHODS.md](METHODS.md), Portuguese and English. |
| T6b — Take off the map the points of maximum wind by quadrant, with the box and the dividing lines (Danilo, 2026-12-29) | done 2026-12-29, merged with PR #35, not live yet | Points, box, lines and their legend are gone; the selected time keeps its own mark. **To ask Danilo at the preview:** should the panel's numbers by quadrant go too? The panel's numbers (10 m and 100 m, maximum and p99) and the filter by wind stay. Adjust the texts that describe the points, in both languages. |
| T6c — Wind of the cyclones only at 10 m, for every cyclone, from `wind10` of the track database; 100 m off the site (Danilo, 2026-12-29) | code merged 2026-12-29, site PR #43; data come with mandate 02 | Filter, colour of the tracks, series, panel, basin filter by the place of the maximum wind, About, sources and explanations. The per-quadrant numbers of the previous data leave with the 100 m wind (mother's reading, to be shown in the preview): the reason to keep them was the 100 m. State the limits (6° radius, points lower than ERA5). Try to find the cause of the 7 of 300 low points (CM-08 run 01). The build comes with mandate 02, so no extra connection to Swell. Done in the code: hourly chart, place and distance of the wind in the panel; colours, intensity and basin filters; old links with 100 m open the 10 m wind. The value has its own field name, so data without it show no wind and the two are never mixed: **this code must be published together with data built from it.** Tested on a synthetic 2009 catalogue only. The 7 low points need rows that are on Swell: step 10 of mandate 02. |
| T6d — One window for satellite and ERA5, at the left; previous and next ERA5 time; side menu that hides (Danilo, 2026-12-29) | done 2026-12-29, to be published with this front | One window "Satellite and ERA5": a checkbox shows each layer, dropdowns choose what is shown. Wind at 0.25°, waves and sea temperature are ERA5 too, so they are in the same dropdown (child's reading). Comparison with the usual and passage became options of a second dropdown. Arrows go to the previous and next time that exists in the layer, as for the images. The side menu slides out from tablets up. The rarity options and legend now name p90, p95 and p99. **No land mask in the wind:** the data exist over the continent, and colours start at 10 m/s (Surface) and 8 m/s (0.25°); in 61 times of 2009 only 2 % of the land points of South America reached 8 m/s, against 54 % of the sea south of 20° S. Danilo: keep the colours as they are. |
| T6e — Danilo's four changes after the preview (2026-12-30): opacity 100%, jet colours of Alicia Bentley's maps, extremes apart from wind and waves with a chosen definition, side menu widened by dragging | done 2026-12-30, not live | The hours of the passage were compared with an independent Python calculation for eight definitions (5 of wind, 3 of waves) in 20090012 and 20090910: equal at every grid point. **Jet colours:** her site could not be read from the cloud; the seven colours and levels (40 to 100 m/s and more) are those that two public map codes use for the upper-level jet, and that they are hers is the child's knowledge, to be confirmed by Danilo's eye. The Python `passage` of the catalogue (CM-13) still counts only p95 and the fixed limits, whole year. Links use `era=windx`/`wavesx`, `em`, `ed`, `el`; the links of the first preview with `em=compared`, `month` or `limits` open the plain value. |
| T7 — Visual acceptance and publication | **preview ready 2026-12-30** on the Mac (`http://localhost:8767/monitor/`), waiting for Danilo's visual acceptance; not published ([run 02](RUN_02_REPORT.md)); publication written in [MANDATE-03.md](MANDATE-03.md), **not authorised yet**. The first preview lacks T6e and PR #46 (text on the wind east of Greenwich, first number of the colour scale) | Preview: [MANDATE-02.md](MANDATE-02.md), written 2026-12-24, starts only when its conditions are met. Only wind, waves and sea temperature: CM-07 and CM-08 go live before, without waiting for Swell (Danilo, 2026-12-24). After the data of CM-10 and CM-11 are live and accepted. |

**Waves on 2026-12-28 ([check](../SWELL_CHECK_2026-12-28.md), 17:22 UTC):** the run went through the outage by itself; 23,772 of 61,392 times
done, 5,228 failed, 32,392 left. The run's own projection (2027-01-03) divides by the whole time since the start,
the days without network included. At the speed before the outage (20,000 times in 11.6 h) the rest takes about 19 h and the
failed times about 3 h: **about the evening of 2026-12-29 in UTC, if that speed holds**; it was not measured after the
network came back. Next: [MANDATE-01.md](MANDATE-01.md), Part A4, when the mother says so.

## Decisions with Danilo (one at a time)

| Topic | State | Child's proposal |
|---|---|---|
| Percentiles of wind and waves: whole year or by month | **decided 2026-12-22: both, by a button**; whole year is the default | Done in site PR #35. |
| Rule that says which wind is the cyclone's | **decided 2026-12-22: as proposed** | Up to 1000 km from the centre; where two cyclones overlap, the nearest one. It holds about 98 % of the p95 excess of F3 above its far-away level, against about 74 % for 6° (667 km). |
| Rule for waves | **decided 2026-12-22: trace the waves back**, as an approximation for now; Danilo expects to need a better method later (IDEAS I-38) | From the mean direction and the deep-water group speed of the peak period, a wave beyond p95 is the cyclone's if up to 72 h before it was within 1000 km of the centre. F7. As with the wind, the nearest cyclone wins; on the eight cyclones of F7 this changed no point and at most 11 point-times. |
| Fixed thresholds in m/s and m | **decided 2026-12-22: as proposed** (site PR #35) | Danilo recalled about 15.6, 20 and 25 m/s for wind and the Navy's 2.5 m for storm surf, and asked for research (F8). Proposed: wind 14.4, 17.5, 20 and 25 m/s; waves 2.5, 3, 3.5 and 4 m. |
| SST reference period and warming trend | **decided 2026-12-22: as proposed** | 1991–2020, trend kept; see F4. |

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

### F8 — Fixed limits found in public sources (consulted 2026-12-22)

| Limit | What it is for | Source |
|---|---|---|
| Wind 27 kt (13.9 m/s), waves 2.7 m | transfer of people by vessel or basket at oil platforms | [NR-37](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/seguranca-e-saude-no-trabalho/ctpp-nrs/nr-37-atualizada-2023.pdf), 37.11 |
| Wind 28 kt (14.4 m/s), Hs 3 m | Navy bad weather warning, coastal areas | [NORMAM-701](https://assets.marinha.mil.br/sites/default/files/atos-normativos/dhn/normam/normam-701.pdf), 2.2 b |
| Wind 34 kt (17.5 m/s), Hs 4 m | the same, ocean areas | same |
| Hs 2.5 m reaching the coast from a favourable direction | Navy storm surf warning | same |
| Wind 20 m/s, Hs 3.5 m | upper limit for offloading to a shuttle tanker, adopted in a USP/Transpetro study | [Tannuri et al.](https://repositorio.usp.br/bitstreams/9861ae73-7d64-44fa-b40d-34365a23b7e8), citing Sphaier et al. (2009) |
| Wind 40 kt (20.6 m/s), Hs 4.5 m to connect; 50 kt (25.7 m/s), 5.5 m to load | shuttle tankers with bow loading, not Brazil | [TransNav](https://www.transnav.eu/html,1625.html) |

- 20 m/s has a direct source; 25 m/s is only close to the 50 kt above; none was found for 15.6 m/s.
- The Navy's [web page](https://www.marinha.mil.br/chm/node/70980) still gives 28 kt and 3 m
  without separating coast and ocean; the norm (2023 edition) separates them.
- Read through an automatic page reader, not in the original PDFs: check the wording before
  the site cites them. Current internal limits of Petrobras were not found.
- These are limits of specific operations and warnings, not a universal limit of danger. ERA5
  underestimates peaks and has no gusts, so a place below a limit on the map may have passed it.

### F9 — Final wind percentiles against the preliminary ones (2026-12-24)

[`climatology/wind025/`](climatology/wind025/), all 6-hourly times of 1979–2020. Over the
region, about 90 % of the whole-year values are within 0.1 m/s of the preliminary ones for p90
and p95, and within 0.2 m/s for p99 (largest difference 0.9 m/s), so the prototype's maps hold.
They replace the preliminary values of F5. p90 ≤ p95 ≤ p99 everywhere, no point without data.

**To look at again with the full catalogue.** F3, F7 and the checks of the passage used the
6,789 cyclones of the data in this repository; the published site and the passage made on Swell
use all 25,508. With more cyclones, the "nearest centre wins" rule takes more places from each
one, so F7's remark that it changes almost nothing holds only for the smaller set. The rule and
the code are the same in both places.

### F10 — Sea temperature too cold beside the Antarctic Peninsula (2026-12-24)

55 points (62–69.75° S, 58.25–72.25° W) have a 1991–2020 mean below the freezing point of sea
water (about −1.9 °C) at some time of the year, down to −3.45 °C. The daily fields have such values
too and the store equals the public copy ([report](RUN_01_REPORT.md)), so they appear to come from
the source. Kept as they are; the method note and the site's explanation say so.

### F11 — The three site fronts fit together (2026-12-24)

CM-07 (PR #34), CM-08 (PR #36) and CM-14 (PR #35) merged in that order in a throwaway copy:
conflicts only in the generated date of `data/SOURCES.md`, one list line of `scripts/README.md` and
one list of sources in the About page (keep both sides). Type check, lint and static build
pass, smoke test 10 of 10, with the data of this repository.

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
