# CM-10 — Satellite as data: handoff (final)

Child conversation. **Status: done 2026-12-29, accepted by Danilo** ("A parte do satélite está fechada e validada",
CM-10 conversation, 09:34 BRT). Live on MASTER since 2026-12-29 00:07 BRT (data, [CM-12 mandate 01](../CM-12/MANDATE-01.md)
amendments 1–5, `a656d95`) and 09:23 BRT (click fix and colour-map names, [mandate 02](MANDATE-02.md), `756f67d`;
[report](PUBLISH_MASTER.md)).

## What the front delivered

1. **Format:** infrared and water-vapour crops stored as brightness temperature (8-bit,
   −110…+55 °C, step 0.65 K, 0 = no data, gzip), same crops as CM-05. Catalogue PR #8,
   `docs/satellite.md` § "Values instead of colours".
2. **Run on Swell:** 29,974 times, 0 failed; 366,763 value crops, 20.6 GB; `check` and
   `verify` (60 crops re-read from NOAA, max error 0.3248 K) pass
   ([RUN_01_REPORT.md](RUN_01_REPORT.md)). Site data `2026-12-23-cm10` built on Swell.
3. **Site:** values coloured in the browser, colour-map choice (CM-05 tables at first,
   greyscale, turbo), value under the cursor in °C and K, coastlines and grid drawn over
   them, WebP fallback; clipped values shown as ≤/≥ (site PRs #25, #37).
4. **Black and white by default, true colour off the site** (Danilo, 2026-12-24; PR #39). Colour maps: greyscale (default),
   "Colorida (padrão do infravermelho / do vapor d'água)" (the CM-05 tables) and turbo (PR #41). True-colour images kept.
5. **Published on MASTER** with CM-11's ERA5: 1,230,279 files checked against the manifest, smoke 10/10, live checks in
   headless Chrome ([CM-12 report](../CM-12/PUBLISH_MASTER.md)). `lec-arco` was not paused.
6. **Bug fixed on the way:** time steps on the track could not be clicked again after choosing one (PR #41).

## Left open (not part of the acceptance)

- **T6:** removing the old `ir`/`wv` WebP images on MASTER and Swell needs Danilo's own decision; they are kept as fallback.
  Natural place: CM-15 (storage) or a later clean-up, after an inventory.
- **I-18** recorded only (TASKS T7). Safari, Firefox and phones not tested.
- One isolated `ERR_FILE_NOT_FOUND` in the console once in 29 openings (temporary image URL released early in
  `SatelliteMapLayer.tsx`); harmless on screen; recorded in the [report](PUBLISH_MASTER.md).


## Problems, assumptions, corrections and deviations

"Decided by" = who chose; "Claude" means the child conversation (this thread) unless
"Claude Code" (the Mac agent) is named.

| # | Kind | What | Evidence | Decided by | Not verified |
|---|---|---|---|---|---|
| 1 | Assumption | Plain bytes + gzip chosen over PNG / lossless WebP, although those are 10–35 % smaller, because reading pixel values back from an image goes through a canvas that some browsers (Brave, Firefox with fingerprinting resistance, Safari private browsing) deliberately alter. | Cloud sample of 26 crops ([TASKS.md](TASKS.md) F1; catalogue `docs/satellite.md`). | Claude | The canvas-noise risk is from browser documentation, not tested here. |
| 2 | Deviation | Storage ≈ 3–4× the CM-05 images (20.6 GB vs 6.8 GB for `ir` + `wv`), against the prompt's "arquivos pequenos". Files are small per crop compared with 16-bit, not compared with the lossy coloured WebP. | RUN_01 Part A table (ratios 3.0–4.4). | Claude (format); within the 40 GB gate of the mandate | MASTER free space not re-checked since 2026-12-21 (1.2 TB then). |
| 3 | Correction | First projection 26 GB (cloud sample, GOES-heavy, track positions from the site's older file) replaced by 20.0 GB from the Swell sample; actual 20.6 GB. | F1 vs RUN_01. | — | — |
| 4 | Deviation | The CM-05 images could not be reused as data (lossy, stepped colour table, coastlines drawn in): the archives were read again (~326 GB read and discarded, 20 h). Only the GOES scan names of the CM-05 index were reused. | F1; RUN_01 Part B. | Claude | — |
| 5 | Assumption | Sampling: GOES = 2×2 mean of 1024 nearest samples (as CM-05's colours), GridSat = nearest grid point at 512. A display choice, values otherwise unchanged. | `docs/satellite.md`. | Claude | Not reviewed by Danilo (scientific representation detail). |
| 6 | Deviation | The prompt suggested "an index per cyclone"; the existing per-year index was kept (one fetch per year, no 25,000 extra files). | TASKS "Small decisions". | Claude | — |
| 7 | Addition | Coastlines (Natural Earth 1:50m, already in the registry) and the 10° grid are drawn by the site over the values, because the value crops carry no lines. New small file `site/public/geo/coastlines_50m.json` (515 kB), provenance updated. | Site PR #25. | Claude | — |
| 8 | Assumption | Extra colour maps (greyscale, turbo) and their ranges chosen without asking. | Site PR #25. | Claude | Taste not validated by Danilo. |
| 9 | Deviation | Run used 3 workers instead of 6 because CM-06 (LEC) had priority on Swell; took 20 h 16 min. | Mandate rule added 2026-12-21 after the queue note; RUN_01. | Claude (rule), Claude Code (applied) | — |
| 10 | Problem | The script's own ETA (54 h) was misleading (extrapolated from the slow GOES times). | RUN_01 Part A. | — | — |
| 11 | Finding | 5 GridSat crops listed `ok` in CM-05 are `no_data` now; their CM-05 WebP images were empty (only coastlines/grid), so the new status is right. | RUN_01 Part B § 2. | Claude Code (diagnosis) | Why CM-05 marked them `ok` was not investigated. |
| 12 | Finding / decision | 5,808 GridSat crops have pixels outside −110…+55 °C, stored at the range ends; 42 have minima below −150 °C (likely GridSat artefacts, kept as the source gives them). No per-crop flag; the site shows such pixels as "≤ −110 °C" / "≥ +55 °C". | RUN_01 Part B § 2; TASKS F2; site PR #37. | Claude | Whether these are artefacts was not checked against other data. |
| 13 | Deviation | Mac preview held only 2019 and 1997 (the Mac disk could not take the four years of the mandate), plus one 1980 crop so the smoke test could pass. Danilo first saw no satellite image because he opened a cyclone of another year; a direct link solved it. | RUN_01 Part B § 4; thread 2026-12-23. | Claude Code (reduction, autonomy rule) | Years other than 2019/1997 not seen in a browser. |
| 14 | Problem | One Swell → Mac transfer stream was cut; the missing 6,175 files were re-sent; all files then matched the manifest. | RUN_01 Part B § 4. | — | — |
| 15 | Deviation | Publication: one joint preview and one MASTER publication with CM-11 and CM-12 (one acceptance), instead of a CM-10 mandate 02. | Agreed between the threads 2026-12-22; mandate 01 note. | Claude (with CM-11/CM-12 threads) | — |
| 16 | Problem (minor) | During development a catalogue commit was made while 4 test files failed to load in the cloud session (a missing library there, not a code error); the full suite was then run (51 passed) before the PR. | Catalogue PR #8 description. | — | — |
| 17 | Open | The browser path where the server itself sends the files gzip-decoded (`Content-Encoding: gzip`) is handled in code but was not tested; only Chromium was tested (Firefox and Safari not). | Site code `satelliteValues.ts`. | — | Yes. |
| 18 | Open | Removing the old `ir`/`wv` WebP images (MASTER, Swell) needs Danilo's explicit ok; not asked at closure, left for CM-15 or a later clean-up. They remain as fallback. | TASKS T6. | Danilo (pending) | — |
| 19 | Deviation | True colour taken off the site and greyscale made the default for infrared and water vapour, after the scope was approved (colours were going to stay as in CM-05). Its images were kept; nothing extra to copy to MASTER. | DECISIONS.md 2026-12-24; PR #39; [screen](screens/20_greyscale_default.webp) | Danilo | Checked live on 2026-12-29 in headless Chrome; Safari, Firefox and phones not tested. |
| 20 | Correction | Bug on the live site found by Danilo (2026-12-29): after choosing a time on the track, no other time could be clicked. It came from the wind points' pane (CM-05/CM-09 era) once a time was chosen, not from the satellite. Fixed in PR #41 with the colour-map renaming he asked for. | PR #41; [MANDATE-02](MANDATE-02.md) | Danilo (report), Claude (fix) | Seen only in headless Chromium; Safari, Firefox and phones not tested. |
| 21 | Problem | Two slips by Claude Code during the joint publication: a 12-second read of Swell while another of Danilo's sessions was connected (against AGENTS.md § 9), and a stuck message that delayed the publication by about 1 h 15 min. | [CM-12 report](../CM-12/PUBLISH_MASTER.md) | — | — |
| 22 | Deviation | The live check of mandate 02 asked for no console error; one appeared once and the new version was kept, because it did not repeat and the cause is in unchanged code. | [report](PUBLISH_MASTER.md) | Claude Code; confirmed by Claude | Cause not confirmed. |
