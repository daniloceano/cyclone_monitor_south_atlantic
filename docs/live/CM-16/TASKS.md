# CM-16 — Credit, texts and animation

Opened 2026-12-24 at Danilo's request ([DECISIONS.md](../DECISIONS.md)). **Closed 2026-12-28** ([HANDOFF.md](HANDOFF.md)). Child conversation. Rules:
[AGENTS.md](../../../AGENTS.md). Swell is not needed and was not contacted.

| Task | State | Notes |
|---|---|---|
| T1 — Credit of the track database in About | done 2026-12-24 | PR [#40](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/40). Entry `catalogue` of `sources.json`; see F1 |
| T2 — "Diagrama de fase" instead of "espaço de fase" | done 2026-12-24 | PR #40; no Portuguese text of the site keeps the old term. English stays "Cyclone Phase Space" |
| T3 — Methods in About open and close | done 2026-12-24 | PR #40; same component as the data groups |
| T4 — Play follows the track, the satellite images or the ERA5 fields | done 2026-12-24 | PR #40; `site/src/lib/playback.ts`; see F2 |
| T5 — First step of the play centred (IDEAS I-39) | done 2026-12-24 | PR #40; the zoom to the first image left room for the satellite card, half of which is the 135 px |
| T6 — Publication on MASTER and Danilo's acceptance | done: published 2026-12-24, 19:54 BRT; accepted by Danilo 2026-12-28 | [MANDATE-01.md](MANDATE-01.md), [PUBLISH_MASTER.md](PUBLISH_MASTER.md); every live check passed |

Black and white satellite and the removal of true colour are CM-10's; more frequent images are IDEAS I-41.

## Findings

- **F1 — How the database is cited.** As in `gramcianinov_tracks_update` of the catalogue repository: "Updated ERA5
  extratropical cyclone tracks, South Atlantic (ExSAt), Gramcianinov et al.", author Gramcianinov, Carolina B., no year
  and no DOI, because it is not published yet. The published version (Mendeley Data V4, 10.17632/kwcvfr52hp.4) stays in
  the line below it. When the Zenodo deposit is out: add DOI, year and the full author list to the registry.
- **F2 — Times available.** Catalogue: satellite at 00 and 12 UTC (true colour at 12 UTC only), ERA5 every 6 h. Gallery:
  every 6 h for Catarina and Anita, every 12 h for the other 17; one image of Raoni is missing. The site reads the
  times from the data indexes, so none of these intervals is fixed in the code.

## Small decisions taken by the child (reversible)

- The play still opens on the track (every 3 h); satellite and ERA5 are chosen by the reader. Choosing one shows its layer.
- A cyclone without images or fields is played along its track, and the choice appears as "sem dados".
- The catalogue repository is no longer named as a source; About links to it as "código de seleção do monitor". Its own
  `CITATION.cff` (author of the software: Danilo) was not changed.

## Checks

Type check, lint, static build, smoke test 10/10, headless Chromium at desktop and phone size. The satellite and ERA5 data
of the catalogue are not in the repository: for a catalogue cyclone the choices were tested with **test files** in the real
formats; the gallery was tested with its real files. Not checked: Safari, Firefox, real phones.
