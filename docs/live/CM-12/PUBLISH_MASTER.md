# CM-12 — Publication on MASTER

- **Mandate 01 (data of CM-10 and CM-11, black and white satellite): PUBLISHED on 2026-12-29, 00:07 BRT. This is the live
  version.** Every check passed. Danilo's look at the live site is pending.
- **Mandate 03 (the map follows the cyclone during the play): published on 2026-12-24, 10:52 BRT.** Replaced since by CM-07 and CM-16.
- **Mandate 02 (CM-12 with the previous data): published on 2026-12-24, 08:54 BRT.** Replaced by mandate 03.

By Claude Code on Danilo's Mac. Host names, users and server paths are omitted. Times are local (BRT).

# Mandate 01 — published 2026-12-29

[MANDATE-01.md](MANDATE-01.md) with amendments 1 to 5. The interrupted first attempt is [further down](#mandate-01--partial-report).

| Item | Value |
|---|---|
| Code | `a656d95`; no later commit on `main` changes `site/`, `scripts/` or `sources.json`. Replaces `c8a6b36` (CM-16), its ancestor |
| Copy | 157 of 157 pieces, each checked on arrival; the last 131 (39.1 GB) from 15:38 to 20:39 on 2026-12-28 |
| Data | folder `2026-12-23-cm11`: **1,230,279 of 1,230,279 files match the manifest**, none missing, none extra (check ended 22:37). Afterwards `sources.json` was replaced by the one of `a656d95` |
| Build | `npm ci`, lint without problems, static build |
| Smoke test | **10/10** |
| Rollback copy `.prev` | the CM-16 site: 374,146 files, same list, all hard links; same sha256 for the 1,743 files outside `data/` |
| `site/out/` against the publish folder | same list, 1,232,022 files; same sha256 for 3,879: all 1,743 outside `data/`, every data file that is not an image or a `.gz`, and 2,000 random data files |
| Space | 1.2 TB free before and after; all published data files are hard links (publication: about 0.1 GB) |

## Route and speed

Same route as amendment 1 (Swell, temporary FTP folder, Mac as a stream, web machine).

- **Test piece** `e_u250_2007-2010`, with `lec-arco` running: 16.8 MB/s from Swell to the FTP; 2.3 MB/s from the FTP to the web machine
  through the Mac. Above the 2 MB/s of amendment 5, so the copy went on.
- **`lec-arco` was not paused.** It was seen advancing at 15:33 (1991-02-14, 46 MB/s, no failures) and not looked at again. The limit was the internet
  connection of the Mac: about 2.2 MB/s until 17:28, then 1.7; about 2.8 or more after Danilo changed network at 19:42. That change cut one
  piece, which was repeated; no other piece failed.
- Swell finished sending at 20:35. The sender ran there by itself; apart from the check and the start, there was no ssh to Swell.

## Live site

`curl -sI`: 200 for `/`, `/about/`, `summary.json`, `era5/meta.json`, `satellite/legend.json`, `notable/cases.json`, `.u8.gz` of 1997 and 2019, `.i16.gz` of
`data/era5/` (1997 and 2019) and of `notable/era5/`, and one WebP. The `.gz` files come as `Content-Type: application/x-gzip` without
`Content-Encoding`; the WebP has no `Content-Type` (known since CM-05). `total_tracks` is 25,508, as in `build_log.json`. The public `sources.json` is the one of
`a656d95`, with `era5_fields`, the `notable_*` entries, `cps_notable` and `explosive_deepening`.

Headless Chrome, 1440 x 900: **no console, page or HTTP error in the map views.** The satellite opens in greyscale and there is no true-colour button in any of them.

| View | Under the cursor |
|---|---|
| 20190612, 2019-09-10 12 UTC, infrared and surface ([30](screens/30_live_2019_ir_surface.webp)) | −43.1 °C; 10.0 m/s, 1020.6 hPa |
| 19970361, 1997-06-15 00 UTC, GridSat and 500 hPa ([31](screens/31_live_1997_ir_500hpa.webp)) | −36.6 °C; 25.1 m/s, 558.1 dam |
| 20190612, water vapour and 250 hPa, in Portuguese ([32](screens/32_live_2019_wv_jet_pt.webp)) | −50.9 °C; 38.6 m/s |
| Catarina, 2004-03-27 12 UTC, in Portuguese ([33](screens/33_live_catarina_pt.webp)) | 18.6 °C; 8.0 m/s, 1013.3 hPa |
| Akará, 2024-02-19 00 UTC, in English ([34](screens/34_live_akara_en.webp)) | −13.9 °C; 7.3 m/s, 1018.9 hPa |

- **Play by satellite times** (20190612): six steps, every 12 h. **Play by ERA5 times** on the same catalogue cyclone: nine steps, every 6 h
  ([35](screens/35_live_play_era5.webp)).
- Switching to Portuguese and opening the resulting link again gives the same cyclone, time and layers. An old `sat=tc` link opens in infrared.

**Not checked:** Safari, Firefox and real phones.

## Deviations and mistakes

- **Swell, 15:33:** the read-only check connected for about 12 s while another session of this Mac (MPAS project) was connected, against AGENTS.md § 9,
  rule 1. The command listed the other connection but did not stop. From then on the start waited for three clear local checks in a row.
- **About 1 h 15 min lost:** the check, build and smoke test ended at 22:43, but the script that waited for them detected itself and never
  ended. It was noticed when Danilo asked, at 23:58.
- Short status checks on the web machine sometimes ran while another connection of this work was open through the shared session.
- A first re-check of the 26 old pieces counted wrongly (the web machine answers in Portuguese) and was not used; the full check covers them.
- While files were being replaced (up to 9 min, until 00:07), the site could mix old and new parts.

**Rollback (not needed):** `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/`.

## Clean-up

Removed: the work folder of this mandate on the web machine and the temporary FTP folder, which was empty. **Listed, not deleted:**

| Where | What | Size |
|---|---|---|
| Web machine | `2026-12-23-cm11` (**live**) | 54 GB |
| Web machine | `2026-12-24-cm16` (data of `.prev`) | 7.8 GB |
| Web machine | `2026-12-24-cm07`, `2026-12-24-cm12`, `2026-12-20-cm05` (older) | 7.8 GB each |
| Web machine | `2026-12-16-b` (older) | 0.5 GB |
| Web machine | small work folders `cm12_02`, `cm12_03` and old logs | not measured |
| Mac | `~/cm10_site_data/`, `~/cm11_site_data/` | 2.0 GB, 1.4 GB |
| Mac | `~/cm05_site_data/`, `~/cm12_transfer/` (scripts and logs) | 52 MB, 22 MB |
| Swell | `~/cm12_tmp/` (scripts and logs) | about 300 kB on 2026-12-28 |

The data folders share their images as hard links: together they take 55 GB, so deleting the older ones frees little. The preview folders
of CM-10 and CM-11 were not searched for beyond the two folders above.

# Mandate 03 — published 2026-12-24

[MANDATE-03.md](MANDATE-03.md). Code only. Swell was not contacted, and the partial data folder of mandate 01 was not touched.

| Item | Value |
|---|---|
| Code | `7966313` (merge of PR #38); in `site/` only `CycloneMap.tsx` differs from `b8ee97b`; PR #34 not included |
| Build | `npm ci`, lint without problems, static build |
| Data | the same live folder `2026-12-24-cm12`: 372,403 files, all hard links |
| Smoke test | **8/8** (the satellite-value test still has nothing to check, as in mandate 02) |
| Rollback copy `.prev` | the site of mandate 02 (`b8ee97b`): 374,145 files, same list, all hard links; same sha256 for the 1,742 files outside `data/` |
| `site/out/` against the publish folder | same list, 374,145 files; same sha256 for 3,876 files: all 1,742 outside `data/`, every non-image data file and 2,000 random data files |

**Play on the live site** (headless Chrome, 1440 x 900, 2x). Distance in pixels between the selected position and the
centre of the map at the end of each step, measured the same way before and after the publication:

| Cyclone | Before (`b8ee97b`) | After (`7966313`) |
|---|---|---|
| Catarina, with satellite ([25](screens/25_play_catarina.webp)) | 33 to 136 | first step 136; the ten following steps 0 to 1 |
| 20190612, from 2019-09-10 00 UTC ([26](screens/26_play_20190612.webp)) | 51 to 137 | twelve steps, 1 to 5 |

HTTP errors: none for Catarina; for 20190612 only the 404 of `data/era5/meta.json`, as expected. No page errors. In the
screenshots the satellite image still belongs to the previous time while the player says "loading the layer…".

**Remark, not corrected here:** when a notable case is opened without a time and play is pressed, the first position is
shown about 135 px left of the centre (1 s at 2x) and the map is centred from the second step on. Seen in Catarina
(three times) and Akará. The map zooms at the moment play is pressed, which probably cancels the first centring; the
cause was not traced in the code. It did not go back to `.prev`, because the site is better than before and nothing else is affected.

**Also noted:** for at least one minute around 10:40, before this publication, the public address did not answer from
Danilo's Mac, while other sites, the IAG one included, did. It was back by 10:42. Cause unknown.

**Not checked:** Safari, Firefox and real phones.

# Mandate 02 — published 2026-12-24

[MANDATE-02.md](MANDATE-02.md). Swell was not contacted, and the partial data folder of mandate 01 was not touched.

| Item | Value |
|---|---|
| Code | `b8ee97b`, built on 2026-12-23 (lint without problems); PR #34 not included |
| Data | new folder `2026-12-24-cm12`: hard links of `2026-12-20-cm05`, with `sources.json` of `b8ee97b` |
| Check against the CM-05 manifest | 372,403 files, same list; only `sources.json` differs, as intended. The old folder's own `sources.json` is unchanged |
| Smoke test | **8/8**. The satellite-value test passes without checking anything, because these data have images only |
| Rollback copy `.prev` | the previous live site (`21eaf2d`), 372,453 files, all hard links |
| Space | 1.2 TB free before; 0.06 GB used by the publication |
| `site/out/` against the publish folder | same list, 374,145 files; same sha256 for all 1,742 files outside `data/`, every non-image data file and 2,000 random data files |
| Live data | `total_tracks` 25,508; live `sources.json` = `b8ee97b`, with `era5_fields` and the three `notable_*` entries |

**`curl -sI`:** 200 for `/`, `/about/`, `summary.json`, `sources.json`, `satellite/legend.json`, `satellite/index/2019.json`,
`notable/cases.json` and two gallery `.gz` files (one ERA5, one satellite). The `.gz` files come as `Content-Type: application/x-gzip`, without
`Content-Encoding`, and the site reads them. `data/era5/meta.json` gives 404, as expected.

**Headless Chrome on the live site** (1440 x 900): the only console error is that 404, in the catalogue.

| View | Result |
|---|---|
| 20190612, 2019-09-10 12 UTC ([20](screens/20_cyclone_2019.webp)) | GOES-16 image; box "This build has no ERA5 fields yet." |
| 19970361, 1997-06-15 00 UTC ([21](screens/21_cyclone_1997.webp)) | GridSat image; same box |
| Catarina, in Portuguese, 2004-03-27 12 UTC ([22](screens/22_gallery_catarina_pt.webp)) | satellite and ERA5; under the cursor 20.6 °C and 6.0 m/s, 1016.6 hPa |
| Akará, in English, 2024-02-19 00 UTC ([23](screens/23_gallery_akara_en.webp)) | satellite and ERA5; under the cursor 14.7 °C and 10.9 m/s, 1001.3 hPa |
| Language switch, About page ([24](screens/24_about_pt.webp)) | both languages |
| Play, pause, direct link | steps through the times, stays where it is paused; the link reopens the same cyclone and time |

Two checks were repeated because the first script was wrong, not the site: Akará was opened with no time selected (so there
is no image to read), and "pause" was pressed after the animation had ended, which starts it again.

**Not checked:** Safari, Firefox, real phones.

**Rollback (not needed):** `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/`.

**Left in place on the web machine:** data folders `2026-12-16-b`, `2026-12-20-cm05`, `2026-12-23-cm11` (partial, mandate 01) and
`2026-12-24-cm12` (live), and the small work folders with scripts and logs of both mandates.

# Mandate 01 — partial report

**Historical: first attempt, 2026-12-23 and 24; finished on 2026-12-29 (above).** Copy interrupted. State on 2026-12-24, 08:35 BRT, by Claude Code on Danilo's Mac, following
[MANDATE-01.md](MANDATE-01.md) and its amendment 1. At that
time the live site was still the previous version.

### State by step

| Step of the mandate | State |
|---|---|
| 1. Space on the web machine | **done**: 1.2 TB and 156 million inodes free (needed: 70 GB and 2 million) |
| 2.1 Hard links of the current images | **done**: 372,268 files in the new data folder `2026-12-23-cm11` |
| 2.2 Copy of the rest | **interrupted**: 26 of 157 pieces, 9.4 of 48.5 GB, each checked against the manifest |
| 2.3 Check of all 1,230,279 files | not started; the manifest is there (sha256 `2724f6a8…c477f7`, same as Swell) |
| 3. Build | code built from `b8ee97b`, lint without problems; data links and smoke test not started |
| 4 to 7. Rollback copy, publication, verification, clean-up | not started |

| Data | Pieces arrived |
|---|---|
| JSON and other small files, `era5/meta.json` | 1 of 1 |
| `era5/msl`, `era5/u10` | 7 of 7, 11 of 11 |
| `era5/u250` | 7 of 11 (until 2006) |
| `era5/` `u500`, `v10`, `v250`, `v500`, `z500` | 0 of 50 |
| `satellite_values/` | 0 of 77 |

**It cannot be finished without Swell.**

When it resumes, `site/out/data/` on the web machine holds the links of mandate 02; step 3 of mandate 01 replaces them.

### What happened

- **23 Dec, 07:40 to 08:06:** first pieces by the route of the mandate, at about 1 MB/s. Four arrived. Nothing was
  copied between 08:06 and 19:43 (Danilo travelling, shared session closed).
- **19:43 to 22:26:** almost no progress (0.02 to 0.1 MB/s). Claude first blamed the SSH port of the lab's entry
  machine. **That was wrong.** Swell's network card (1 Gb/s) was receiving about 81 MB/s, 75 of them from CM-06's
  `lec-arco` (64 connections).
- **22:26:** `lec-arco` paused with Danilo's authorisation, by its own stop command, with no failures. Saved resume
  point: **1990-08-30 12 UTC**. Upload from Swell rose to about 10 MB/s; 22 pieces in 9 minutes, none failed.
- **About 22:35:** the upload stopped in the middle of a piece. At 23:02 Swell and another lab machine did not answer
  the web machine either, and the entry machine's SSH port 22 refused the Mac.

**Cause not known.** Automatic blocking of Danilo's address could explain port 22, and the many connections Claude
opened that day may have contributed. It would not explain why the web machine, with another address, also lost
Swell. A network or power failure is possible too.

### To check when Swell is back

1. **`lec-arco` (CM-06): not known whether it is running.** A script on Swell was to start it again when the upload
   ended or failed, or after 10 h. If Swell was switched off, that script is gone. Tell CM-06 before starting it, so
   that it is not started twice; it resumes from its saved state.
2. The state of `lec-catalogue` (CM-06) and of the CM-14 extraction.

Then go on from piece `e_u250_2007-2010`. Estimate: about 1 h 05 min of copy at 10 MB/s with `lec-arco` paused, and
1 h to 1 h 30 min for the checks and the publication.

### Deviations

- Amendment 1 (route, pause of `lec-arco`, size of the pieces).
- Short status checks on the web machine ran over the shared session while a piece was being sent, so for moments
  there were two connections through it, not one.
- One speed test opened four connections to Swell at once for a few seconds, with synthetic data.

### Left in place

- **Web machine:** the new data folder (partial), the build, and a work folder with scripts and logs in the user's
  home.
- **Mac:** `~/cm12_transfer/` (scripts, logs, list of pieces; no data).
- **Swell:** `~/cm12_tmp/` (scripts and logs).
- **FTP:** the temporary folder with one incomplete piece (24 MB).
