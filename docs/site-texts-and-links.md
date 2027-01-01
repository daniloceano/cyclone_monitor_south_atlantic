# Site texts and languages

The site is in Portuguese and English (front CM-12).

- **Where texts live:** `site/src/i18n/en/` and `site/src/i18n/pt/`. `ui.tsx` holds the interface,
  `about.tsx` the About page, `methods.tsx` its choices and newer methods, `analysis.tsx` the maps and statistics page. Components hold no visible text: they read it with `useI18n()`
  (`t` = interface texts, `m` = every group, `f` = number, date and coordinate formatters).
- **English defines the shape.** `pt` is typed after `en`, so a missing translation fails the
  type check (`npx tsc --noEmit`, also run by `next build`).
- **Which language opens:** `lang` in the address, then the reader's last choice (localStorage),
  then the browser's language (Portuguese for any `pt-*`, English otherwise). The static HTML is
  in English.
- **Numbers and dates** follow the language (decimal comma in Portuguese). Dates are always UTC;
  stored times carry no zone and are read as UTC whatever the reader's time zone.
- **Names that come from data files** (regions, CPS groups, satellite legends) stay in English in
  the data; the Portuguese names are in `ui.data` and unknown names show as stored.
- **Scientific content changes in both languages together.** Bibliographic data is not translated.

## Direct link

The address holds what is on screen: cyclone, time, layers, filters, search and language. The keys
are listed at the top of `site/src/lib/viewLink.ts`; defaults are left out. Everything is in the
query string, so the static export needs no server rule. Changing the meaning of a key breaks links
already shared: add a new key instead.

The maps and statistics page (`/analysis/`) uses the same keys for the filters, plus its own, listed in
`site/src/lib/analysisLink.ts`. Without `r` it shows every cyclone.

## Maps and statistics

Front CM-13, `site/src/app/analysis/`. The page reads the summary and one compact file, `site/public/analysis/tracks.bin.gz`
(every cyclone, one position every 3 h), and computes everything in the browser (`site/src/lib/analysis.ts`; the counting
rules are at its top and are tested by `npm run test:analysis`). **The file belongs to one set of site data:** when the
catalogue or the site data change, run

`python3 scripts/build_analysis.py --data-dir <site data folder>`, then `python3 scripts/build_analysis_fields.py` (measure, pack); `python3 scripts/build_climate_modes.py` for El Niño and SAM

CPS and explosive cyclones are left out of its filters until their statistics exist (second step of the front).
Downloads (`site/src/lib/download.ts`) start with the citations and licences of `sources.json` and fail without them.

## Play of the life cycle

`site/src/components/LifeCyclePlayer.tsx` moves the selected time (3, 6 or 12 h of life per second). The
reader chooses which times it stops at (front CM-16, `site/src/lib/playback.ts`): the **track** (every 3 h;
in the gallery, every published position), the **satellite** images of the product on screen, or the
**ERA5** fields. The times and the interval written beside each choice come from the indexes of the data,
so more frequent images need no change of code. A choice without data is disabled and the track is
followed instead. Choosing satellite or ERA5 also shows that layer.
A step waits for the satellite image and the ERA5 field on screen, for at most
4 s, so downloads never pile up.

## Search by date and place

`site/src/lib/search.ts`. A cyclone matches when it was active in the dates **and** its centre passed
within the chosen distance of the place at some point of its life. The interface states this rule.

## Phones and projectors

Below 768 px the map stays on top and the panel scrolls under it; map cards start closed. The **A+**
button enlarges every text around the map (class `ui-scale`), not the map itself.

## Gallery of notable cyclones

Named cyclones with published positions (`data/notable/`, built by
`scripts/build_notable_cases.py`; sources `notable_*` in `data/metadata/sources.json`). It is a
separate set: never link a case to a catalogue ID without evidence. Positions, winds and classes are
shown as published, joined by a dashed line with nothing interpolated. The button to the catalogue
only fills the search by date and place.

Satellite images and ERA5 fields are shown at the published times, centred on the published positions.
`scripts/build_notable_layers.py` makes them in `site/public/notable/{satellite,era5}/` with the code and
formats of the catalogue repository (CM-05, CM-10, CM-11). The gallery has its own ERA5 files at 0.25°
(the rest of the site uses the 0.7° store). ERA5 still shows Catarina much weaker than published
(2004-03-27 18 UTC: about 1007 hPa against 972 hPa); `build_notable_layers.py compare` prints the
comparison for every case.

The phase space (CPS, front CM-07) is computed by us from ERA5 (`data/notable/cps_3hourly.csv` →
`scripts/build_notable_cps.py` → `site/public/notable/cps.json`, source `cps_notable`). It sits beside the
published class in the table and in its own diagram; neither replaces the other, and the case gets no type.
Hollow points of the diagram are at positions interpolated between two published ones.

Case texts are in `site/src/i18n/{en,pt}/cases.tsx`.
To add a case: register the source first, then add its rows, its texts in both languages, and run
`build_notable_cases.py` and `build_notable_layers.py`. Its CPS comes from `scripts/cps/notable_series.py` of
the catalogue repository, then `build_notable_cps.py`.

## "What am I seeing?"

`site/src/i18n/{en,pt}/explain.tsx`: simple explanations for readers with no training in meteorology,
shown closed beside each chart and layer by `components/Explain.tsx`. They must respect the
scientific rules of `AGENTS.md` (state at one time is not the class of the cyclone; vorticity is
not wind speed). Changes of content are reviewed by Danilo.
