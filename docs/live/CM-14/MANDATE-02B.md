# CM-14 — Mandate 02B: refresh the preview with Danilo's four changes

**Status: ready to run (2026-12-30).** For Claude Code on Danilo's Mac. Handing it over is the authorisation. Code only: **no
connection to Swell or MASTER, no data copied, nothing deleted**.

1. **Code:** `3aeda71` (merge of PR #47), or a later `main` if nothing differs in `site/`, `scripts/` and `data/`. New temporary copy of `site/`
   beside the first one, in `~/cm14_site_data/_preview_02b/`; data: hard links or a symbolic link to `~/cm14_site_data/2026-12-29-cm14/data/`, as in
   mandate 02, step 4. Only `sources.json` and `SOURCES.md` come from the commit (remove a hard link before writing over it).
2. `npm ci`, lint, `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`, `BASE_PATH=/monitor npm run test:smoke` (10/10).
3. Stop **only** the server that mandate 02 started on port 8767 and serve the new build on the same address, on 127.0.0.1 only.
   The old build stays on disk. If another process holds the port, use 8768 and say so.
4. **Check in headless Chrome** at 1440×900, cyclones 20190612 and 19970361, no console error (the 404 of `favicon.ico` is known):
   - `era=jet250`: blue to purple colours, the legend starts at 40;
   - `era=windx` and `era=wavesx`, with `em=hours` and `ed` absent, `ed=month` and `ed=limits`: at one same place, write down the hours of each (they should
     differ in general); for the default definition of 20190612 the hours of wind equal the table of the [report](RUN_02_REPORT.md), step 5;
   - previous and next arrows of `era=wind`, `era=windx`, `era=waves` and `era=sst` change the time;
   - the edge of the side menu, dragged 200 px to the right and back, changes its width and the map follows;
   - opacity starts at 100% in satellite and ERA5; the coast is visible over the colours.
5. Four screenshots in `docs/live/CM-14/screens/` (prefix `02b_`, WebP, under 500 kB): jet, wind extremes by hours (month), wave extremes by hours (limits), wide menu.
   Short section "Run 02B" at the end of [RUN_02_REPORT.md](RUN_02_REPORT.md), pushed to `main`. Then tell Danilo, in Portuguese and in a few lines, that the preview is ready.
