# CM-13 — Publication on MASTER (mandate 01)

**PUBLISHED on 2026-12-31, 20:00 BRT. This is the live version.** Every check of the mandate passed; one framing defect found on the comparison map (below).
Waiting for Danilo's look at the live site. By Claude Code on Danilo's Mac. Host names, users and server paths of MASTER are omitted. Times are local (BRT).
Swell was not contacted.

## Found on the live site: the comparison map cuts the second cyclone

With two cyclones chosen, the map of "Compare two cyclones" frames only the first one; part of the second can be outside (20090712 and 20190612, in either
order: the second one does not fit, 2 of 2 tries each). Each cyclone alone fits. Zooming out shows both; table, charts and CSV are right. It is in the code
that was published (not caused by the publication), so the site was **kept**, not rolled back. To fix in the next site change (`Fit` in
`site/src/components/analysis/CompareView.tsx`; cause not investigated).

## Report

| Item | Value |
|---|---|
| Code | `c857bc8` (merge of PR #53); replaces `d5ead62`, its ancestor, checked on the web machine (the live site was its build) |
| What else entered | only CM-13: PRs #52 and #53 (new page, downloads on, About in Data and Methods, header on phones, waves stop at land) and documents |
| Data | folder `2026-12-31-cm13`: `2026-12-31-cm18` as hard links (1,552,995 files, same number), with `sources.json` and `SOURCES.md` of the commit; the live folder's two files kept their sha256 |
| Data did not change | live `summary.json`: 25,508 cyclones, IDs 19790001 to 20201216; hash of the live `details/*.json` = `input_sha256` of `analysis/meta.json` |
| Build | `npm ci`, lint, static build; `out/data/` all hard links of the new folder |
| Tests | `test:analysis` **10/10** (on the Mac, see deviations); smoke test **11/11** |
| Publication | 19:55:52 to 20:01:21; file list identical (1,554,747), `publish/data` the same links as the new folder, sha256 identical for 3,851 files |
| Rollback copy `.prev` | the `d5ead62` site, 1,554,738 files, all hard links. Command: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` |
| Space | 1.1 TB and 155 million inodes free, before and after |
| Cost | none |

## Live site (headless Chrome, 1440 x 900 and 390 x 800)

**No console, page or HTTP error in any view.**

- `analysis/?p=santos`, Portuguese and English: map with colours, **583** cyclones within 500 km, **13.9 per year**; a click elsewhere gives 113.2 per year; Winter changes the map (6,966 cyclones).
- `analysis/?a=stats&c=20090712`, both languages: every chart, the cyclone marked; the list downloads as CSV, 25,508 rows, with sources in the first lines.
- `analysis/?a=compare&c=20090712&c2=20190612`, both languages: table, two charts, map (defect above); CSV of 20090712, 160 hours. The CSV says that the updated tracks are not published yet.
- Map filtered to June–August → "Maps and statistics" → back: the filter stays (937 cyclones born over South America).
- `about/#data` and `about/#methods`; 20090712, wave extremes, hours in the passage: opens (under the cursor "up to 4.9 m · 6 h above p95 of the year").
- `analysis/tracks.bin.gz` by `curl`: 200, sha256 of the repository, no `Content-Encoding`. Live `sources.json` is the commit's.
- Layers of CM-14 and CM-18: the 36 views give **the same 36 values** as at the CM-18 publication; period and energy the same values; arrows change time and value; the track line can be clicked.
- Phone size: map, the three tabs and About have no horizontal overflow.
- Screenshots: `screens/live_*.webp`.
- **Not checked:** Safari, Firefox, real phones.

## Deviations

- `test:analysis` needs a newer Node than the web machine's (20); it ran on the Mac (Node 25) on the same commit.
- `.prev` was made with `cp -al` of the publish folder (the old `.prev` removed after), not with `rsync`, so that it is exactly the site of before.
- The Mac was on battery at the start.
- While files were being replaced (about 5 minutes, until 20:00), the site could mix old and new parts.

## Clean-up

Removed: this mandate's work folder on the web machine. No temporary file on Swell. Kept on the Mac: `~/cm13_publish/` (scripts and logs, small).
`~/cm18_publish/` was not touched.

**Listed, not deleted.** Web machine, a file shared by hard links counted once, in the first folder that holds it:

| Folder | What | Size |
|---|---|---|
| `2026-12-31-cm18` | data of `.prev` | 65 GB (most of it shared with the live folder) |
| `2026-12-31-cm13` | **live** | 73 MB beyond it |
| `2026-12-29-cm14` | older | 71 MB |
| `2026-12-23-cm11` | older | 769 MB |
| `2026-12-24-cm16` | older | 649 MB |
| `2026-12-16-b` | older | 544 MB |
| `2026-12-24-cm07`, `-cm12`, `2026-12-20-cm05` | older | 18 MB each |

## Mandate 02 (2026-12-31): the adjustments

**PUBLISHED on 2026-12-31, 22:12 BRT. This is the live version.** Every check of [MANDATE-02.md](MANDATE-02.md) passed; the site was not rolled back.
Waiting for Danilo's look. By Claude Code on Danilo's Mac, through the MASTER session Danilo had open. Swell was not contacted.

| Item | Value |
|---|---|
| Code | `199f554` (`main`; site files as in the merge of PR #56, `d991e13`); replaces `c857bc8`, its ancestor, checked on the web machine (the live site was its build) |
| What else entered | only CM-13: PRs #54, #55 and #56 and documents |
| Data | folder `2026-12-31-cm13b`: `2026-12-31-cm13` as hard links (1,552,995 files, same number), with `sources.json` and `SOURCES.md` of the commit; the previous live folder's files kept their sha256 |
| Data did not change | live `summary.json`: 25,508 cyclones, IDs 19790001 to 20201216; the digest of the live `details/*.json` = `input_sha256` of `analysis/meta.json` |
| Build | `npm ci`, lint, static build; `out/data/` all hard links of the new folder |
| Tests | `test:analysis` **20/20** (on the Mac, Node 25); smoke test **11/11** |
| Publication | 22:07:44 to 22:13:28; file list identical (1,554,751), `publish/data` the same links as the new folder, sha256 identical for 3,855 files |
| Rollback copy `.prev` | the `c857bc8` site (mandate 01), 1,554,747 files, all hard links. Command: `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` |
| Space | 1.1 TB and 155 million inodes free, before and after |
| Cost | none |

### Live site (headless Chrome, 1440 x 900 and 390 x 800, Portuguese and English)

**No console, page or HTTP error in any view.**

- `analysis/?a=stats`: **25,508** cyclones, years as a line, nine charts and the phases; median of the highest waves **6.0 m**, of the wind **18.5 m/s**.
- Two groups: A **324**, B **630**, table of the two; median of the waves **4.9** and **6.6 m**. A season chosen with B active changed only B (410);
  "Stop comparing" removed it; the list downloads as CSV (410 rows, sources in the first lines).
- Phase and type: **33** cyclones and the notice about the type.
- SAM positive (**4,607**) and negative (**3,294**), map of the difference, "clear difference in **29%**"; the button El Niño (A) and La Niña (B) gives
  **6,913** and **7,026**.
- `analysis/?k=peak`: map with colours.
- Two cyclones: **both** tracks inside the map, in both orders, 8 of 8 tries. The defect of mandate 01 is fixed.
- Santos **583** cyclones, **13.9 per year**; a click elsewhere 114.0 per year; Winter 6,966 cyclones; map filter → "Maps and statistics" → back keeps it (937).
- About (Data, Methods); 20090712 wave hours; CSV of one cyclone; layers of CM-14 and CM-18: the 36 views give the same 36 values as at the CM-18
  publication; period and energy, arrows, click on the track and gallery as before.
- `analysis/fields.bin.gz` by `curl`: 200, sha256 of `fields.json`; `tracks.bin.gz` and `modes.json` identical to the repository; live `sources.json`
  is the commit's. No `Content-Encoding`.
- Phone size, seven views: no horizontal overflow.
- Screenshots: `screens/live2_*.webp`.

**Safari** (on the Mac), second address (two groups): the page opens with A 324 and B 630, the table shows the same numbers and the years line is drawn.
Only the top of the page was looked at. Firefox is not installed. Real phones: not checked.

### Seen, not fixed

- The symbol before "Download" (`⭳`, `DownloadButton.tsx`) shows as an empty narrow box in Safari and in the Chrome screenshots. Cosmetic.
- The notice about the type says CPS is known for 6,047 cyclones; T10 in [TASKS.md](TASKS.md) notes 6,059. Explained by the child, 2027-01-01: 6,059 are the cyclones of the previous catalogue, 12 of them have no CPS data; the page is right and the note was corrected.

### Clean-up

Removed: this mandate's work folder on the web machine. Kept on the Mac: `~/cm13b_publish/` (scripts and logs). A Safari tab with the site was left open.

**Listed, not deleted.** Web machine, a file shared by hard links counted once, in the first folder that holds it:

| Folder | What | Size |
|---|---|---|
| `2026-12-31-cm13b` | **live** | 65 GB (most of it shared with the older ones) |
| `2026-12-31-cm13` | data of `.prev` | 73 MB beyond it |
| `2026-12-31-cm18` | older | 73 MB |
| `2026-12-29-cm14` | older | 71 MB |
| `2026-12-23-cm11` | older | 769 MB |
| `2026-12-24-cm16` | older | 649 MB |
| `2026-12-16-b` | older | 544 MB |
| `2026-12-24-cm07`, `-cm12`, `2026-12-20-cm05` | older | 18 MB each |
