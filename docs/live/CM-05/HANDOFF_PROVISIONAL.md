# CM-05 — Provisional handoff (front still open)

Child conversation, 2026-12-18. **Not a closing handoff:** the front stays `waiting` in
the Atlas file until the satellite run ends, the Mac preview is accepted by Danilo and
the site is published on MASTER. Written at Danilo's request so the mother can open
visual adjustments in parallel.

## Done

- **Interview** (Danilo, 2026-12-17/18): GOES-16 for 2018–2020 + GridSat-B1 (IR, water
  vapour) for 1980–2017; one image every 12 h (00, 12 UTC), true colour only at 12 UTC;
  only the new phases on the site; CycloPhaser `params-track` run as version 2.1.3 reads
  it (`use_filter` = `auto`). See `DECISIONS.md`.
- **Life cycle:** CycloPhaser 2.1.3 for all 25,508 catalogue tracks (2,468,485 points,
  0 failures), results in the catalogue's `docs/phases.md`. Catalogue PRs #3, #4, #6, #7.
- **Satellite:** code, provenance (GOES-16 NODD terms; GridSat-B1 DOI 10.7289/V59P2ZKR),
  sample checked; images downloaded on Swell directly with partial reads (the download
  machine route was dropped: it needs a new two-factor login). Catalogue PR #5; site
  registry PR #18.
- **Site** (merged, not published): phases from the catalogue for every cyclone; satellite
  viewer in the cyclone panel (Infrared / Water vapour / True colour, synced with the
  timeline, colour bar by value). Site PRs #17, #19.

## Running / left

- Full satellite run on Swell (`tmux cm05sat`, ~390,000 images, ~7 GB); expected end
  2026-12-19 ~13–16 UTC.
- [MANDATE-03.md](MANDATE-03.md): site data on Swell, copy to the Mac in two steps
  (Swell → Mac ~30 kB/s per connection is the bottleneck), local preview, screenshots.
- Then: Danilo's visual acceptance, publication on MASTER (needs a check of free space
  there, ~7 GB more), closing handoff.
- Small pending item from CM-04 not done here: Zenodo DOI of the updated Gramcianinov
  database (waiting for the link).

## For parallel visual work

CM-05 changed `site/src/components/TrackDetailPanel.tsx`, `SatelliteViewer.tsx`,
`site/src/app/about/page.tsx`, `site/src/types/cyclone.ts`, `site/src/lib/dataLoader.ts`
and `scripts/build_site_data_from_catalogue.py`, all merged on `main`. Visual work should
start from current `main`; the next site data build (mandate 03) needs those files to
keep reading `catalogue_phases.parquet` and `satellite/`.

## Lessons

- The MASTER entry point's menu is not a shell: an agent must not browse it (a stray
  keystroke opened "change password"; nothing changed).
- Swell reaches NOAA archives at ~1.6–1.7 MB/s per connection; HTTP range reads cut the
  download by 10–70×.
