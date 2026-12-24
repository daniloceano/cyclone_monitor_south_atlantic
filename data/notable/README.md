# Notable cyclones (gallery)

Positions of named South Atlantic cyclones, transcribed from public sources, for the
site's gallery (front CM-12). **A separate set from the cyclone catalogue:** no case is
linked to a catalogue ID, and none should be without evidence.

| File | Content |
|---|---|
| `cases.json` | One entry per case: name, year, source (key in `data/metadata/sources.json`), document URL, table and page |
| `cps_3hourly.csv` | Cyclone Phase Space computed from ERA5 every 3 h (front CM-07, source `cps_notable`); **positions between published times are interpolated**. `scripts/build_notable_cps.py` writes `site/public/notable/cps.json` |
| `positions.csv` | One row per published position: time (UTC), latitude, longitude, class, the source's own class, wind (kt), central pressure (hPa) |

`python scripts/build_notable_cases.py` checks both and writes `site/public/notable/cases.json`.

Rules:

- Values of `positions.csv` are as published. No interpolation; an empty pressure means the source gives none;
  `25/30` is a range given by the source. The sources do not state a common averaging period for the wind.
- `class_original` keeps the source's wording. `class` is a code: `EX` extratropical, `HY`
  hybrid (Catarina's table), `SD`/`SS` subtropical depression/storm, `TD`/`TS` tropical
  depression/storm, `H1`/`H2` hurricane category, `UN` not classified (IBTrACS gives
  Anita as nature `DS`, status `LO`).
- The Navy tables cover the period in which the Navy classified the system, not its whole life.

Checked on 2026-12-22 against the documents: the 17 Navy tables and McTaggart-Cowan et al.
(2006), Table 1, value by value. Anita was read from the IBTrACS file accessed on 2026-09-14
and not read again.
