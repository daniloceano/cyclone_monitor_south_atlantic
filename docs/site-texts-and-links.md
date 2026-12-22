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
