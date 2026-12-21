# CM-05 — Life cycle (CycloPhaser) and satellite imagery: handoff

Child conversation, 2026-12-21. Status: **closed (2026-12-21): published on MASTER together with
CM-09 and accepted by Danilo** ("Está tudo certo"; after the mandate 05 republish: "Tudo
certo agora!"). Last-minute additions, republished code-only the same day: Clear no longer
blocks map clicks (PR #23) and ‹ / › in the satellite control re-centre the map (PR #24);
Mac copies of the site data deleted with Danilo's agreement ([PUBLISH_MASTER.md](PUBLISH_MASTER.md)).

## What the front delivered

1. **Life cycle for every cyclone.** CycloPhaser 2.1.3 with the calibration preset
   `params-track` (copied verbatim, sha256 recorded), run as 2.1.3 reads it (`use_filter`
   = `auto`, Danilo 2026-12-18), on `-vor42` (stored magnitude, Southern Hemisphere sign
   handled). 25,508 tracks, 2,468,485 points, 0 failures. Catalogue `docs/phases.md`;
   catalogue PRs #3, #4, #6, #7. The site shows only these phases (old ones set aside,
   Danilo 2026-12-17).
2. **Satellite imagery.** GOES-16 ABI (enhanced IR, water vapour, true colour at 12 UTC)
   for 2018–2020 and GridSat-B1 (IR, water vapour) for 1980–2017; one image every 12 h
   (00, 12 UTC), 30°×30° centred on the cyclone, same colour tables for both eras.
   372,268 images (6.91 GB) made on Swell from HTTP partial reads (0.34 TB read, nothing
   raw stored), 22.9 h, 0 failed times; non-`ok` crops carry a reason (`outside_disk`,
   `missing_scan`, `missing_file`, `not_in_file`, `no_data`). Provenance in both registries
   (NOAA NODD terms; GridSat DOI 10.7289/V59P2ZKR; `sat_goes` MIT credited). Catalogue
   PR #5; site PRs #18, #22.
3. **Site.** Phases for all; satellite image laid on the map at the cyclone position
   (re-projected to Mercator in the browser), stars on the track at image times, control
   with product, ‹ ›, colour bar, opacity, hide, zoom. Site PRs #17, #19, #21.
4. **Published on MASTER** with CM-09 (mandate 04, [PUBLISH_MASTER.md](PUBLISH_MASTER.md)):
   commit `8d7d542`, 372,403 data files checked against the manifest, `.prev` rollback copy
   (CM-04 version) kept.

Reports: RUN_01, RUN_02, BUILD_03, PUBLISH_MASTER. Decisions: `DECISIONS.md`
(2026-12-17, 2026-12-18).

## What did not work / lessons

- The download machine route was dropped: it needs a new two-factor login, which agents
  must not do; Swell reaches NOAA archives directly (~1.7 MB/s per connection), and partial
  reads made the volume small.
- The MASTER entry point's menu is not a shell: never browse it (a stray keystroke opened
  "change password"; nothing changed).
- Swell → Mac → MASTER was fast this time (~5–6 MB/s with parallel pieces), unlike CM-04.
- The preset's sections and `use_filter: true` meaning differ between CycloPhaser versions;
  both are recorded.

## Left open (for the queue)

- Zenodo DOI of the updated Gramcianinov database (from CM-04; waiting for the link).
- IDEAS I-18 (WebP `Content-Type` on MASTER, IT), I-19 (image at the intensity peak),
  I-20 (satellite outside GOES-16's disk and for 1979).
- Mac disk at 94 %: `~/cm05_site_data/2026-12-20-cm05/` and the preview folder (~8.4 GB
  together) can go; the data also live on Swell and MASTER. Danilo decides.
