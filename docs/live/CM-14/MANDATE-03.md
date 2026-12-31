# CM-14 — Mandate 03: publish wind, waves and sea temperature on MASTER

**Status: authorised.** Danilo accepted the preview of [run 02B](RUN_02_REPORT.md) on 2026-12-30 at 09:29 BRT and allowed its publication, without the
numbers by quadrant and with at most two short connections to Swell beside the MPAS watchers (decision card "Aceito, pode publicar").

For **Claude Code on Danilo's Mac**. Rules, access to the web machine, "Do not" list and privacy: [CM-12 mandate 01](../CM-12/MANDATE-01.md)
and [how it went](../CM-12/PUBLISH_MASTER.md). Access to Swell: `AGENTS.md`, section 9, which prevails over this text. No host names, users or
server paths of MASTER in this repository.

## What is published

- **Code:** `3aeda71` (merge of PR #47), or a later `main` only if `git diff --stat` between the two is empty for `site/`, `scripts/` and `data/`.
  The live commit (`a656d95` on 2026-12-29) must be its ancestor: check what is live before building; if it is not, stop.
- **Data:** Swell `/home/danilocs/cyclone_monitor_site_data/2026-12-29-cm14/data/`: 1,491,602 files, 65.2 GB; `MANIFEST.sha256.txt`, sha256 `879a85ec…79f7`
  ([report](RUN_02_REPORT.md), step 8). The web machine already holds all but **261,415 files, 11.3 GB** (its live folder is `2026-12-23-cm11`).

## Do

1. **Web machine, read only:** live commit, space and inodes. Needed: 20 GB and 2 million free inodes. If less, stop.
2. **Swell, two connections at most** (Danilo's MPAS watchers keep running: connect right after one of their queries, with no other ssh to Swell open):
   1. First: check that the build and the manifest are there, and start in `tmux`, with lowered priority, the sender that puts the 261,415 new or changed files
      in the temporary FTP folder, in pieces of up to 0.4 GB, at most 6 waiting (route of CM-12, amendment 1; scripts in `~/cm12_tmp/` on Swell and `~/cm12_transfer/`
      on the Mac). Make the list by comparing the two manifests, not by date. Send the manifest too. Disconnect.
   2. Second: only if the sender stops before the end, or to confirm its end. Never a third without Danilo's ok.
   - Before connecting, Danilo must have opened the session to the entry point of the web machine and typed the FTP password on his Mac, as on 2026-12-28: test both
     first (step 1 and an FTP listing), so that no Swell connection is spent in vain. The upload to the FTP goes on by itself on Swell and needs no ssh.
   - Do not stop or pause LEC, CM-15 or MPAS jobs. If CM-15 is using its connection, wait.
3. **New data folder** `2026-12-29-cm14` on the web machine, beside the live one:
   1. `cp -al` of the live data folder; then, in the new folder only, remove the links of `wind/` and of the 49 files outside the three stores that differ
      ([`run_02/differs.txt`](run_02/differs.txt)). **Remove before unpacking: writing over a hard link would change the live site.**
   2. Bring the pieces (FTP, Mac as a stream, web machine). Each counts only when its files match the manifest; repeat a failed one.
   3. Check **all 1,491,602 files** against the manifest, none missing, none extra. Then check that `sources.json`, `summary.json` and `build_log.json` of the live folder still
      have the sha256 of before.
   4. Replace `sources.json` and `SOURCES.md` by those of the commit (`data/metadata/sources.json`, `data/SOURCES.md`), removing the link first. They are the only two that may differ.
4. **Tell Danilo in one line when Swell is no longer needed**, so that the mother and CM-15 know.
5. **Build, rollback copy and publication** as in CM-12 mandate 01, steps 3 to 5: `npm ci`, lint, static build, `out/data/` as hard links of the new folder,
   smoke test **10/10**, `.prev` as hard links of today's site. Any failure: publish nothing.
6. **Verify the live site:** files as in CM-12 mandate 01, step 6; 200 for one file of `data/wind025/`, `data/waves/` and `data/sst/` of 1985, 2005 and 2019;
   404 for a file of the old `data/wind/`. In headless Chrome, in Portuguese and in English, no console error and a value under the cursor in:
   - 20190612 at 2019-09-10 11 UTC: wind (this time, highest of the passage), extremes of wind and of waves (the three definitions, this time and hours), waves, sea temperature and anomaly;
     **click the previous and next arrows of each of the three**; the edge of the side menu dragged;
   - 19970361 with satellite and ERA5 together; one cyclone of the 1980s and one of the 2000s with wind and waves (years never seen in a browser);
   - the gallery with Catarina; the side menu hidden and shown; the first number of the colour scale is whole;
   - the time to open the wind and the wave passage of 20190419, the longest of 2019, over the real network.

   If anything is wrong: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` and report.
7. **Clean-up:** remove only what this mandate created as temporary (scripts, empty FTP folder). List older data folders with sizes; delete none.

## Report

`docs/live/CM-14/PUBLISH_MASTER.md` on `main` (commit, times, space, speed, checks, deviations, clean-up list), screenshots in `screens/` with prefix `live_`
(WebP, under 500 kB), T7 in [TASKS.md](TASKS.md). Then tell Danilo, in Portuguese and in a few lines, to open the site with a hard reload (Cmd+Shift+R).
