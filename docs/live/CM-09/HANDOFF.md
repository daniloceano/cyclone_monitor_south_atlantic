# CM-09 — Visual adjustments: handoff

Child conversation, 2026-12-18. Status: **closed 2026-12-18**, preview accepted by Danilo
("aceito", thread, 2026-12-18). **Not yet published:** CM-05 publishes it on MASTER together
with its own work (single publication, decided 2026-12-18).

## What the front delivered

All on `main` through PR [#20](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/20)
(squash `a975722`). Site code only; no data, `scripts/`, loaders, types or satellite changed.

1. **Banded colour scales.** Tracks in 7 bands from `summary.json`
   `display_variables[v].quantile_thresholds` (gray < p10, then p10/p25/p50/p75/p90/p95), the
   same object the intensity filter reads. Wind quadrant markers in 9 bands of
   `ceil(scale max / 9)` m s⁻¹.
2. **Legends** with the unit next to the title, rendered as Leaflet controls
   (`MapControl`, `BandLegend`) so they stack above the Leaflet / OpenStreetMap attribution.
3. **Wind palette** = `EXTREMES_COLORS` of `daniloceano/relatorio_ciclones_irb`
   (`scripts/comum/figure_style.py`; wind speed and number-of-hits figures).
4. **Vorticity palette** = Crameri *lapaz*, reversed (confirmed by Danilo, 2026-12-18),
   Scientific Colour Maps v9.0, doi:10.5281/zenodo.1243862, MIT; colour direction only, values,
   unit and sign untouched. Crameri (2018, 2020) cited in the About References.
5. **About**: each data-source group is a native `<details>` drop-down; all text and
   citations kept.

Details and the child's small decisions (D1–D4): [TASKS.md](TASKS.md). Code entry point:
`site/src/lib/colors.ts`.

## For CM-05 (publication)

Build from current `main`; the adjustments come with it. Nothing else is needed from CM-09.
After publishing, a quick look on MASTER at: map legend above the attribution, wind quadrant
legend, About drop-downs.

## Lessons

- A legend drawn as a free-floating `leaflet-bottom` div covers the attribution; a real
  `L.Control` is stacked by Leaflet and does not.
- There is no "capaz" in Crameri's collection; ask before guessing a palette name.

## Left open

Nothing.
