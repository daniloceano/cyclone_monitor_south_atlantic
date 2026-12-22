# Site texts and languages

The site is in Portuguese and English (front CM-12).

- **Where texts live:** `site/src/i18n/en/` and `site/src/i18n/pt/`. `ui.tsx` holds the interface,
  `about.tsx` the About page. Components hold no visible text: they read it with `useI18n()`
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

## Play of the life cycle

`site/src/components/LifeCyclePlayer.tsx` moves the selected time in 3-hour stops (3, 6 or 12 h of
life per second). A step waits for the satellite image and the ERA5 field on screen, for at most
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
formats of the catalogue repository (CM-05, CM-10, CM-11). The main ERA5 store covers the whole region
in the catalogue period, so the 13 cases inside it use that store; only the 6 later ones have their own
files. At ~0.7° ERA5 shows small systems much weaker than published (Catarina, 2004-03-27 06 UTC: about
1007 hPa against 974 hPa).

 Case texts are in `site/src/i18n/{en,pt}/cases.tsx`.
To add a case: register the source first, then add its rows, its texts in both languages, and run
`build_notable_cases.py` and `build_notable_layers.py`.

## "What am I seeing?"

`site/src/i18n/{en,pt}/explain.tsx`: simple explanations for readers with no training in meteorology,
shown closed beside each chart and layer by `components/Explain.tsx`. They must respect the
scientific rules of `AGENTS.md` (state at one time is not the class of the cyclone; vorticity is
not wind speed). Changes of content are reviewed by Danilo.
