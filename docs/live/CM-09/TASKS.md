# CM-09 — Visual adjustments

Opened 2026-12-18 with Danilo's authorisation (see [DECISIONS.md](../DECISIONS.md)), no
interview: the list below is the approved scope. Runs in parallel with CM-05 and is
published on MASTER together with it (by CM-05, at the end). Rules: [AGENTS.md](../../../AGENTS.md).

Out of scope: data, science, pipeline, satellite, phases (CM-05), LEC, CPS. Anything new
goes to [IDEAS.md](../IDEAS.md). Site data format and
`scripts/build_site_data_from_catalogue.py` are not touched (CM-05 builds on them).

## Danilo's list (2026-12-18)

1. Discrete (banded) colour scales on the map and in the legends.
2. Legend: unit next to the legend title; the legend must not cover the "Leaflet" /
   OpenStreetMap attribution.
3. Wind: the colour map of the cyclone report (`daniloceano/relatorio_ciclones_irb`), the
   same as the number-of-hits figure.
4. Vorticity: Crameri's "capaz", reversed — no such map exists; most likely **lapaz**
   — **confirmed by Danilo (decision card, 2026-12-18): lapaz, reversed.**
5. About: data sources become collapsible menus (drop-downs), keeping all content and citations.

## Decisions taken by the child (small and reversible)

| # | Decision | Why |
|---|---|---|
| D1 | Track colours use 7 bands from the quantiles already in `summary.json` (`display_variables[v].quantile_thresholds`): gray below p10, then p10–p25, p25–p50, p50–p75, p75–p90, p90–p95, ≥p95. | The intensity filter reads the same object, so colour and filter keep describing the same thing; no data change. |
| D2 | Wind palette = `EXTREMES_COLORS` from `relatorio_ciclones_irb/scripts/comum/figure_style.py` (9 colours, `#ffeda0` … `#4a0066`; "every wind speed or number-of-hits figure", Danilo's decision of 2026-11-13 in that repository). For the 6 track bands the 9 colours are sampled evenly, as that repository does for discrete maps (`gev_niveis_retorno`). | Same colours as the hits figure. |
| D3 | Wind quadrant markers: 9 equal bands from 0 with a whole-number step `ceil(scale max / 9)` m s⁻¹, one palette colour per band. | Uses the 9 report colours exactly; round band edges in the legend. |
| D4 | Vorticity palette = Crameri *lapaz*, reversed (light = weak, dark blue = strong), Scientific Colour Maps v9.0 (DOI 10.5281/zenodo.1243862, MIT licence), values taken from the `cmcrameri` 2.0.2 package (`cmaps/lapaz.txt`). Sampled between 15 % and 100 % of the reversed map so the weakest band is not almost white on the base map. | The stored vorticity is a magnitude, positive for Southern Hemisphere cyclones (AGENTS.md § 5); only the colour direction changes, units and sign untouched. |

## Tasks

| Task | Date | Result |
|---|---|---|
| T1 — Opening | 2026-12-18 | Atlas `active` (checked with the Atlas Vivo reader: valid, no warnings), front folder, queue line. |
| T2 — Colour scales, legends, About drop-downs | 2026-12-18 | PR [#20](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/20) merged (`a975722`). Tracks in 7 bands (D1); wind palette from the cyclone report (D2, D3); vorticity lapaz reversed (D4); legends with the unit next to the title, rendered as Leaflet controls so they stack above the Leaflet / OpenStreetMap attribution; About source groups as native `<details>` drop-downs (all text and citations kept), Crameri (2018, 2020) in References. Checks: `tsc`, lint, static build with `/monitor`, smoke 5/5, CI `site` green; screenshots in headless Chromium (map with vorticity and 10 m wind, wind quadrant overlay, track panel scale, About). No data, `scripts/` or loaders touched. Not published (CM-05 publishes both together). |

| T3 — Acceptance and handoff | 2026-12-18 | Danilo accepted the preview ("aceito"). [HANDOFF.md](HANDOFF.md); Atlas `done`; CM-05 told it can publish with the adjustments. |
