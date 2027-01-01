# CM-13 — Mandate 02: publish the adjustments on MASTER

**Status: not authorised yet.** Waits for Danilo's answer to the preview. Do not run it while this line stands.

For **Claude Code on Danilo's Mac**. **Swell is not used: no connection to it.** Same rules, access, steps and "if anything is wrong" of
[mandate 01](MANDATE-01.md); only what differs is here. It must cost nothing.

## What is published

- **Code:** `main` with site PRs #54 (comparison map) and #55 (statistics by groups) and the one of the climate modes (title "El Niño (RONI) and SAM"). The live commit, in [PUBLISH_MASTER.md](PUBLISH_MASTER.md), must be its
  ancestor; if it is not, stop. Say in the report what else enters with it.
- **Data:** new folder `cp -al` of the live `2026-12-31-cm13`, named with the day and `-cm13b`, with **one file replaced**: `sources.json` of the commit (remove the
  link before writing). `analysis/fields.json`, `fields.bin.gz` and `modes.json` are part of the code.

## Checks

- `npm run test:analysis` **20/20** (on the Mac, as last time: the web machine's Node is too old), smoke test **11/11**.
- Live site, headless Chrome, Portuguese and English, no console error:
  - `analysis/?lang=pt&a=stats`: 25,508 cyclones, years as a line, nine charts and the phases; median of the highest waves 6.0 m and of the wind 18.5 m/s;
  - `analysis/?lang=pt&a=stats&r=Southeast+Brazil&m=12%7E1%7E2&vs=r%3DLa%2BPlata%2BRiver%2BDischarge%26m%3D6%257E7%257E8`: groups A (324) and B (630), table of
    the two; median of the waves 4.9 and 6.6 m; a filter changed with B chosen changes only B; "Parar de comparar" removes it; the list downloads as CSV;
  - `analysis/?lang=pt&a=stats&ph=M&cc=SC_like&r=Southeast+Brazil`: 33 cyclones and the notice about the type;
  - `analysis/?lang=pt&cm=sp&d=1&vs=cm%3Dsm`: SAM positive (4,607) and negative (3,294), map of the difference, "Diferença clara em 29%"; in the filters, "El Niño e SAM",
    the button "El Niño (A) e La Niña (B)" changes the groups to 6,913 and 7,026;
  - `analysis/?lang=pt&k=peak`: map with colours;
  - `analysis/?lang=pt&a=compare&c=20090712&c2=20190612`: **both** tracks inside the map;
  - what mandate 01 listed for Santos (583 cyclones, 13.9 per year), About, and the layers of CM-14 and CM-18; phone size;
  - `analysis/fields.bin.gz` by `curl`: 200 and the sha256 in `fields.json`.
- If Safari or Firefox is installed on the Mac, open the second address there too and say what was seen.

## Report

Add a section "Mandate 02" to [PUBLISH_MASTER.md](PUBLISH_MASTER.md) on `main`, screenshots in `screens/` with prefix `live2_` (WebP, under 500 kB), T15 in
[TASKS.md](TASKS.md). Then tell Danilo, in Portuguese and in a few lines, to open the site with a hard reload (Cmd+Shift+R).
