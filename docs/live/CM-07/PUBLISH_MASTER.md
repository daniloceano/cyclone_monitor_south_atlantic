# CM-07 and CM-08 — Publication on MASTER

**PUBLISHED on 2026-12-24, 13:36 BRT; live site checked the same day, about 16:50. The live site is right.** Danilo looked at
it and accepted it on 2026-12-24. Following
[MANDATE-02.md](MANDATE-02.md), by Claude Code on Danilo's Mac. Swell was not contacted. Host names, users and server
paths are omitted. Times are local (BRT).

| Item | Value |
|---|---|
| Code | `73eedaa` (PR #34 of CM-07 and PR #36 of CM-08); 22 files in `site/` differ from `7966313`, none in `site/public/data/` |
| Build | `npm ci`, lint without problems, static build |
| Data | new folder `2026-12-24-cm07`: 372,403 files, same list as `2026-12-24-cm12`, all hard links to it except `sources.json`, which is the one of `73eedaa`. The `sources.json` of `2026-12-24-cm12` is unchanged |
| Smoke test | **10/10**; every explosive cyclone exists in the catalogue. The satellite-value test still has nothing to check in the catalogue data (images only) |
| Rollback copy `.prev` | the site of CM-12 mandate 03 (`7966313`): 374,145 files, all hard links; same sha256 for the 1,742 files outside `data/` |
| `site/out/` against the publish folder | same list, 374,146 files; same sha256 for 3,878 files: all 1,743 outside `data/`, every non-image data file and 2,000 random data files |
| Outside `data/` | `explosive/explosive.json` and `notable/cps.json` arrived; read from the public address, both and `sources.json` are equal to `73eedaa` |
| Space | 1.2 TB free; the publication used about 0.01 GB |

## Live site

Headless Chrome, 1440 x 900. No page errors. The only HTTP or console error is the 404 of `data/era5/meta.json`, in the three
views of a catalogue cyclone, as expected.

| Address after `/monitor/` | Result |
|---|---|
| `?lang=pt&g=catarina` | "Classe CPS" beside "Classe publicada" ([01](screens/01_catarina_table_pt.webp)); phase diagrams below ([02](screens/02_catarina_cps_pt.webp)) |
| `?lang=en&g=akara` | the same in English ([03](screens/03_akara_cps_en.webp)) |
| `?lang=pt&ex=1&r=all` | 2,570 cyclones ([04](screens/04_explosive_filter.webp)) |
| `?lang=pt&ex=1&c=20200575` | 2.3 times the threshold, 30 Jun 2020 12 UTC to 1 Jul 2020 12 UTC ([05](screens/05_explosive_20200575.webp)) |
| `?lang=pt&c=20140030` | "Ciclone explosivo: Não" ([06](screens/06_not_explosive_20140030.webp)) |
| `?lang=pt&c=20201071&r=all` | "Sem avaliação (muito curto)" ([07](screens/07_not_assessed_20201071.webp)) |
| `about/`, in both languages | section on explosive cyclones; sources `explosive_deepening` and `cps_notable`, inside the lists that open with a click ([08](screens/08_about_sources_pt.webp)) |
| Play of Catarina | eleven steps in the centre of the map, 0 to 7 px ([09](screens/09_play_catarina.webp)); the first one 135 px to the left, the remark already in [CM-12](../CM-12/PUBLISH_MASTER.md) |

**Not checked:** Safari, Firefox and real phones.

## Remarks

- The live checks came about three hours after the publication: the command with which Claude waited for its end had a
  mistake and never finished. The publication itself took two minutes and was not affected.
- Rollback (not needed): `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/`.

## Data folders on the web machine

Nothing was deleted. Sizes count the hard links in full; together the folders take 18 GB on disk.

| Folder | Files | Size | |
|---|---|---|---|
| `2026-12-16-b` | 93 | 0.5 GB | older |
| `2026-12-20-cm05` | 372,403 | 7.8 GB | older |
| `2026-12-23-cm11` | 536,090 | 17 GB | partial, CM-12 mandate 01 resumes from it; not touched |
| `2026-12-24-cm12` | 372,403 | 7.8 GB | previous |
| `2026-12-24-cm07` | 372,403 | 7.8 GB | **live** |
