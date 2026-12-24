# CM-12 — Classroom and sharing: handoff

**DRAFT, front still open.** Started on 2026-12-24 with the section below, asked for by the mother conversation
for Danilo's [review report](../REVIEW_REPORT.md). The rest of the handoff comes after the publication on MASTER
and Danilo's final acceptance. Tasks: [TASKS.md](TASKS.md).

## Problems, assumptions, corrections and deviations

**Verified** = checked by this conversation against the source, the files or the running site.
**Reported** = read in another conversation's or agent's report, not checked here.
"On the site" says whether the item changes what a reader sees.

### Problems found and corrected

| # | What | On the site | Who decided | Evidence |
|---|---|---|---|---|
| P1 | Older bug: some times were shown 3 hours late for readers in Brazil, although labelled UTC. Fixed. | Yes, in the live version until this publication | Claude | PR #27; verified in a browser set to the São Paulo time zone |
| P2 | Older bug: a click on the vorticity chart did not select the time. Fixed. | Yes, same | Claude | PR #27; verified |
| P3 | The ERA5 fields of the gallery were first made at about 0.7° (6 cases made here, 13 using the CM-11 fields). Danilo asked for 0.25°, and all 19 were made again the same day. | No: replaced before any publication | First choice Claude, change Danilo | PRs #30, #31, #33; DECISIONS 2026-12-22 |
| P4 | Map cards covered part of some tracks when a cyclone was opened. Fixed. | No: before publication | Claude | PR #33; verified in a browser |
| P5 | Process slip: after a failed merge step, a chained command went on and tried to send unmerged code straight to `main`. GitHub refused it and nothing changed. Commands are now chained so that a failure stops them. | No | Claude's mistake | Reported here from the session; the refused push leaves no trace on GitHub |
| P6 | Danilo wrote "não entendi o que preciso fazer" (2026-12-22): the request had not been clear. It was asked again as one action. | No | Claude's mistake | This front's conversation |
| P7 | During the play the map did not follow the cyclone: it moved only when the cyclone came near the edge. Built like this by Claude, seen by Danilo on the live site, corrected the same day. | Yes, from 2026-12-24 until the publication of mandate 03 | Claude's choice, correction asked by Danilo | PR #38; verified in a browser, desktop and phone size |

### Assumptions

| # | Assumption | Decided by | Risk if wrong |
|---|---|---|---|
| A1 | Danilo's "perfeito" (2026-12-22) was read as yes to the texts, the sources and the satellite and ERA5 round. The texts were later approved in words ("Aprovo os textos") and the sources by a decision card (2026-12-23). | Claude, then confirmed by Danilo | None left for texts and sources. The round itself was not confirmed separately, but its result was in the accepted preview |
| A2 | Using positions, winds, pressures and classes with citation is acceptable although the Navy page states CC BY-ND 3.0 (no derived works), Catarina's table is in a copyrighted AMS article and IBTrACS names no formal licence. No permission was asked of any source. | Danilo, decision card, with these conditions on the card | A source may object; cases can be removed one by one |
| A3 | The published positions are right. They are shown as published, with no correction and no interpolation. | Danilo's compilation; rule of the opening prompt | An error of the source would be repeated |
| A4 | The simple explanations and the case texts were written by Claude and approved by Danilo as a set. No change was asked and the review document has no comment on any single text. | Claude wrote, Danilo approved | A mistake in a text may have passed unnoticed |
| A5 | "Near" in the search of catalogue cyclones from a case is 500 km, on the same dates. The site says that this does not prove it is the same system. | Claude | Low: it is a search aid, no link to catalogue IDs is stored |
| A6 | Play advances in 3-hour stops and waits at most 4 s for images. | Claude | Low: on a slow connection a layer may appear late |

### Deviations from the plan

| # | Planned | Done | Why, and who decided |
|---|---|---|---|
| D1 | First deliver the 6 cases after January 2021 with track and text only, and propose a small round for their layers | All 19 cases have satellite and ERA5 | Little data (under 12 GB to read). Proposed by Claude, accepted by Danilo (see A1) |
| D2 | Layers of the gallery at the resolution of the site (about 0.7°) | 0.25° for the 19 cases; the catalogue cyclones stay at about 0.7° | Danilo |
| D3 | Data are not kept in the code repository in general | The gallery layers (about 61 MB) are in this repository | Claude: small, and independent of the Swell build. It makes every copy of the repository heavier |
| D4 | Heavy processing on Swell | The gallery layers were made in the cloud session, which read 54 GB for the 0.25° fields and stored 24.8 MB | Claude: Swell was busy with CM-06 |
| D5 | Each front with its own acceptance and publication | One preview and one publication for CM-10, CM-11 and CM-12 | Agreed by the fronts, accepted by Danilo on 2026-12-23 |

### Known limitations that the reader meets

- **ERA5 does not show small, intense cyclones well.** At the lowest published pressure, ERA5 is within 9 hPa in
  18 cases, but Catarina has about 1007 hPa against 972 hPa, and 0.25° did not improve it. The wind is weaker than
  published in 17 of 19. The comparison is not exact: the published averaging period of the wind is not stated.
  The site says so in the gallery. Verified.
- **One satellite time is missing** (Raoni, 2021-06-29 12 UTC): the archive has no image. The site shows the
  nearest one and says so. Verified.
- **The Navy tables do not cover the whole life of a cyclone.** The site says so.

### What was checked

- The 17 Navy tables and Catarina's table, value by value, against the published documents: no difference.
- Stored satellite and ERA5 values, by sample: 12 times of each read again from the archives, differences within
  half a storage step.
- The site: automatic checks before every merge, and a look in Chromium at desktop, projector and simulated phone
  sizes.

### What was not checked

- **Anita's positions** were not read again from IBTrACS; they are the copy of 2026-09-14.
- **Real phones and a real projector:** only simulated in a browser. Safari and Firefox were not tried.
- **The texts with students,** the audience they were written for.
- **The full site with all years** was never opened as a whole before the publication: the preview on the Mac had
  images and fields for 2019 and 1997 only (reported by CM-10 and CM-11). The full data set passed its file
  checks on Swell (reported).
- The satellite and ERA5 times outside the two samples of 12 were not compared again with the archives.

### Publication of CM-12 on MASTER (mandate 02)

Published on 2026-12-24, 08:54 BRT, with the data already live; waits for Danilo's acceptance.

- **Deviation:** planned as one publication with CM-10 and CM-11; CM-12 went first because Swell was down. Proposed by
  Claude, decided by Danilo (decision card, 2026-12-24).
- **Effect on the site:** around the catalogue's cyclones there is no ERA5 yet (the box says so), and their satellite
  images have no value under the cursor. The gallery has both.
- **Verified by this conversation at the public address:** the pages answer, the gallery file is identical to the
  repository's, and Catarina opens in Portuguese on a desktop and a simulated phone size, without missing files or
  page errors. The other checks are **reported** in [PUBLISH_MASTER.md](PUBLISH_MASTER.md).
- **Smoke test 8/8, but one of the eight had nothing to check:** the satellite values of the catalogue are not there.
- **Not checked:** Safari, Firefox, real phones.

### Joint publication on MASTER

State on 2026-12-24: **CM-10 and CM-11 not published**. Everything below is **reported** in [PUBLISH_MASTER.md](PUBLISH_MASTER.md) by
Claude Code on the Mac; the old version still being live was confirmed by the coordinator at the public address.

- **Interrupted copy:** 26 of 157 pieces (9.4 of 48.5 GB) arrived and were checked. Swell became unreachable at about
  22:35 BRT on 2026-12-23. Cause unknown; the many connections opened by Claude that day may have contributed.
- **Wrong estimate (Claude):** 2 to 3 hours, from the speed of the CM-05 copy. That copy came from the Mac's disk, not
  from Swell, and the load of CM-06 on Swell's network was not taken into account. Real speed: 0.02 to 1 MB/s before
  CM-06 was paused, about 10 MB/s after.
- **Wrong diagnosis (Claude):** the slowness was first blamed on the entry machine; it was Swell's network, busy with
  CM-06.
- **Deviations authorised by Danilo on 2026-12-23:** route through the lab's FTP server, and pause of a CM-06 job
  (amendment 1 of mandate 01). Whether that job restarted is not known.
- **Deviations not authorised beforehand:** short moments with two connections through the shared session, and one
  speed test with four connections to Swell.
