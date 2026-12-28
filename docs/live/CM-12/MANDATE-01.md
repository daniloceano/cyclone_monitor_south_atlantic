# CM-12 — Mandate 01: joint publication of CM-10, CM-11 and CM-12 on MASTER

**Status: authorised.** Danilo accepted the joint preview on 2026-12-23 ("Aceito, pode publicar", decision
card in the CM-11 conversation).

**Gallery sources: approved.** On 2026-12-23 Danilo chose "Sim, publicar com citação": all 19 cases are
published, with only positions, winds, pressures and classes, and the source cited in each case.

For **Claude Code on Danilo's Mac**. One publication for three fronts: satellite as data (CM-10),
ERA5 fields (CM-11), classroom and sharing (CM-12). Scope is only what is written here. Rules:
`AGENTS.md`, [`docs/deployment-master.md`](../../deployment-master.md), `DECISIONS.md` (2026-12-13):
no `sudo`, no package installs, no change to Apache, firewall or SSH, no new SSH keys or SSH config on
any machine. Host names, users and server paths of MASTER never go into this repository: same access
and folders as [CM-05](../CM-05/PUBLISH_MASTER.md).

**Access:** Danilo opens the session to the entry point himself (password and authenticator) with SSH
connection sharing. Reuse **only** that shared connection, **one connection at a time**. Never type
into or browse the entry point's menu, never ask for or store a password. If a step would need a new
login, stop and ask him to reopen the session. The copy takes about 2 to 3 hours: tell him at the start
that the session and the Mac must stay open (use `caffeinate`).

## Context

- **Code:** commit `b8ee97b`, the one of the preview. Later commits on `main` count only if
  `git diff --stat b8ee97b origin/main -- site/` is empty; build `b8ee97b` in any case, unless an
  amendment at the end of this file names another commit. PR #34 (CM-07) must **not** be included.
- **Data:** Swell `/home/danilocs/cyclone_monitor_site_data/2026-12-23-cm11/` (`data/`, 1,230,279 files,
  54.5 GB, `MANIFEST.sha256.txt`). See [CM-11's report](../CM-11/RUN_01_REPORT.md), Part B, step 6.
- The web machine already holds the 372,268 WebP images, in its data folder `2026-12-20-cm05`. New to
  copy: `satellite_values/` (20.6 GB), `era5/` (26.4 GB) and the JSON files (0.6 GB), 47.6 GB.
- The gallery files (`notable/`, about 61 MB) come with the code, not with the data.
- The Mac has about 14 GB free: **the data pass through it as a stream and are never stored there.**

## Do

1. **Space on the web machine (read only):** `df -h` and `df -i` of the filesystem of the build, data and
   publish folders. Needed: **70 GB free and 2 million free inodes**. If less, stop and report; publish
   nothing.
2. **Data folder on the web machine**, `site_data/2026-12-23-cm11/`, beside the current one:
   1. Hard links of the images of the current folder: `satellite/{ir,wv,tc}/` only (`cp -al`). The
      CM-05 folder itself is not changed.
   2. The rest from Swell, streamed Swell → Mac → web machine with `tar`, one stream at a time, in pieces
      that can be repeated alone: (a) everything outside `satellite/{ir,wv,tc}/`, `satellite_values/` and
      `era5/`; (b) `satellite_values/` by product and groups of years; (c) `era5/` by field. Aim at
      1 to 4 GB per piece. Unpack each piece as it arrives; a piece counts as done only when both ends
      of the pipe exit 0 and its files match the manifest lines of that piece. Repeat a failed piece.
   3. Copy `MANIFEST.sha256.txt` and check **all 1,230,279 files** against it, with no extra and no
      missing file. Any mismatch that a repeated piece does not solve: stop.
3. **Build on the web machine**, as in CM-05 (same build folder, in the background with a log): checkout of
   the commit above, `npm ci`, `npm run lint`,
   `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`. Replace `site/out/data/` by hard links of
   the verified folder (`rsync -a --delete --link-dest`). Git's `site/public/data/` is not touched. Then
   `BASE_PATH=/monitor npm run test:smoke`: **8/8**. Any failure: stop, publish nothing.
4. **Rollback copy:** today's live site to `<PUBLISH_DIR>.prev/` **as hard links**, as in
   [CM-05 mandate 05](../CM-05/MANDATE-05.md), Part A, step 3.
5. **Publish:** `rsync -a --delete -H --link-dest=<data folder> site/out/ <PUBLISH_DIR>/`, or an equivalent
   that keeps `data/` as hard links. Check with `du` that the space did not double.
6. **Verify:**
   - same file list in `site/out/` and `<PUBLISH_DIR>/`; same sha256 for every file outside `data/` and for
     a random 2,000 files of `data/`;
   - `curl -sI` gives 200 for `/monitor/`, `/monitor/about/`, `/monitor/data/summary.json`,
     `/monitor/data/era5/meta.json`, `/monitor/data/satellite/legend.json`, `/monitor/notable/cases.json`,
     one `.u8.gz` of 1997 and one of 2019, one `.i16.gz` of `data/era5/` and one of `notable/era5/`, and one
     WebP. Record the `Content-Type` and `Content-Encoding` of the `.gz` files. The site reads them with or
     without `Content-Encoding: gzip`; do not change Apache;
   - live `summary.json` has the `counts.tracks` of `build_log.json`; live `sources.json` has `era5_fields`
     and the `notable_*` entries;
   - headless Chrome on the live site, with no console error and with a value under the cursor in each:
     cyclone 20190612 (infrared and ERA5 surface), cyclone 19970361 (GridSat and ERA5 500 hPa), the gallery
     with Catarina (satellite and ERA5) and with Akará, the site in Portuguese and in English, a direct
     link that reopens the same view, and the play button for a few steps.

   If anything is wrong: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` and report.
7. **Clean-up:** remove only the scripts and temporary files you created on the web machine. **List, do not
   delete**, with sizes: on the Mac, `~/cm10_site_data/`, `~/cm11_site_data/` and the preview folders; on the
   web machine, the older data folders.

## Do not

- Change anything on the web machine other than the build folder, the new data folder, the publish folder
  and its `.prev`. Delete any data folder there, or the CM-05 coloured images anywhere (CM-10, T6, needs
  Danilo's own decision after the acceptance).
- Touch Swell data, the catalogue or any running job there; read the build folder with one stream only.
- Commit data. Merge PR #34.

## Report

`docs/live/CM-12/PUBLISH_MASTER.md` on `main` (commit, date, space before and after, route and speed, checks,
counts, rollback copy, clean-up list), screenshots of the live site in `docs/live/CM-12/screens/` (WebP, under
500 kB), and a line in [TASKS.md](TASKS.md). No host names, users or server paths of MASTER.

Then tell Danilo, in Portuguese and in a few lines, whether the live site is the version he accepted, and ask
him to open https://master.iag.usp.br/monitor/ with a hard reload (Cmd+Shift+R) and look at one recent
cyclone, one of the 1990s and one notable case.

## Amendment 1 (2026-12-23, authorised by Danilo in the Claude Code conversation; recorded 2026-12-24)

1. **Route of step 2.2.** Swell → lab FTP server → Mac (stream only) → web machine, instead of Swell → Mac → web
   machine. Pieces wait in a temporary FTP folder used only for this copy, at most about 6 at a time, and each is
   deleted once its files match the manifest on the web machine. The FTP has no encryption; the data are public.
   The FTP password was entered by Danilo on his Mac and is not stored on Swell or in this repository.
2. **CM-06's `lec-arco` paused** while the data leave Swell, then started again with its own script. This is an
   exception to "do not touch any running job"; `lec-catalogue` and the CM-14 extraction were not touched.
3. **Size of the pieces:** up to 0.4 GB, not 1 to 4 GB, because the network was unstable (Claude's choice).

**Since 2026-12-24: no automatic attempt to reach Swell** (Danilo: it could make a possible block worse). The
copy goes on only when Danilo says that Swell is back, with one reused connection.

## Amendment 2 (2026-12-24)

- **Commit:** `7966313`, merge of PR #38 (map follows the cyclone during the play), not `b8ee97b`.
- CM-12 is already live ([mandate 02](MANDATE-02.md)); this mandate now publishes the data of CM-10 and CM-11.
- Access to Swell follows `AGENTS.md`, section 9, which prevails over the text above.

## Amendment 3 (2026-12-24)

So that this mandate does not undo the publication of CM-07 and CM-08 ([report](../CM-07/PUBLISH_MASTER.md)):

- **Commit:** `73eedaa` instead of `7966313`. It contains PR #34 and PR #36, so "PR #34 must not be included" no longer applies.
- **Smoke test:** 10/10 instead of 8/8.
- **`sources.json`:** the one of `73eedaa` (`data/metadata/sources.json`), not the one that comes from Swell. It is the only
  file that may differ from `MANIFEST.sha256.txt`.

## Amendment 4 (2026-12-24, CM-10)

So that this mandate also carries Danilo's black-and-white satellite (CM-10, PR #39) and does not undo CM-16:

- **Commit:** `a656d95` (merge of PR #39) instead of `73eedaa`. It contains `73eedaa` (CM-07, CM-08) and `c8a6b36` (CM-16),
  so CM-16 mandate 01, step 7, needs no further amendment. If a newer commit is live when this runs, use the newest `main`.
- **Smoke test:** 10/10.
- **`sources.json`:** the one of `a656d95`, which has `cps_notable` and `explosive_deepening` (checked 2026-12-24).
- What changes on the site: infrared and water vapour in greyscale by default, no true-colour button. **No data is
  deleted**: the true-colour images stay on MASTER and Swell, and nothing extra has to be copied for them.
- Access to Swell still follows `AGENTS.md`, section 9.

## Amendment 5 (2026-12-28, CM-10): resuming after Swell's return

Danilo said on 2026-12-28 that Swell is back. **Start only when the mother conversation says it is this mandate's turn**, and not before the unknown login on
Swell seen on 2026-12-28 has been identified ([check](../SWELL_CHECK_2026-12-28.md)):
CM-06 makes the first read-only check of Swell for all fronts, and only one connection at a time is allowed.

1. **Commit:** still `a656d95`, unless `main` has a newer commit that changes `site/`, `scripts/` or
   `data/metadata/sources.json` (on 2026-12-28 there is none: only docs after it). Live today: `c8a6b36` (CM-16,
   [report](../CM-16/PUBLISH_MASTER.md)); `a656d95` contains it and `73eedaa` (checked with `git merge-base`). Before
   building, check on the web machine that the live site is still `c8a6b36`; if it is a later one, it must be an
   ancestor of the commit you build, otherwise stop and ask.
2. **Read-only first** (AGENTS.md § 9): on the web machine, which pieces are already there and match the manifest (26
   of 157 according to [the report](PUBLISH_MASTER.md)); on Swell, in the same single connection, what is running
   (`lec-arco`, `lec-catalogue`, the CM-14 extraction) and the free space. Report this before copying.
3. **`lec-arco` and the speed test** (mother conversation, 2026-12-28). `lec-arco` and the CM-14 waves keep running.
   1. Copy **one single piece** (up to 0.4 GB) with them running, and measure the speed.
   2. **2 MB/s or more:** go on to the end at that pace.
   3. **Below 2 MB/s:** pause `lec-arco` **once**, for **at most 2 hours** (Danilo, decision card, 2026-12-28 14:29 BRT:
      "Pode pausar, se precisar"). Tell CM-06 before and after (through Danilo); pause by its own stop command; record
      the speed measured and the times. The CM-14 waves are **not** paused.
   4. Start `lec-arco` again with its own script when the copy ends or when the 2 hours are up, whichever comes first,
      and check that it advances from the saved point. **The copy does not stop in the middle:** pieces left at that
      moment go on with `lec-arco` running, at the slower pace. No second pause without a new ok from Danilo.
4. **Copy:** go on from the first piece that is missing or does not match (expected `e_u250_2007-2010`), same route and
   piece size as amendment 1. Repeat the piece that was cut. The old sending script has already ended on its own, so
   nothing runs twice. Then remove the incomplete piece in the temporary FTP folder.
5. **Images:** the hard links of `satellite/{ir,wv,tc}/` may come from the live folder `2026-12-24-cm16` or from
   `2026-12-20-cm05`; they are the same files. True colour stays in the data even though the site no longer shows it.
6. **Smoke 10/10; `sources.json` of `a656d95`.** `.prev` is the live CM-16 site.
7. In the live check of step 6, also: the satellite opens in **black and white** with no true-colour button, and the
   play of a cyclone with satellite runs a few steps. Also the play **by ERA5 times** on a catalogue cyclone with ERA5 (CM-16
   could test it only with test files).
8. **As soon as Swell is no longer needed** (end of the copy, before the build and publication): tell Danilo in one line,
   so that the mother conversation and CM-14 (next to connect) know, and say whether `lec-arco` is running (if it was
   paused, that it was started again and advances).
