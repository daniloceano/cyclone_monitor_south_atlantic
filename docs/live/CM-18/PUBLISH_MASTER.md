# CM-18 — Publication on MASTER (mandate 01)

**PUBLISHED on 2026-12-31, 16:19 BRT. This is the live version.** Every check passed. Waiting for Danilo's look at the live site.
By Claude Code on Danilo's Mac. Host names, users and server paths of MASTER are omitted. Times are local (BRT). Swell was not contacted.

## Report

| Item | Value |
|---|---|
| Code | `d5ead62`; replaces `3aeda71`, its ancestor. Site and data code are those of PR #51 (`9021275`): no change in `site/`, `scripts/` or `data/` after it |
| What else entered | `sources.json` and `SOURCES.md` of the commit; the `video/` folder of CM-17 is in the checkout, not in the site |
| Data | folder `2026-12-31-cm18`: live folder `2026-12-29-cm14` as hard links, plus 61,393 new files (61,392 of `waves/te/`, one depth) |
| Changed files | `waves/meta.json` (entries `te` and `depth`, and its `generated_at`), `sources.json`, `SOURCES.md`; every other file of the live folder is the same link (1,491,599 checked) |
| Fields | GitHub, 1979–2021, 4 groups of at most 11 years; 43 of 43 lists equal to `publish/te_years.txt`; no year failed; artifacts deleted (0 left) |
| Checks on MASTER | 61,392 of 61,392 `te` files match, none missing, none extra; depth and `meta.json` match `publish/sha256.txt` |
| Build | `npm ci`, lint, static build; `out/data/` all hard links of the new folder |
| Smoke test | **10/10** |
| Publication | 16:14:36 to 16:20:23; file list identical (1,554,738), `publish/data` the same links as the new folder, sha256 identical for 4,841 files |
| Rollback copy `.prev` | the `3aeda71` site, 1,493,345 files, all hard links. Command: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` |
| Space | 1.1 TB and 155 million inodes free |
| Cost | none |

Times: download and check 15:39–15:58, copy to MASTER 16:00–16:03 (about 1 GB), build 16:08, smoke test 16:14.

## Live site (headless Chrome, 1440 x 900)

**No console, page or HTTP error in any view.** Files checked with `curl`: 200 and the expected sha256 for `waves/meta.json`, the depth and one `te` file of 1985 and of 2019.

- 20190612 at 2019-09-10 12 UTC, `era=period` and `era=energy`, Portuguese and English: value under the cursor, colour scale inside the window, previous and next arrows, explanation opens. Stripes seen along the coast in the energy.
- By hand: 27 kW/m with 2.7 m and 7 s gives 0.4906 × 2.7² × 7 = 25.0; with the rounding of the two inputs, 22.4 to 27.8. The same holds for 13 of 13 points read.
- Energy of 19850507 (58 kW/m, 3.5 m, 10 s) and of 20050304; on 14 May 2005 the notice of the end of the data shows.
- With a time chosen, the whole orange line is over the satellite; a dot under the line was clicked and changed the time (10 Sep 12 h to 9 Sep 08 h).
- Catarina: the white dashed line shows over the satellite, between the dots.
- CM-14: the 36 views of its publication give **the same 36 values** as this morning; the arrows of wind, waves and SST change time and value.
- Screenshots: `screens/live_*.webp`.
- **Not checked:** Safari, Firefox, real phones.

## Deviations

- First attempt stopped at 15:35 with no shared MASTER session on the Mac (record below); resumed when Danilo opened it. It did not drop afterwards.
- `.prev` was made with `cp -al` of the publish folder (the old `.prev` removed after), not with `rsync`, so that it is exactly today's site.
- Added in the new data folder: `MANIFEST.added.sha256.txt` (61,396 lines: new and changed files). The two other manifests there are links inherited from CM-14 and describe that folder.
- The Mac was on battery at least at the start.
- While files were being replaced (up to 5 minutes, until 16:19), the site could mix old and new parts.

## Clean-up

Removed: this mandate's work folder on the web machine, the artifacts on GitHub. No temporary file on Swell.

**Kept on the Mac:** `~/cm18_publish/` (scripts, logs, checksum lists and `x/`, the 961 MB of `te`). Swell has neither `te` nor the depth: at the next connection of any front they can be copied from here, or made again as in the mandate.

**Listed, not deleted.** Web machine, a file shared by hard links counted once, in the first folder:

| Folder | What | Size |
|---|---|---|
| `2026-12-31-cm18` | **live** | 65 GB (most of it shared with the folders below) |
| `2026-12-29-cm14` | data of `.prev` | 71 MB beyond it |
| `2026-12-23-cm11` | older | 769 MB |
| `2026-12-20-cm05` | older | 650 MB |
| `2026-12-16-b` | older | 544 MB |
| `2026-12-24-cm07`, `-cm12`, `-cm16` | older | 18 MB each |

---

## First attempt, stopped before step 1

**STOPPED on 2026-12-31, 15:33 BRT, before step 1: no shared MASTER session on the Mac. Nothing published; the live site was not touched.**
By Claude Code on Danilo's Mac. Times are local (BRT).

### State

- `ssh -O check` of the shared session fails: no control socket and no `ssh` process on the Mac. No login was tried. Cause not known
  (never opened on this Mac, closed, or expired).
- Swell was not contacted. MASTER was not reached.
- Done, on the Mac only: `main` updated (`f7cba6e`); mandate is "authorised"; `gh` signed in; 52 GB free on the Mac.
  `3aeda71` is an ancestor of `main` (the live commit is still to be read on the web machine).
- **Not started:** every step of the mandate, including 2019 from GitHub. No workflow run, no download, no artifact deleted.

### To resume

1. Danilo opens the shared session (entry point, password and authenticator), and connects the charger (the Mac was on battery).
2. Claude Code starts at step 1. The 2019 artifact of run 52980833128 expires on 2027-01-01 about 11:20; after that, run it again.
