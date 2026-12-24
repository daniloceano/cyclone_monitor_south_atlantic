# CM-12 — Mandate 02: publish CM-12 now, without Swell

**Status: PROPOSED, not authorised.** Only Danilo's choice on the decision card of 2026-12-24 authorises it. If this
line still says PROPOSED, do not run it.

For **Claude Code on Danilo's Mac**. Swell is unreachable and mandate 01 cannot finish. This mandate publishes the
code already built on the web machine (`b8ee97b`) with **the data that are live today** (web machine data folder
`2026-12-20-cm05`). Nothing is copied from Swell or the Mac, and **Swell is not contacted at all**. Rules, access and
"Do not" list: [MANDATE-01.md](MANDATE-01.md).

What readers get: the whole of CM-12 (Portuguese and English, direct link, play, search, explanations, 19 notable cases
with their own satellite and ERA5 layers). What waits for mandate 01: temperature under the cursor and colour maps for
the catalogue's satellite images (CM-10; the coloured images of today stay) and ERA5 around the catalogue's cyclones
(CM-11; its box says "This build has no ERA5 fields yet").

## Do

1. **Do not touch the partial data folder** `2026-12-23-cm11`: mandate 01 resumes from it.
2. On the web machine, use the build of `b8ee97b` (rebuild it as in mandate 01, step 3, if it is not complete).
3. Make a **new** data folder `2026-12-24-cm12/`: hard links of all of `2026-12-20-cm05/`, then replace **only**
   `sources.json` (delete the link first, so that the old folder is not changed) with
   `data/metadata/sources.json` of commit `b8ee97b`. Check every file against the CM-05 manifest; only
   `sources.json` may differ.
4. Replace `site/out/data/` with hard links of that folder; smoke test 8/8. Any failure: stop.
5. Rollback copy, publication and comparison of files as in mandate 01, steps 4 to 6.
6. Verify on the live site, in headless Chrome, without console errors other than the 404 of
   `data/era5/meta.json`: cyclone 20190612 and cyclone 19970361 with their satellite image as today and with the ERA5
   box saying that there are no fields; Catarina and Akará with satellite and ERA5 and a value under the cursor;
   Portuguese and English; a direct link; play. If anything is wrong, restore `.prev` and report.
7. Add the result to [PUBLISH_MASTER.md](PUBLISH_MASTER.md), with screenshots.

Mandate 01 stays valid for when Swell is back; it then replaces this publication.
