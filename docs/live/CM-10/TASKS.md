# CM-10 — Satellite as data

Opened 2026-12-21 with Danilo's authorisation ([DECISIONS.md](../DECISIONS.md)); opening
prompt from the mother conversation. Rules: [AGENTS.md](../../../AGENTS.md) (autonomy rule
of 2026-12-15). No interview: nothing scientific or of taste needed Danilo before the
visual acceptance.

**Goal:** store the measured brightness temperature of the infrared and water-vapour
crops (not coloured images) and colour it in the browser: colour maps can change, the
value under the cursor is shown, the legend is exact, files stay small. True colour
stays an image.

**Out of scope:** ERA5 on demand (IDEAS I-21, its own front), LEC (CM-06), CPS (CM-07),
explosive cyclones (CM-08), I-19 and I-20. Deleting the CM-05 coloured images (MASTER and
Swell) needs Danilo's explicit ok after the acceptance.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Format: propose, measure on a sample, document | done 2026-12-21 | See F1. Catalogue PR [#8](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/8), `docs/satellite.md` § "Values instead of colours". |
| T2 — Conversion code in the catalogue (run, check, verify) | done 2026-12-21 | Same PR (merged); tested end to end in the cloud on 2 real cyclones (`check` and `verify` pass, max error 0.3248 K). |
| T3 — Site: viewer reads values, colours in the browser, colour-map choice, value under the cursor, legend in °C | done 2026-12-21 | Site PR [#25](https://github.com/daniloceano/cyclone_monitor_south_atlantic/pull/25), merged after CI, lint, static build, smoke 6/6 and a look in headless Chromium with 20 real crops ([screens/](screens/)). Falls back to the CM-05 WebP while a build has no values. Coastlines (Natural Earth 1:50m) and 10° grid drawn over the values as in CM-05. |
| T4 — Mandate 01 (Swell): full conversion, checks, site data build, Mac preview | Part A done 2026-12-21; full run in progress | [MANDATE-01.md](MANDATE-01.md): Part A (sample, gate, start the ~1-day run), Part B (checks, site data, partial Mac preview — the Mac disk is nearly full). Part A ([RUN_01_REPORT.md](RUN_01_REPORT.md)): tests pass, sample verify 0.3248 K, projection 20.0 GB, run started 18:33 UTC in tmux `cm10val` with 3 workers (CM-06 active); end expected 2026-12-22 (upper bound 2026-12-24). |
| T5 — Danilo's visual acceptance, then mandate 02: publish on MASTER (space checked first) | to do | |
| T6 — After acceptance: Danilo decides on removing the old `ir`/`wv` WebP images (MASTER, Swell) | to do | Inventory first. |
| T7 — I-18 (WebP `Content-Type`, IT request) | recorded | Stays Danilo's call; true colour remains WebP. |

## Findings

### F1 — Format (2026-12-21)

- **Reference checked:** polarwx.com/tropical stores each storm-centred GOES frame as a raw
  8-bit grid (byte 0 = no data, `T = vmin + (b − 1)(vmax − vmin)/254`, IR −110 to +55 °C),
  gzip-compressed, inflated in the browser and coloured with a lookup table.
- **Chosen:** the same scheme, one `.u8.gz` per crop, same 512 × 512 crop as CM-05, −110 to
  +55 °C for both `ir` and `wv` (step 0.65 K, error ≤ 0.33 K). Encoding also written in
  `satellite/legend.json`.
- **Sample** (26 real crops read from the NOAA archives in the cloud): 58–124 kB per crop
  against 14–26 kB for the coloured WebP; **projection ≈ 26 GB** for the whole catalogue
  (CM-05 `ir` + `wv`: 6.8 GB). MASTER had 1.2 TB free on 2026-12-21 (CM-05 publication);
  Swell `/home` had ~880 GB free on 2026-12-18.
- **Not chosen:** lossless PNG/WebP (10–35 % smaller) because reading values back from an
  image goes through a canvas, which Brave, Firefox with fingerprinting resistance and
  Safari private browsing deliberately add noise to; 16 bits (2–4× larger); 256 × 256
  (CM-05 size, but less detail than today's images).
- **No reuse of the CM-05 images as data:** they are lossy, coloured with a stepped table
  and carry coastlines and grid lines, so values cannot be recovered from them. The
  conversion re-reads the archives (≈ 0.34 TB read and discarded, ≈ 1 day on Swell, as in
  CM-05), using the GOES scan recorded in the CM-05 index.

## Small decisions taken by the child (reversible)

- 2026-12-21: format above; 512 × 512 kept; GOES values = 2 × 2 mean of the 1024 nearest
  samples (as the CM-05 colours), GridSat = nearest grid point.
- 2026-12-21: the per-year satellite index the site already reads stays the "index per
  cyclone" (one fetch per year, no 25,000 extra files).
- 2026-12-21: site unit stays °C (as today); the value readout also shows K.
