# CM-04 — Publication of the faster first load on MASTER (Mandate 06)

Executed by Claude Code on Danilo's Mac, 2026-12-17, following [MANDATE-06.md](MANDATE-06.md).
Same web machine, folders and open entry-point session as [PUBLISH_MASTER.md](PUBLISH_MASTER.md);
no host names, accounts or server paths here (public repository).

## What was published

| Item | Value |
|---|---|
| Commit (`origin/main`) | `33cddac7bff40826894a4dd387c078c9683d650c` (site PR #16: continent filter on at opening, first loads `summary_south_america.json`) |
| Data | Swell build `2026-12-16-b` (92 manifest files, `MANIFEST.sha256.txt` sha256 `d45aca13…12d3b5`, unchanged) + 1 new file |
| New file | `summary_south_america.json`, 2,406,181 bytes, sha256 `e124af21fce22c2b7c5a0281a54f7bb4fc72dcb3087fe81c6ccc25942f37169a` |
| Tracks in the new file | **3,208** = number of `genesis_on_continent` tracks in `summary.json` (counted by script, 25,508 tracks in total; `subset` block records it) |

## Steps and checks

- Mac copy checked against the manifest before use: 92/92 OK (manifest sha256 as above). File made with
  `python3 scripts/make_summary_subset.py --data-dir <copy>`.
- Copied to the web machine's data folder (open session, no new login) and to Swell
  `…/2026-12-16-b/data/`; sha256 identical on both. Swell: `MANIFEST_ADDENDUM_2026-12-17.sha256.txt`
  written beside the manifest with its line; `MANIFEST.sha256.txt` not edited (sha256 re-checked, same).
- Build on the web machine at the commit above: `npm ci` (404 packages), lint pass, static build pass.
  `out/data/` replaced by the data folder (93 files); `test:smoke` **5/5 pass**.
- Published with the rollback copy: `.prev` = the previous live version (mandate 05, `eacae23`).
- Verification: `out/` and the publish folder, **143 files, identical list and hashes**; publish `data/` =
  92 manifest files OK + the addendum file (93 files); `/monitor/`, `/monitor/about/`,
  `summary.json`, `summary_south_america.json` → all **200**; live `build_log.json` `counts.tracks` = 25,508.
- Rollback if needed: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/`.

## Download times (from the Mac, once each, `Accept-Encoding: gzip`)

| File | Time | Transferred | Compressed by server |
|---|---|---|---|
| `summary_south_america.json` | **1.2 s** | 541 KB | yes (`Content-Encoding: gzip`) |
| `summary.json` | **21.4 s** | 3.6 MB | yes (`Content-Encoding: gzip`) |

(In mandate 05 `summary.json` alone took 37 s; the first map now waits only for the 1.2 s file.)

## Handoff

**Done:** the faster first load is live and byte-identical to the build. **Failed:** nothing; no rollback.
Left on the web machine's user home: `cm04_06_build.log`. Nothing outside the build folder, data folder,
publish folder and `.prev` was changed; Swell got only the new file and the addendum. Documentation-only commit.
**Next:** Danilo opens https://master.iag.usp.br/monitor/ with Cmd+Shift+R.
