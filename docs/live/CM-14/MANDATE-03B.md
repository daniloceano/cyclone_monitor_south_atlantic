# CM-14 — Mandate 03B: the missing data from GitHub instead of Swell

**GITHUB_READY: yes** (2026-12-30, 21:05 BRT). All steps may run, in order. **MAC_READY: no** (step 4B is not needed).

GitHub's queue moved at 20:48 BRT; the workflow is on `main` and 2019 ran in about 4 minutes with the right number of files (run 52865163697, artifact `ocean_2019`, 18287279613,
expires 2026-12-31, 20:53 BRT). The child conversation could not open the artifact (its network does not reach that storage), so **the content is still unchecked: step 4 starts with that**.

Danilo chose on 2026-12-30, 18:01 BRT ("Sim, refazer no GitHub"): the fields that are still
missing on MASTER are made again from the public ERA5 by a GitHub workflow of the catalogue. **No connection to Swell** (the third one is not made). It must
cost nothing (Danilo, 18:04). Everything else of [MANDATE-03.md](MANDATE-03.md) stays; this replaces its steps 2 and 3.2 to 3.4.

For **Claude Code on Danilo's Mac**, same session as mandate 03. State before it: [PUBLISH_HANDOFF_PROVISIONAL.md](PUBLISH_HANDOFF_PROVISIONAL.md).

**Unattended** (Danilo is out, 2026-12-30, 18:20 BRT, and asked for it to go on by itself up to the publication he has already authorised):

- Before he leaves, check with him: `gh auth status` on the Mac; the session to MASTER open; `caffeinate` running; Claude Code allowed to run these commands without asking.
- After step 3, look at `GITHUB_READY` and `MAC_READY` (the first `yes` decides: step 4 or 4B) with `git pull` **every 10 minutes**, for up to 12 hours, with a script that ends when it finds a `yes`. This reads GitHub only, never Swell.
- If the MASTER session drops, do not try to log in: stop, keep the state, and write it in `PUBLISH_MASTER.md`.
- Any check that fails: publish nothing, write what happened on `main`, and wait for Danilo.
- At each milestone (steps 1 to 3 done, half of the years, copy checked, published) push one line to `PUBLISH_MASTER.md`: the child conversation reads it.

1. **Stop on the Mac** only this front's receiver (`~/cm14_publish/down.sh`) and the script waiting for the third connection. The sender on Swell is left alone: it gives up by itself.
2. **Repeat, corrected on 2026-12-30, 18:50 BRT.** The first try failed because of byte 9 of the gzip header (operating system: 3 on Swell, 255 with the cloud's newer Python), as found by
   the run; the content was equal. The catalogue code now always writes 3, and the list below was made again with it. Accepted by the child conversation (technical, no value changes);
   Danilo's ok is not needed for it. **Same bytes?** Compare [`publish_03/sha256_2021_cloud.txt`](publish_03/sha256_2021_cloud.txt) (made in the cloud) with the lines of the manifest for the same files. Report by field how many
   are equal. Expected: `waves/` and `sst/` all equal; `wind025/` mostly different, because Swell made the wind from ERA5 files on disk (at most 0.0006 m/s
   apart before rounding to 0.1 m/s): that is no reason to stop. If `waves/` or `sst/` differ, stop and report.
3. **From the Mac straight to MASTER** (no FTP): the files of `~/cm14_site_data/2026-12-29-cm14/data/` that are in the list of missing files (four years, `meta.json`,
   the whole `climatology/` of the three stores, the 49 files outside them). Skip what is already there and checked. They are Swell's own files.
4. **First 2019:** download `ocean_2019` (run it again if it has expired) and compare with the Mac's own 2019, which is Swell's: `waves/` and `sst/` equal byte by byte, wind as in step 5.
   If that fails, stop before asking for other years. Then **the other years, from GitHub.** List them by what is still missing. In groups of at most 6 years:
   1. `gh workflow run ocean-fields.yml -R daniloceano/south-atlantic-cyclone-catalogue -f years='[1979,1980,…]'` (needs `gh` signed in on the Mac; if it is not, ask Danilo to sign in);
   2. when the run ends, `gh run download` one year at a time to a temporary folder; check it against its own `sha256_YYYY.txt`;
   3. compare with Swell's manifest: `waves/` and `sst/` **must be equal**; for `wind025/` note how many are;
   4. send to the new data folder only the files still missing (one stream, unlink nothing that is there), check the sha256 on arrival;
   5. **delete the artifact** (`gh api -X DELETE …/actions/artifacts/ID`) and the local copy before the next year. The free storage of the account is 0.5 GB for a month
      (360 GB-hours): never leave a group standing. Keep 10 GB free on the Mac.
   A year that fails is run once more; if it fails again, stop and report.
   **New order from 2026-12-31 on** (the MASTER session dropped twice, and the slow part does not need it):
   - **A, without MASTER:** start now, session open or not. Download and check (4.1 to 4.3) all the years still missing, keeping each verified tar on the Mac and deleting only its artifact.
     About 270 MB per year, some 6 GB for 21 years; if less than 15 GB are free on the Mac, work in smaller lots. A download cut by the network is tried up to 3 times.
   - **B, with MASTER:** send what is ready (4.4), year by year, while A goes on. If the session drops, only B stops: note the year, go on with A, tell Danilo once, and never try to log in.
     When he reopens it, B goes on from the first year not verified on MASTER. Send with keep-alive (`ServerAliveInterval 30`) where the shared session lets it.
   - The local copy of a year is deleted only after its files are verified on MASTER. Steps 5 to 7 follow when all years are there.
4B. **Reserve, only with `MAC_READY: yes`: the same program on the Mac.** GitHub's machines have not taken the job since 2026-12-30, 18:05 BRT. Catalogue code: branch
   `claude/cm14-cloud-rebuild-1798664380` (in `main` if merged), in a Python environment of its own (`pip install -e ".[era5]"`), never on Swell or MASTER. For one missing year at a time, the "Read and encode"
   and "Count, hash, pack" steps of `.github/workflows/ocean-fields.yml`, with `caffeinate`; then 4.3 and 4.4, and delete only the copy just made. No CDS key is used.
   Measured in the cloud: about 170 MB read per week of data, so about 9 GB per year and at most some 350 GB in all. First do one week and report the speed. Keep 10 GB free on the Mac.
   Step 5 is then done with 1996 and 2019 made on the Mac.
5. **Wind against Swell:** for 1996 and 2019, run the workflow too and compare the decoded wind with the Mac's copy: every point within one step (0.1 m/s), no point with data in only one of them.
   Report the share of points that differ. If any differs by more, **stop: nothing is published**.
6. **New manifest:** the one of Swell with the sha256 of the wind files that came from GitHub replaced; keep both, and list which wind files have which origin
   (by year) in the report. Then check all 1,491,602 files, none missing, none extra; then the live folder's three files unchanged, and
   `sources.json` and `SOURCES.md` from the latest `main` (its text says where the wind came from), as in step 3.4 of mandate 03.
7. Go on with steps 5 to 7 of mandate 03 and its report. Code: `3aeda71`.

Swell keeps its own wind files. Site and Swell then differ by rounding in some points; the report says so.
