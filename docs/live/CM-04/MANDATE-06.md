# CM-04 — Mandate 06: publish the faster first load on MASTER

For **Claude Code on Danilo's Mac**. Danilo asked for this change (2026-12-17: open with the
"South America (continent)" filter on, to load faster); handing over this mandate **is**
the authorisation to publish it. Same rules as [MANDATE-05.md](MANDATE-05.md): no `sudo`,
no installs, no change to Apache, firewall or SSH, no new keys; **Danilo opens the session
to the entry point with his password before you start**; one connection; stop at the first
failure. No MASTER host, user or path in this repository.

## Context

- Live now: `eacae23` + data `2026-12-16-b` ([PUBLISH_MASTER.md](PUBLISH_MASTER.md)).
- Site PR #16 on `main` (merged by the child): the page opens with the
  continent filter on and first downloads `data/summary_south_america.json` (the
  continent part of `summary.json`, about 2 MB instead of 15.8 MB), then `summary.json` in
  the background. The file is made by `scripts/make_summary_subset.py` from
  `summary.json`; it changes no value. Without it, the site still works (old behaviour).

## Do

1. Record `git rev-parse origin/main`.
2. **Make the file on the Mac**, from the verified data copy (check `summary.json` against
   `MANIFEST.sha256.txt` first): `python3 scripts/make_summary_subset.py --data-dir <copy>`.
   Record its sha256, size and track count (it must equal the number of
   `genesis_on_continent` tracks in `summary.json`; no number hard-coded).
3. Copy **that one file** to the web machine's data folder from mandate 05 (one
   connection, the open session), check its sha256 there. Also copy it to Swell
   `/home/danilocs/cyclone_monitor_site_data/2026-12-16-b/data/` (check sha256) and write
   beside the manifest `MANIFEST_ADDENDUM_2026-12-17.sha256.txt` with its line. Do not
   edit `MANIFEST.sha256.txt`.
4. Build on the web machine exactly as in mandate 05 at the recorded commit (`npm ci`,
   lint, static build), replace `out/data/` with the data folder (now 93 files), smoke
   test (it now also checks the new file), publish with the `.prev` copy, verify as in
   mandate 05 (all files `out/` = publish folder; the 92 manifest files + the addendum
   file; `/monitor/`, `/monitor/about/`, `summary.json`, `summary_south_america.json` →
   200). On any problem, roll back from `.prev` and report.
5. Measure from the Mac, once each: time to download `summary_south_america.json` and
   `summary.json` from the live site (with `Accept-Encoding: gzip`), and whether the
   server compresses them (`Content-Encoding`).
6. Report in `docs/live/CM-04/PUBLISH_MASTER_2.md` and a line in `TASKS.md`; commit on
   `main` (documentation only).

## Report back

Tell Danilo in Portuguese whether it is live and identical to the build, the two download
times, and ask him to open https://master.iag.usp.br/monitor/ with Cmd+Shift+R.
