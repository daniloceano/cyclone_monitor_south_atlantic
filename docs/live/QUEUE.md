# Queue — macro-stages and fronts

Maintained by the mother conversation. Child conversations update only the state line
of their own front. Rules: [AGENTS.md](../../AGENTS.md).

States: `active` · `waiting` · `done` · `not-opened` (proposed, needs Danilo's
authorisation to open) · `discontinued` · `cancelled`.

_Last updated: 2026-12-28 (after the read-only check of Swell)._

> **Swell is back; it only lost its network, about 22:35 (Brasília) on 23 December to 28 December, and did not reboot.**
> Cause unknown. [Check of 2026-12-28](SWELL_CHECK_2026-12-28.md). Rule: [AGENTS.md § 9](../../AGENTS.md#9-access-to-swell).
> **No new connection for now:** a login of Danilo's user, open since about 14:13, was not identified yet. Only the
> mother says when each front may connect.
>
> **Order (mother, 2026-12-28):**
>
> 1. **LEC (CM-06) and waves (CM-14) stay as they are.** Both went through the outage by themselves and are running, so
>    nothing is being restarted and stopping one would only lose time. **No third heavy run starts.** Projected ends, from
>    the runs themselves and without the failures to redo: waves 3 January about 09:00, LEC 3 January about 21:00 (Brasília).
>    CM-14 estimates that the waves may end already on 29 December (at the speed before the outage; not measured today).
> 2. **Short connections before the long one:** CM-14 leaves on Swell a script that waits for the waves to end, repeats their failed
>    times and checks them ([mandate 01](CM-14/MANDATE-01.md), Part A4). A few minutes; it touches no running job.
> 3. **Copy and publication of the CM-10 and CM-11 data** ([CM-12's mandate 01](CM-12/MANDATE-01.md)) comes right after.
>    131 of 157 pieces, about 39 GB, are missing. First **one test piece with the LEC running**; at 2 MB/s or more (about 5 h 30
>    in all) it goes on; below that it stops. In that case Danilo authorised one pause of the LEC, up to 2 hours: at the 10 MB/s seen in the
>    last pause, about 1 h 05 of copy.
> 4. **CM-06's [mandate 03](CM-06/MANDATE-03.md)**, right after the copy and **by 31 December at the latest**: the Google route does
>    not take the 1,427 failed cyclones by itself, and they must be back in its queue before it reaches the 2010s. It turns the
>    CDS route off. 
> 5. **CM-14's preview**, when the waves end.
> 6. **CPS of the whole catalogue (CM-07)**, when the LEC ends, failures included.
>
> CM-15 opens after (3) is accepted, and does not move the LEC or the waves while they run. CM-13 is last.

## Macro-stage 1 — Put the house in order and leave Vercel

Current priority (project instructions, 2026-12-13): move hosting from Vercel to the
MASTER/IAG-USP infrastructure, with data processed on Swell and code on GitHub.
Infrastructure is a means, not an end.

| Front | Title | State | Opened | Folder |
|---|---|---|---|---|
| CM-01 | Organise the house (AGENTS.md, live folder, Atlas file, password out of the docs) | `done` (validated by Danilo 2026-12-13) | 2026-12-13 | [CM-01/](CM-01/) |
| CM-02 | Migration to MASTER | `done` (validated by Danilo 2026-12-15; [handoff](CM-02/HANDOFF.md)) | 2026-12-13 | [CM-02/](CM-02/) |

## Macro-stage 2 — Close the transition

| Front | Title | State | Opened | Folder |
|---|---|---|---|---|
| CM-03 | Close the transition and tidy up | `done` (validated by Danilo 2026-12-15; [handoff](CM-03/HANDOFF.md)) | 2026-12-15 | [CM-03/](CM-03/) |

Left open: Danilo deletes the Vercel project in its dashboard (decided 2026-12-15; not possible yet on his side, he does it later).

## Macro-stage 3 — Rebuild the catalogue (IDEAS I-13)

Order and split decided by Danilo on 2026-12-15: one front per step that needs scientific
checking of its results; CycloPhaser and satellite together because they need little
validation. Each front ends with results Danilo can check on the site.

| Front | Title | State | Opened | Folder |
|---|---|---|---|---|
| CM-04 | Full Gramcianinov database in the new catalogue repository | `done` 2026-12-17 (accepted by Danilo; [handoff](CM-04/HANDOFF.md)). Follow-ups: Zenodo DOI of the updated database, first catalogue release + DOI, GitLab mirror | 2026-12-15 | [CM-04/](CM-04/) |
| CM-05 | Life cycle (CycloPhaser) and satellite imagery | `done` 2026-12-21 (accepted by Danilo; [handoff](CM-05/HANDOFF.md)); published on MASTER with CM-09 | 2026-12-17 | [CM-05/](CM-05/) |
| CM-06 | LEC with the corrected formula | `waiting` (opened 2026-12-21; Swell not reachable). **Does not close before Danilo decides the two points on explosive cyclones of I-40** (its task T8b) | 2026-12-21 | [CM-06/](CM-06/) |
| CM-07 | CPS for all cyclones and the 19 notable cases (I-33), checked on cases and satellite | `waiting` (opened 2026-12-22; notable cases live and accepted 2026-12-24; the full run on Swell is ready and waits for Swell to be back and for the end of CM-06) | 2026-12-22 | [CM-07/](CM-07/) |
| CM-08 | Explosive cyclones | `done` 2026-12-24 (accepted by Danilo; [handoff](CM-08/HANDOFF.md)); live on MASTER; what waits for Swell is in IDEAS I-40 | 2026-12-22 | [CM-08/](CM-08/) |
| CM-10 | Satellite as data (brightness temperature coloured in the browser) | `active` (opened 2026-12-21) | 2026-12-21 | [CM-10/](CM-10/) |
| CM-11 | Regional ERA5 fields for the site (on-demand per cyclone) | `done` 2026-12-23 (accepted by Danilo; [handoff](CM-11/HANDOFF.md)); **its data are not live yet**: they wait for Swell (CM-12's mandate 01, followed by CM-10) | 2026-12-21 | [CM-11/](CM-11/) |
| CM-09 | Visual adjustments (discrete colour scales, legend, wind and vorticity colour maps, About sources as drop-downs) | `done` 2026-12-18 (accepted by Danilo; [handoff](CM-09/HANDOFF.md)); published on MASTER together with CM-05 | 2026-12-18 | [CM-09/](CM-09/) |

Exact order after CM-05 is Danilo's call when each front is proposed.

## Macro-stage 4 — Teaching, research support and outreach

Suggestions accepted by Danilo on 2026-12-22 (IDEAS I-24 to I-30).

| Front | Title | State | Opened | Folder |
|---|---|---|---|---|
| CM-12 | Classroom and sharing (I-24, I-25, search of I-27, I-30) | `done` 2026-12-24 (accepted by Danilo; live on MASTER; [handoff](CM-12/HANDOFF.md)) | 2026-12-22 | [CM-12/](CM-12/) |
| CM-14 | Extreme-wind field, waves and sea surface temperature (I-28, I-29, I-32) | `active` (opened 2026-12-22; large run after CM-11, without delaying CM-06) | 2026-12-22 | [CM-14/](CM-14/) |
| CM-16 | Credit of the catalogue, texts and animation (authorship of the source database; "diagrama de fase"; Methods that open and close; play by the times of the satellite or of ERA5) | `waiting` (live on MASTER since 2026-12-24, [report](CM-16/PUBLISH_MASTER.md); waits for Danilo's acceptance). If it is published before the data of CM-10 and CM-11, the commit fixed for that publication (CM-12's mandate 01) must be updated again | 2026-12-24 | CM-16/ |
| CM-15 | Data on the storage area `/p1-sto-swell/danilocs` | `not-opened` (authorised 2026-12-22; opens when the data of CM-10 and CM-11 are live and accepted) | — | — |
| CM-13 | Maps and statistics tab, About with Data and Methods, research shortcuts (I-26, rest of I-27, I-34, I-35) | `not-opened` (last in the queue: after CM-06, CM-07, CM-08 and CM-14, and after the two decisions of I-40) | — | — |

### Review report of the parallel fronts (not a front)

Asked by Danilo: when CM-07, CM-08, CM-10, CM-12 and CM-14 have ended, the mother writes a plain-language report of what went wrong, assumptions, corrections and deviations. Each front adds that section to its `HANDOFF.md`. Plan: [REVIEW_REPORT.md](REVIEW_REPORT.md).

### Follow-ups from CM-04 (not fronts)

- **Zenodo DOI of the updated Gramcianinov database:** waiting for C. B. Gramcianinov's publication; Danilo sends the link, then both provenance registries and the About are updated (small task for the next open front).
- **First catalogue release + DOI** (Zenodo from GitHub): after the item above.
- **GitLab mirror of the catalogue:** needs a project in the lab GitLab (Danilo/IT); options in the catalogue's `docs/mirror-gitlab.md`.
- Idea, no rush: move the site repository to the lab GitLab (IDEAS I-17).

### CM-05 — proposed scope

CycloPhaser with the existing configuration for TRACK, calibrated for the Gramcianinov database; satellite imagery (true colour, enhanced IR, water vapour; see IDEAS I-16 for coverage, volume and the 6-hour estimate, which must be redone for the 25,508-cyclone catalogue). Processing lives in the catalogue repository; the site reads its build.
