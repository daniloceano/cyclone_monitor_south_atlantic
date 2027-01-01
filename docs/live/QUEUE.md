# Queue — macro-stages and fronts

Maintained by the mother conversation. Child conversations update only the state line
of their own front. Rules: [AGENTS.md](../../AGENTS.md).

States: `active` · `waiting` · `done` · `not-opened` (proposed, needs Danilo's
authorisation to open) · `discontinued` · `cancelled`.

_Last updated: 2027-01-01, 09:20 BRT (checked against every open conversation)._

> **Swell:** back since 2026-12-28 ([check](SWELL_CHECK_2026-12-28.md)). Rule: [AGENTS.md § 9](../../AGENTS.md#9-access-to-swell), one front at a
> time. Danilo's MPAS project also reads logs there every 10 to 15 minutes, for several days: **every connection needs his ok.** On
> 2026-12-30 at 10:16 its network was very slow (about 47 kB/s in), cause unknown; the effect on the LEC was not looked at.
>
> **What is going on (mother, 2027-01-01):** 13 fronts done, 5 open.
>
> 1. **CM-06 (LEC):** running on Swell. Projected end between the evening of 1 January and the afternoon of 2 January, **from before the slow
>    network of 30 December**. One connection around 2 January, with Danilo's ok ([mandate 04](CM-06/MANDATE-04.md)). Then: checks, site,
>    and the two decisions of I-40.
> 2. **CM-15:** copied, tested, paths switched. Nothing deleted: [the list](CM-15/DELETE_LIST.md) and the LEC data wait for the end of the LEC. At the next
>    connection: `git pull` of the two clones, and the CM-18 data (961 MB, on the Mac in `~/cm18_publish/`, not to be deleted before).
> 3. **CM-07:** CPS of the whole catalogue, when the LEC ends and is checked. With few connections (8, at most 16) it may take 1 to 3 days, a guess of the
>    child that the sample on Swell will measure.
> 4. **CM-17:** video, third version (with the statistics scene) delivered on 2027-01-01, waits for Danilo to watch it. Official LEC scene and release wait
>    for CM-06 and CM-07. It must not go out saying that the
>    LEC and the CPS exist for every cyclone before that is true.
> 5. **CM-13:** first step live and accepted on 2027-01-01, with Danilo's adjustments, El Niño and SAM. Second step (LEC, CPS, explosive cyclones) after 1, 3 and I-40. Ideas I-47 to I-51 evaluated: I-51 proposed for the second step, the others later.
>
> **Watch:** the disk `/home` of Swell had 227 GB free on 31 December and was falling fast, apparently because of somebody else (reported); at that pace it
> would be full around 7 January. The LEC writes to another disk. Whether the storage area has a backup is a question for IT, on holiday.
>
> **Small, without priority:** the symbol of the download button (fixed in the code, PR #57) goes with the next site change of any front. I-46 went live with CM-13. I-44 (whole track line) and I-45 (notice where the fields end) went live with CM-18 on 2026-12-31.
>
> **Publishing:** `main` can be published again over the data that are live since CM-14.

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
| CM-06 | LEC with the corrected formula | `active` (opened 2026-12-21; running on Swell). **Does not close before Danilo decides the two points on explosive cyclones of I-40** (its task T8b) | 2026-12-21 | [CM-06/](CM-06/) |
| CM-07 | CPS for all cyclones and the 19 notable cases (I-33), checked on cases and satellite | `waiting` (opened 2026-12-22; notable cases live and accepted 2026-12-24; the full run on Swell is ready and waits for the end of CM-06) | 2026-12-22 | [CM-07/](CM-07/) |
| CM-08 | Explosive cyclones | `done` 2026-12-24 (accepted by Danilo; [handoff](CM-08/HANDOFF.md)); live on MASTER; what waits for Swell is in IDEAS I-40 | 2026-12-22 | [CM-08/](CM-08/) |
| CM-10 | Satellite as data (brightness temperature coloured in the browser) | `done` 2026-12-29 (accepted by Danilo; [handoff](CM-10/HANDOFF.md)); live on MASTER | 2026-12-21 | [CM-10/](CM-10/) |
| CM-11 | Regional ERA5 fields for the site (on-demand per cyclone) | `done` 2026-12-23 (accepted by Danilo; [handoff](CM-11/HANDOFF.md)); data live on MASTER since 2026-12-29 | 2026-12-21 | [CM-11/](CM-11/) |
| CM-09 | Visual adjustments (discrete colour scales, legend, wind and vorticity colour maps, About sources as drop-downs) | `done` 2026-12-18 (accepted by Danilo; [handoff](CM-09/HANDOFF.md)); published on MASTER together with CM-05 | 2026-12-18 | [CM-09/](CM-09/) |

Exact order after CM-05 is Danilo's call when each front is proposed.

## Macro-stage 4 — Teaching, research support and outreach

Suggestions accepted by Danilo on 2026-12-22 (IDEAS I-24 to I-30).

| Front | Title | State | Opened | Folder |
|---|---|---|---|---|
| CM-12 | Classroom and sharing (I-24, I-25, search of I-27, I-30) | `done` 2026-12-24 (accepted by Danilo; live on MASTER; [handoff](CM-12/HANDOFF.md)) | 2026-12-22 | [CM-12/](CM-12/) |
| CM-14 | Extreme-wind field, waves and sea surface temperature (I-28, I-29, I-32) | `done` 2026-12-31 (accepted by Danilo; [handoff](CM-14/HANDOFF.md)); live on MASTER | 2026-12-22 | [CM-14/](CM-14/) |
| CM-16 | Credit of the catalogue, texts and animation (authorship of the source database; "diagrama de fase"; Methods that open and close; play by the times of the satellite or of ERA5) | `done` (live on MASTER since 2026-12-24, accepted by Danilo 2026-12-28; [handoff](CM-16/HANDOFF.md)) | 2026-12-24 | CM-16/ |
| CM-15 | Data on the storage area `/p1-sto-swell/danilocs` | `waiting` (opened 2026-12-29; copied, tested and paths switched 2026-12-31; waits for the end of CM-06 to move the LEC and to ask Danilo about deleting the originals, about 70 GB) | 2026-12-29 | [CM-15/](CM-15/) |
| CM-17 | Promotional videos of the tool, in English | `active` (opened 2026-12-31; part 1 accepted and released by Danilo 2027-01-01; part 2, on maps and statistics, waits for Danilo to watch it; the LEC of part 1 to be compared with CM-06) | 2026-12-31 | [CM-17/](CM-17/) |
| CM-18 | Period, energy and origin of the waves (I-43, I-38) | `done` 2026-12-31 (accepted by Danilo; [handoff](CM-18/HANDOFF.md)); live on MASTER | 2026-12-31 | [CM-18/](CM-18/) |
| CM-13 | Maps and statistics tab, About with Data and Methods, research shortcuts (I-26, rest of I-27, I-34, I-35) | `waiting` (first step accepted by Danilo 2027-01-01; second step after CM-06, CM-07 and the two decisions of I-40) | 2026-12-31 | [CM-13/](CM-13/) |

### Review report of the parallel fronts (not a front)

Asked by Danilo: when CM-07, CM-08, CM-10, CM-12 and CM-14 have ended, the mother writes a plain-language report of what went wrong, assumptions, corrections and deviations. Each front adds that section to its `HANDOFF.md`. Plan: [REVIEW_REPORT.md](REVIEW_REPORT.md).

### Follow-ups from CM-04 (not fronts)

- **Zenodo DOI of the updated Gramcianinov database:** waiting for C. B. Gramcianinov's publication; Danilo sends the link, then both provenance registries and the About are updated (small task for the next open front).
- **First catalogue release + DOI** (Zenodo from GitHub): after the item above.
- **GitLab mirror of the catalogue:** needs a project in the lab GitLab (Danilo/IT); options in the catalogue's `docs/mirror-gitlab.md`.
- Idea, no rush: move the site repository to the lab GitLab (IDEAS I-17).

### CM-05 — proposed scope

CycloPhaser with the existing configuration for TRACK, calibrated for the Gramcianinov database; satellite imagery (true colour, enhanced IR, water vapour; see IDEAS I-16 for coverage, volume and the 6-hour estimate, which must be redone for the 25,508-cyclone catalogue). Processing lives in the catalogue repository; the site reads its build.
