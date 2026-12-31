# CM-18 — Mandate 01: publish the period and the energy flux of the waves on MASTER

**Status: authorised.** Danilo accepted the preview on 2026-12-31, 11:30 BRT, and allowed the publication, with the stripes near the coast (decision card "Publicar, costa com listras").

For **Claude Code on Danilo's Mac**. **Swell is not used: no connection to it.** Rules, access to the web machine, "Do not" list and privacy:
[CM-12 mandate 01](../CM-12/MANDATE-01.md); last publication and its lessons: [CM-14 report](../CM-14/PUBLISH_MASTER.md). No host names, users or server
paths of MASTER in this repository. It must cost nothing (Danilo, 2026-12-30).

## What is published

- **Code:** `main`, with this front's site PR #51. The live commit (`3aeda71` on 2026-12-31) must be its ancestor; if it is not, stop. Say in the report what else enters with it.
- **Data:** the live folder `2026-12-29-cm14` plus **61,394 files, about 1 GB**: `waves/te/{1979..2021}/` (61,392 files), `waves/static/depth.i16.gz`, and a new
  `waves/meta.json` (it only gains the entries `te` and `depth`). Small ones: [`publish/`](publish/). Nothing else changes, except `sources.json` and `SOURCES.md`.

## Do

1. **GitHub to Mac, without MASTER.** Repository `daniloceano/south-atlantic-cyclone-catalogue`, workflow `ocean-fields.yml`, in groups of at most 11 years, 1979 to 2021:
   `gh workflow run ocean-fields.yml -R daniloceano/south-atlantic-cyclone-catalogue -f years='[1979,1980,…]' -f stores=waves -f fields=te`
   - **First only 2019**, already made (run 52980833128, artifact `ocean_2019`, kept until 2027-01-01, about 11:20 BRT; run it again if it has expired). Only if it passes the check below, ask for the others.
   - When a group ends, `gh run download`, one year at a time (about 23 MB). Check the files against the year's own `sha256_YYYY.txt`, and the sha256 of that list against
     [`publish/te_years.txt`](publish/te_years.txt), made apart in the cloud: **they must be equal**. If one differs, stop and report.
   - Delete each artifact after the download. A year that fails is run once more; if it fails again, stop.
2. **Web machine, read only:** live commit, space and inodes. Needed: 5 GB and 2 million free inodes.
3. **New data folder** `2026-12-31-cm18`, beside the live one: `cp -al` of the live data folder; then, in the new folder only, remove the links of `waves/meta.json`, `sources.json` and
   `SOURCES.md` **before** writing (writing over a hard link would change the live site). Send the files of `te`, the depth and the new `meta.json`; `sources.json` and `SOURCES.md` come from the commit.
4. **Check:** the 61,392 files of `te` against the sha256 lists, none missing, none extra; the depth and `meta.json` against `publish/sha256.txt`; the number of files is the live folder's plus 61,393;
   the live folder's `waves/meta.json` and `sources.json` keep the sha256 of before.
5. **Build, rollback copy and publication** as in CM-12 mandate 01, steps 3 to 5: `npm ci`, lint, static build, `out/data/` as hard links of the new folder, smoke test **10/10**,
   `.prev` as hard links of today's site. Any failure: publish nothing.
6. **Verify the live site**, headless Chrome, Portuguese and English, no console error and a value under the cursor:
   - 20190612 at 2019-09-10 12 UTC: `era=period` and `era=energy`; previous and next arrows; stripes along the coast in the energy; the explanation opens;
   - by hand, one point of the energy: 0.4906 × height² × energy period, within the rounding of what is shown;
   - one cyclone of the 1980s and one of the 2000s with the energy; 20050304 on 14 May 2005 shows the notice of the end of the data;
   - with a time chosen, the whole orange line over the satellite, and a dot under the line can still be clicked; Catarina with the white dashed line over the satellite;
   - the layers of CM-14 (height, extremes and passage of the waves) as before.

   If anything is wrong: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` and report.
7. **Clean-up:** remove only what this mandate made as temporary; no artifact left on GitHub. List older data folders with sizes; delete none.

If the MASTER session drops: stop, write the state, tell Danilo once, never try to log in.

## Left for the next connection to Swell of any front (not now)

Swell does not have `te` nor the depth. The CM-13 statistics may need them: `run --store waves --fields te`, `static --store waves` in the catalogue's clone, or a copy of these files.

## Report

`docs/live/CM-18/PUBLISH_MASTER.md` on `main` (commit, times, space, checks, deviations, clean-up list), screenshots in `screens/` with prefix `live_` (WebP, under 500 kB), T7 and T8 in
[TASKS.md](TASKS.md). Then tell Danilo, in Portuguese and in a few lines, to open the site with a hard reload (Cmd+Shift+R).
