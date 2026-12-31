# CM-13 — Mandate 01: publish the maps and statistics on MASTER

**Status: authorised.** Danilo saw the preview and chose "Publicar com os downloads" on a decision card (2026-12-31, 19:35 BRT).

For **Claude Code on Danilo's Mac**. **Swell is not used: no connection to it.** Rules, access to the web machine, "Do not" list and privacy:
[CM-12 mandate 01](../CM-12/MANDATE-01.md); last publication: [CM-18 report](../CM-18/PUBLISH_MASTER.md). No host names, users or server paths of
MASTER in this repository. It must cost nothing.

## What is published

- **Code:** `main`, with this front's site PRs #52 and the one after it that turns the downloads on (`DOWNLOADS: boolean = true` in
  `site/src/lib/download.ts`; if it is not there, stop). The live commit (`d5ead62` on 2026-12-31) must be its ancestor; if it is not, stop. Say in the
  report what else enters with it.
- **Data:** the live folder `2026-12-31-cm18` with **two files replaced**: `sources.json` and `SOURCES.md` of the commit. The file of positions
  (`analysis/`) is part of the code.

## Do

1. **Web machine, read only:** live commit, space and inodes (2 million free inodes needed). Check that the live `data/summary.json` still has the
   cyclones of `site/public/analysis/meta.json`: same number, and the first and last IDs exist in it. If the site data changed since 2026-12-31, stop.
2. **New data folder** `2026-12-31-cm13`: `cp -al` of the live data folder; in the new folder only, remove the links of `sources.json` and
   `SOURCES.md` **before** writing the new ones (writing over a hard link changes the live site).
3. **Check:** same number of files as the live folder; the live folder's `sources.json` keeps the sha256 of before.
4. **Build, rollback copy and publication** as in CM-12 mandate 01, steps 3 to 5: `npm ci`, lint, `npm run test:analysis` **10/10**, static build,
   `out/data/` as hard links of the new folder, smoke test **11/11**, `.prev` as hard links of today's site. Any failure: publish nothing.
5. **Verify the live site**, headless Chrome, Portuguese and English, no console error:
   - `analysis/?lang=pt&p=santos`: map with colours, 583 cyclones within 500 km, 13.9 per year; click elsewhere changes the numbers; Winter changes the map;
   - `analysis/?lang=pt&a=stats&c=20090712`: every chart, and the cyclone marked; the list downloads as CSV with sources in the first lines;
   - `analysis/?lang=pt&a=compare&c=20090712&c2=20190612`: map, table, two charts, CSV of one cyclone;
   - from the map with a filter to "Maps and statistics" and back: the filter stays;
   - `about/#data` and `about/#methods`;
   - 20090712, "Extremos de ondas", "Horas na passagem": opens, no error;
   - `analysis/tracks.bin.gz` by `curl`: 200 and the sha256 of the repository. If the server sends it with `Content-Encoding: gzip`, the page must still load;
   - the layers of CM-14 and CM-18 as before; a phone-size window (390 x 800).

   If anything is wrong: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` and report.
6. **Clean-up:** remove only what this mandate made as temporary. List older data folders with sizes; delete none.

If the MASTER session drops: stop, write the state, tell Danilo once, never try to log in.

## Report

`docs/live/CM-13/PUBLISH_MASTER.md` on `main` (commit, times, space, checks, deviations, clean-up list), screenshots in `screens/` with prefix
`live_` (WebP, under 500 kB), T8 in [TASKS.md](TASKS.md). Then tell Danilo, in Portuguese and in a few lines, to open the site with a hard reload
(Cmd+Shift+R).
