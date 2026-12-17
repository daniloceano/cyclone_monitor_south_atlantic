# CM-04 — Publication of the new catalogue site on MASTER (Mandate 05)

Executed by Claude Code on Danilo's Mac, 2026-12-17, following
[MANDATE-05.md](MANDATE-05.md) and [`docs/deployment-master.md`](../../deployment-master.md).
Host names, accounts and server paths are deliberately omitted (public repository); the
same web machine, build folder and publish folder as in CM-03 mandate 02 were used. The
entry point was reached through the session Danilo opened with his password (a first
attempt, before that session existed, was refused and stopped at once; see TASKS.md).

## What was published

| Item | Value |
|---|---|
| Commit (`origin/main`) | `eacae2363fc3d6fb3ffb0e412bd98c716a4b81d8` — "CM-04: mandate 05 uses one connection and Danilo's open session" (documentation only on top of `b45312d`; includes the antimeridian fix, PR #15) |
| Data | Swell build `2026-12-16-b`: 92 files, 542 MB, `MANIFEST.sha256.txt` sha256 `d45aca13…12d3b5`; `build_log.json` `counts.tracks` = 25,508 |
| Date | 2026-12-17 (build 11:24–11:28 BRT, published 11:36 BRT) |
| Node / npm on the web machine | v20.20.2 / 10.8.2 |

## Data copy (Mac → web machine)

- Source: the verified Mac copy from mandates 03–04 (92/92 files matched the manifest on
  the Mac before sending).
- Route: Mac → entry point → web machine, over Danilo's open (multiplexed) session; no new
  login at the entry point, no failed attempt during the copy.
- One gzip tarball (129 MB, sha256 `18986c75…ba18d8a`) split into 16 parts of 8 MB. The first
  part alone took 4.5 s (about 1.8 MB/s); the other 15 went 4 at a time in 31 s, all
  through the same session. **Deviation:** the mandate was updated during the run (commit
  `eacae23`) to ask for one tarball over one connection. By then the parts had already
  been sent. They all reused the open session (no new authentication), and nothing failed.
- On the web machine: 16/16 parts, the joined tarball and **92/92 files** against
  `MANIFEST.sha256.txt` → all OK. Unpacked into a new dated data folder beside the build
  folder (outside the clone and the publish folder). This is the live data's source copy.

## Build and checks

| Check | Result |
|---|---|
| Clone moved (detached) to the commit above | clean working tree |
| `npm ci` | 404 packages, 0 vulnerabilities |
| `npm run lint` | pass, 0 problems |
| `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build` | pass (5 static pages). Warnings only: workspace-root inference (as in CM-03) and an ESLint 9 deprecation notice |
| `rsync -a --delete <data folder>/data/ site/out/data/` | `out/data/` = manifest, **92/92**; Git `site/public/data/` untouched (clean) |
| `BASE_PATH=/monitor npm run test:smoke` (on the output with the new data) | **5/5 pass** |
| sha256, `site/out/` vs publish folder | **142 files each, identical list and hashes** |
| sha256, publish folder `data/` vs manifest | **92/92 OK, 92 files** |
| `curl -sI` `/monitor/`, `/monitor/about/`, `/monitor/data/summary.json`, `/monitor/data/catalogue_stats.json` | all **200** |
| Live `summary.json` | `total_tracks` **25,508** = `build_log.json` `counts.tracks`; downloaded file sha256 = manifest (`609a937a…`); served compressed (3.6 MB transferred) |
| Live `index.html` sha256 vs build | identical |

Publish folder: 544 MB. **Rollback copy (`.prev`)**: the previous live version (CM-03,
commit `95c7793`, old data; 141 files, 583 MB). Rollback:
`rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/`.

## Clean-up

- Transfer parts and tarball on the web machine: removed. The unpacked, verified data
  folder is kept.
- Old transfer copy on Swell (`/home/danilocs/g04_scratch/cm04_03/`: tarball + parts from
  mandate 03, 241 MB, no unique data): removed after checking that the site-data folder
  `/home/danilocs/cyclone_monitor_site_data/2026-12-16-b/` is still in place.
- Left in the web machine user's home: the build and smoke logs (`cm04_05_*.log`), as in CM-03.

## Handoff

**What was done:** data copied and verified (92/92), site built from `eacae23`, linted,
data replaced in the output, smoke-tested, rollback copy taken, published, and every
verification above passed. The site on MASTER shows the new catalogue (25,508 cyclones) and
is byte-identical to the build.

**What failed:** the first connection attempt (before Danilo opened the entry-point session)
was refused; stopped as the mandate says, then resumed after Danilo opened it. No rollback
was needed. Nothing changed on the web machine outside the build folder, the new data folder,
the publish folder and its `.prev` copy (plus two logs in the user's home). Swell data and
the catalogue untouched; nothing committed but documentation.

**For the child / Danilo:** open https://master.iag.usp.br/monitor/ with a hard reload
(Cmd+Shift+R) for the visual check. `summary.json` is large: on a slow connection the
first map load can take tens of seconds (37 s measured from the Mac for the file alone).
