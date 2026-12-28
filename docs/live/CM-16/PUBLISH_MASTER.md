# CM-16 — Publication on MASTER

**PUBLISHED on 2026-12-24, 19:54 BRT; live site checked right after. Every check of the mandate passed.** Danilo's look at the
live site is pending. Following [MANDATE-01.md](MANDATE-01.md), by Claude Code on Danilo's Mac. Swell was not contacted. Host
names, users and server paths are omitted. Times are local (BRT).

| Item | Value |
|---|---|
| Code | `c8a6b36` (PR #40); 11 files in `site/` differ from `73eedaa`, all under `site/src/` |
| Build | `npm ci`, lint without problems, static build |
| Data | new folder `2026-12-24-cm16`: 372,403 files, same list as `2026-12-24-cm07`, all hard links to it except `sources.json`, which is the one of `c8a6b36`. The `sources.json` of `2026-12-24-cm07` is unchanged |
| Smoke test | **10/10** |
| Rollback copy `.prev` | the site of CM-07 mandate 02 (`73eedaa`): 374,146 files, all hard links; same sha256 for the 1,743 files outside `data/` |
| `site/out/` against the publish folder | same list, 374,146 files; same sha256 for 3,877 files: all 1,743 outside `data/`, every non-image data file and 2,000 random data files |
| Public address | `sources.json` equal to the one of `c8a6b36` |
| Space | 1.2 TB free; the publication used about 0.1 GB or less |

## Live site

Headless Chrome, 1440 x 900. No page errors. The only HTTP or console error is the 404 of `data/era5/meta.json`, for the
catalogue cyclone, as expected.

| Address after `/monitor/` | Result |
|---|---|
| `about/?lang=pt` | 14 groups (6 of data, 8 of methods), all closed at the start ([01](screens/01_about_closed_pt.webp)); each one opens with a click |
| | "Catálogo" credits "Gramcianinov et al. — Gramcianinov, Carolina B."; "Couto de Souza" is nowhere in the group "Rastreamento dos ciclones" ([02](screens/02_about_tracks_credit_pt.webp)) |
| | "espaço de fase" is not in the text nor in the HTML of the page |
| `?lang=pt&c=20200575` | list: "Trajetória (3 h)", "Satélite (12 h)", "ERA5 (sem dados)". With Satélite the play stopped at 30 Jun 00 and 12, 1 Jul 00 and 12 and 2 Jul 00 UTC, and nowhere else ([03](screens/03_satellite_20200575.webp)) |
| `?lang=pt&g=catarina` | "ERA5 (6 h)" turned on the surface field and played from 19 Mar 18 UTC every 6 h ([04](screens/04_era5_catarina.webp)); the first step is centred (0 px), with ERA5 and with the track |

**Not checked:** Safari, Firefox and real phones; the English pages beyond the smoke test.

## Remarks

- The amendment asked for in step 7 was not needed: amendment 4 of [CM-12 mandate 01](../CM-12/MANDATE-01.md) already names
  `a656d95`, which contains `c8a6b36`. The black and white satellite of `a656d95` (CM-10) is **not** in this publication.
- Rollback (not needed): `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/`.
- Only the scripts and logs of this publication were removed from the web machine.

## Data folders on the web machine

No data folder was deleted. Sizes count the hard links in full; together the folders take 18 GB on disk.

| Folder | Size | |
|---|---|---|
| `2026-12-16-b` | 0.5 GB | older |
| `2026-12-20-cm05` | 7.8 GB | older |
| `2026-12-23-cm11` | 17 GB | partial, CM-12 mandate 01 resumes from it; not touched |
| `2026-12-24-cm12` | 7.8 GB | older |
| `2026-12-24-cm07` | 7.8 GB | previous |
| `2026-12-24-cm16` | 7.8 GB | **live** |
