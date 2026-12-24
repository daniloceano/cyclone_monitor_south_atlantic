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
| T4 — Mandate 01 (Swell): full conversion, checks, site data build, Mac preview | done 2026-12-23 | [MANDATE-01.md](MANDATE-01.md), report [RUN_01_REPORT.md](RUN_01_REPORT.md). Run: 29,974 times, 0 failed, 366,763 value crops, 20.6 GB, 20 h 16 min (3 workers). `check` and `verify` (60) pass; 5 status differences with CM-05, all CM-05 images that were empty. Site data `2026-12-23-cm10` on Swell (value files = `ok` rows, track counts unchanged, 28.1 GB). Mac preview with 2019 + 1997 only (space floor), lint, build, smoke 8/8, http://localhost:8765/monitor/; screenshots 10–15. CM-11 can proceed. |
| T5 — Danilo's visual acceptance, then publish on MASTER (space checked first) | waiting (2026-12-24) | Joint preview with CM-11/CM-12 accepted by Danilo. Publication is the joint mandate [CM-12/MANDATE-01.md](../CM-12/MANDATE-01.md) (amendments 1 and 2); the copy stopped at 26 of 157 batches when Swell became unreachable ([CM-12/PUBLISH_MASTER.md](../CM-12/PUBLISH_MASTER.md)). CM-12 closed with old data; CM-10 now follows this publication. Resumes only when Danilo says Swell is back (AGENTS.md § 9). Then: check on the live site and Danilo's final acceptance. **Before releasing it again** (mother, 2026-12-24; DECISIONS.md): CM-07 (CPS of the 19 cases) and CM-08 (explosive cyclones) go live first; check which version is live, update the mandate's fixed commit (now `7966313`) to the current `main`, and check that the package's `sources.json` has `cps_notable` and `explosive_deepening`. CM-07 and CM-08 went live on 2026-12-24 13:36 BRT at `73eedaa`; amendment 3 of CM-12/MANDATE-01 already fixes that commit (smoke 10/10, `sources.json` of `73eedaa`); if a newer site commit goes live first, use the newest. **Amendment 4 (2026-12-24)** fixes `a656d95`, which adds the black-and-white satellite (T8) and contains CM-16's `c8a6b36`. After CM-10/CM-11 are live and accepted, tell the mother (CM-15 waits for that). |
| T6 — After acceptance: Danilo decides on removing the old `ir`/`wv` WebP images (MASTER, Swell) | to do | Inventory first. |
| T8 — Black and white by default, true colour off the site (Danilo, 2026-12-24) | done 2026-12-24 | Greyscale (cold/moist = white) is the default colour map for infrared and water vapour; the CM-05 table and turbo stay as options. True colour button removed (sat=tc links fall back to infrared); its images stay in the data and on MASTER, nothing deleted and nothing extra to copy. Goes out with the pending publication. [screen](screens/20_greyscale_default.webp) |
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

### F2 — Values run results (2026-12-23, [RUN_01_REPORT.md](RUN_01_REPORT.md))

- 29,974 times, 0 failed; 366,763 value crops, 20.6 GB; `check` and `verify` (60 crops,
  max error 0.3248 K) pass. 5 GridSat crops that CM-05 listed as `ok` are `no_data` now:
  their CM-05 WebP images were empty (only coastlines and grid), so the new status is right.
- **Saturated pixels:** 5,808 GridSat crops (none GOES) have pixels beyond −110…+55 °C,
  stored at the range ends; 42 have minima below −150 °C, which look like GridSat
  artefacts (the source's own values, not changed). Child's decision (reversible): no flag
  per crop; the site shows a pixel at a range end as "≤ −110 °C" / "≥ +55 °C", so a clipped
  value is never presented as exact (site PR below).
- About: the group that lists the satellite sources is now titled "Lifecycle phases,
  satellite and underlying reanalysis" (pt: "Fases do ciclo de vida, satélite e reanálise
  de base").

## Small decisions taken by the child (reversible)

- 2026-12-21: format above; 512 × 512 kept; GOES values = 2 × 2 mean of the 1024 nearest
  samples (as the CM-05 colours), GridSat = nearest grid point.
- 2026-12-21: the per-year satellite index the site already reads stays the "index per
  cyclone" (one fetch per year, no 25,000 extra files).
- 2026-12-21: site unit stays °C (as today); the value readout also shows K.
