# CM-14 — Final handoff

**Published on MASTER on 2026-12-31, 10:38 BRT** ([report](PUBLISH_MASTER.md)) and **accepted by Danilo on the live site the same day: the front is closed.**

**Delivered:** wind at 10 m (0.25°), waves (0.5°) and sea temperature around each cyclone, with its difference from normal; extremes of wind and waves by three definitions, at one
time or as hours of the passage; one window for satellite and ERA5; side menu that hides and widens; wind of the cyclones from the track database, 10 m only.
**For CM-13:** the `passage` command and the method note ([METHODS.md](METHODS.md)) are ready; the command was not run for the whole catalogue.

**Left, none of it needed by the site:**

- Swell, at the next connection of any front: remove `cm14_tmp/publish/` and the `tmux` session `cm14pub`, both made by this front.
- MASTER: old data folders are listed in the report, not deleted; deleting them needs Danilo's authorisation. `2026-12-23-cm11` holds the data of the rollback copy.
- Mac: `~/cm14_site_data/` (5.8 GB) and `~/cm14_publish/`, the same.
- Ideas: I-38 (which waves belong to the cyclone, now in CM-18), I-42 (wind near Greenwich; the pressure of CM-08 may have the same cut, not checked), I-45 (notice at the edge of the data).

The sections below also serve the [review report](../REVIEW_REPORT.md). State of the tasks: [TASKS.md](TASKS.md).

## Problems, assumptions, corrections and deviations

"Checked" = compared by a second method or read in a report with its numbers; "reported" = said by
one side only. Runs on Swell were made by Claude Code on Danilo's Mac; the child conversation reads
its reports and cannot see Swell. Last update: 2026-12-31.

### Problems

| What happened | Effect | What was done | Evidence |
|---|---|---|---|
| The first execution on Swell stopped before the run: the download was projected at 111 h with one connection, above the limit of 72 h | Waves and sea temperature started later | Danilo allowed two connections, up to about 70 h | Checked: [report](RUN_01_REPORT.md), Part A |
| Danilo answered "option A" about the waves; Claude read it as the A of the figure (same time, 1000 km), while on the card A was "trace the waves back" | Claude first followed the wrong rule; it never reached the public site | Asked again on a new card, then the right rule was made | Conversation of 2026-12-22 |
| The first checks of the waves used a p95 rounded in another way | A few points differed | Repeated with the same file as the site: equal at every point | Reported by the child |
| Sea temperature is too cold for sea water at 55 points beside the Antarctic Peninsula (down to −3.45 °C in the mean) | Shown on the site as it is, far from the main area | Not corrected; explained in the site and in the method note | Seen in the climatology and daily fields; the store equals the public copy (checked). That the cause is ERA5 itself is inferred. F10 |
| The sharpness of ERA5's sea temperature jumps in 1995, 2007/2008, 2013 and 2018/2019 | Small patches of different decades cannot be compared | Explained in the site | Checked: F4 |
| Twice, a block for Danilo to paste was sent before the file it needed had reached GitHub | He could have run an old mandate; no sign that it happened | Sent to GitHub right after; since then the push is confirmed first | Reported by the child |
| Swell lost its network on 2026-12-24 (UTC), during the waves run | The run survived; 5,228 times failed and are to be repeated; preview and publication wait | A script repeats them and tests every file | [Check of 2026-12-28](../SWELL_CHECK_2026-12-28.md). The cause of the failures was not read, only inferred |
| One test of the catalogue code (CPS, not of this front) fails in the cloud | None on this front's data | Left out of the local runs, not fixed; the automatic checks on GitHub pass | Reported by the child |
| Swell's network almost stopped on 2026-12-30: the copy to MASTER fell to 30 to 135 KB/s | It would have taken days | With Danilo's choice, the missing fields were made again on GitHub from the public ERA5, at no cost | Checked: waves and SST equal byte by byte; wind differs in 0.19 % of the points of 1996 and 2019, never by more than 0.1 m/s |
| The first files from GitHub did not match Swell's | The run stopped for some hours | One byte of the file header, with no effect on the values; now always the same | Checked |
| GitHub's machines did not start for almost 3 hours, and the MASTER session dropped twice in the night | Publication the next morning instead of the same night | The download no longer depended on the MASTER session | [Report](PUBLISH_MASTER.md) |
| In the change of the extremes, those of the waves used for some minutes the wind's rule | None: found before it was merged | Corrected, then compared again | Checked |

### Change asked after the scope (2026-12-29)

Danilo asked for the wind of the cyclones only at 10 m. It now comes from the track database, for every cyclone instead of
the part that existed in the previous monitor. The 100 m wind and the numbers by quadrant left the site (the second is the mother's
reading of his request, to be shown to him in the preview); the files are kept. Known doubt: 7 of 300 checked values
are lower than ERA5, two by almost 4 m/s. Cause found on 2026-12-30: with the centre just east of Greenwich the source leaves out the wind west of the meridian. Explained on the site, not corrected (IDEAS I-42).

Also asked on 2026-12-29: one window for satellite and ERA5 with checkboxes and dropdowns, arrows for the ERA5 times and a
side menu that hides. Including wind at 0.25°, waves and sea temperature in the same window was the child's choice.

### Waves finished (2026-12-29)

All 61,392 times are there and pass the checks. 1,510 of 25,508 cyclones have no rare wave linked to them. A test in the cloud with
2009 shows why it happens: no wave near them was beyond the p95 of the place. The site now says so instead of showing an empty map.

### Assumptions and choices

| Assumption | Who decided |
|---|---|
| The wind of a cyclone is the one up to 1000 km from the centre; the nearest centre wins | Danilo, on Claude's proposal (F3) |
| The waves of a cyclone are those that, followed back for up to 72 h by mean direction and peak period, were within 1000 km of it. Ignores coasts and islands, can include another system's waves | Danilo, as an approximation; he expects a better method (IDEAS I-38) |
| Limits of 14.4, 17.5, 20 and 25 m/s and 2.5, 3, 3.5 and 4 m. They come from norms and studies on specific operations; 25 m/s has no norm behind it | Danilo, on Claude's proposal (F8) |
| Rarity against the whole year or the same month | Danilo |
| Normal sea temperature is the 1991–2020 mean, warming not removed | Danilo |
| Three bands of rarity: 90 to 95 %, 95 to 99 %, beyond 99 % | Claude |
| Percentiles from all 6-hourly times of 1979–2020, calm days included | Claude |
| Waves at 0.5°, because the public copy only interpolates the points between | Claude, after measuring (F2) |
| Region 20° N – 75° S, 100° W – 40° E. About 94 % of the positions of a set of 6,789 cyclones are inside; **positions outside have no field** | Claude, within Danilo's "whole South Atlantic" (F1) |
| Wind every 6 h, sea temperature once a day: short peaks are missed | Claude |

### Corrections of earlier numbers

- **Size:** the mother estimated 400 GB to read for the wind and 55 GB to keep; measured, 123 GB and
  7.1 GB. Waves: 300 GB estimated, 222 GB measured (F1).
- **Percentiles:** the prototype and the images Danilo approved used preliminary wind and wave
  percentiles. The final wind ones differ by 0.1 to 0.2 m/s in about 90 % of the points, at most
  0.9 m/s (F9). The final wave ones do not exist yet.
- **"Nearest centre wins changes almost nothing"** was measured on 6,789 cyclones and holds only for
  them; the published set has 25,508 (F9).

### Deviations from the plan

| Planned | Done | Why |
|---|---|---|
| Download the wind | Made from ERA5 files already on Swell | They were there and give the same values (largest difference 0.0006 m/s in 24 times, checked); saves 123 GB |
| Start after the CM-11 run and its checks, one job at a time | Wind first, then sea temperature and waves beside it | The wind needs no download. Danilo asked to gain time. LEC rate at most 9 % lower, within the 15 % allowed |
| Waves by the same rule as the wind | Own rule, traced back | Waves travel for days (F3, F7) |
| Joint preview and publication with CM-07 and CM-08 (agreed on 2026-12-22) | Own preview and publication again | Swell went down; Danilo chose on 2026-12-24 to publish the other two first |

### Not verified yet

- Safari, Firefox and real phones.
- The passage was compared between two programs on 9 cyclones of 2009 only, both written by
  Claude from the same rules: this finds programming errors, not a wrong rule.
- The wave rule was not compared with a wave model or with buoys, nor the wind with stations.
- The text of the Navy and safety norms was read by an automatic reader, not in the original.

### Known limitations on the site

ERA5 underestimates the strongest winds and has no gusts, so a place below a limit on the map may have
passed it. Durations count in steps of 6 h. The fields end at 40° E and 100° W: a cyclone that goes further has no colours around it
(seen on the live site in 20050304); the site does not say so.

## For the next front (CM-18: period, energy and origin of the waves)

The mother conversation asked for this on 2026-12-30. Accepted on 2026-12-31; the mother and CM-15 were told.

### Making ERA5 fields on GitHub

- Workflow `ocean-fields.yml` of the catalogue repository, started by hand with a list of years; it reads the public ARCO-ERA5 copy (no key, no Swell).
- **Time:** about 4 minutes for 2019 (wind, three wave fields, SST; 6,205 files, 272 MB); a group of 6 years took 4 to 7 minutes, up to 6 jobs at once.
- **Cost:** none. Standard machines are free in public repositories. Artifacts have a free allowance (0.5 GB for a month, 360 GB-hours): keep them 1 day and delete them after the download.
- **What limits it:** the download from GitHub to the Mac (1.4 MB/s reported on 2026-12-30, so some 3 h for 39 years), cut twice by the network; the session to MASTER,
  which dropped once; and GitHub's queue, which stood still from 18:05 to 20:48 BRT on 2026-12-30.
- **Same bytes as Swell** for waves and SST in every year checked, once byte 9 of the gzip header is fixed at 3 (it changes with the Python version). Wind differs in 0.19 % of the points by
  one step, because Swell made it from other files.
- Cloud conversations cannot open the artifacts (storage host not allowed), so somebody else has to check their content. They cannot create releases either.
- A new field needs an entry in `STORES` (`src/sacatalogue/era5/ocean.py`) and in the workflow's count. A percentile of a new field needs all years together: not made on GitHub so far.

### Origin of the waves: what exists and what was tested

- Rule in use, and its limits: catalogue `docs/ocean-fields.md`, section on `passage/`. Same rule in the site (`lib/passage.ts`), equal at every point checked.
- Compared on 8 cyclones of 2009 (TASKS, F7): same time within 1000 km, up to 48 h later, and traced back. Tracing finds from 1.1 to 3.8 times the points of "same time".
- Seen: for 20090910 a patch near South Africa may be another system's. "Nearest cyclone wins" changed no point and at most 11 point-times in the eight.
- **Not tested:** wind sea and swell apart, land in the way, groups of waves followed in space and time, other limits of distance or hours, buoys, wave models.
- Stored now: height, **peak** period and mean direction, 0.5°, every 6 h. No energy period and no separate swell.
