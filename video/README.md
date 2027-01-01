# Promotional videos

Part 1 (one storm) is `src/film.tsx`, with `music.py`; part 2 (how cyclones behave) is `src/film2.tsx`, with `music2.py`.
Set `FILM=film2` for `still.sh` and `render.sh` to work on part 2.

Code of the video of front CM-17 ([tasks, licences and assumptions](../docs/live/CM-17/TASKS.md)).

The scripts expect this folder at `/tmp/film` and `capture/` at `/tmp/scripts`.

1. `npm ci` in `/tmp/film`.
2. `public/` (captures, soundtrack, tracks, logos) is not in the repository. Unpack
   `capturas-parte2-v1.tar.gz`, from the project's files (`frentes/CM-17/`), or make it again:
   - Since the third version the captures come from the published site, which already shows the whole track
     line. `capture/serve.mjs` is still needed for the base map. For the local copy of the site, set
     `BASE=http://localhost:8767/monitor/` and read the next three items.
   - `capture/serve.mjs` serves a static build of the site (`/tmp/site/site/out`) on port 8767, with the
     files of `/tmp/work/overlay` over it and the remaining data from the published site.
   - `capture/line_style.sh` makes the track line visible in that copy of the build. The site dims it to 12%
     once a time is selected.
   - `capture/shots.cjs <job>` and `capture/shots2.cjs <job>` take the captures with Playwright.
   - `capture/stats.cjs stats` and `stats.cjs windchart` capture the page of maps and statistics and the charts of
     the life cycle.
   - `capture/part2.cjs <maps|places|tall|about>` takes the captures of part 2. `public/hero.json` has the hourly
     longitudes and latitudes of cyclone 20200575, from the site's `details` of 2020.
   - `capture/arco_lec.py` gets ERA5 for the LEC, `capture/overlay_lec.py` puts the
     result of LorenzCycleToolkit in the overlay, `capture/sst_nodata.py` makes the
     placeholder climatology.
   - `python music.py` makes the soundtrack.
3. `bash still.sh "<frames>" <scale> <columns>x<rows>` makes a sheet of still frames and
   the bundle in `build/`; run it before rendering.
4. `bash render.sh` writes `out/raw.mp4`.

Scenes and their lengths, in bars of 2.4 s, are in `PLAN`, in `src/film.tsx`.
