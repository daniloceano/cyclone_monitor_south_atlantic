# Queue — macro-stages and fronts

Maintained by the mother conversation. Child conversations update only the state line
of their own front. Rules: [AGENTS.md](../../AGENTS.md).

States: `active` · `waiting` · `done` · `not-opened` (proposed, needs Danilo's
authorisation to open) · `discontinued` · `cancelled`.

_Last updated: 2026-12-29 (CM-10 closed; CM-15 can open)._

> **Swell is back; it only lost its network, about 22:35 (Brasília) on 23 December to 28 December, and did not reboot.**
> Cause unknown. [Check of 2026-12-28](SWELL_CHECK_2026-12-28.md). Rule: [AGENTS.md § 9](../../AGENTS.md#9-access-to-swell).
> The login seen at 14:13 was Danilo's own. **One front connects at a time, in the order below;** each one tells the next when it ends.
>
> **Order (mother, 2026-12-29).** Done: copy and publication of the CM-10 and CM-11 data, live since 2026-12-29 00:07 and accepted;
> the LEC was not paused.
>
> 1. **LEC (CM-06) goes on running.** Projected end given by the run on 28 December: 3 January about 21:00 (Brasília).
>    No other heavy run starts.
> 2. **CM-14: waves run ended on 2026-12-29 at 05:24.** Its script is repeating the 5,228 times lost in the outage (expected until about
>    13:00 the same day), then checks, climatology and passage. Fetching the result is a new connection: ask Danilo.
> 3. **CM-06's [mandate 03](CM-06/MANDATE-03.md): its turn now**, **by 31 December at the latest**: puts the 1,427 cyclones that failed
>    in the outage back in the queue of the Google route, before it reaches the 2010s, and turns the CDS route off.
> 4. **CM-15**, inventory and test of the storage area, read only except for small test files. The copy itself starts only when
>    the waves end, and gives way to the LEC.
> 5. **CM-14's preview**, after the checks of the waves and of its last site changes: wind only at 10 m (T6c, done), one
>    window on the left for ERA5 and satellite, and a side menu that can be hidden (T6d, asked for by Danilo on 2026-12-29).
> 6. **CPS of the whole catalogue (CM-07)**, when the LEC ends, failures included.
>
> CM-13 is last.
>
> **Publishing before CM-14:** since PR #43, `main` shows no cyclone wind over the data that are live today (on purpose, so that old and new
> values never mix). Until CM-14 is published, any other publication uses a commit up to `e849b04`, or site data built with the new version.
>
> **MPAS:** Danilo's MPAS project reads logs on Swell every 10 to 15 minutes and will run for several days. (3) may connect
> between those reads (Danilo, 2026-12-29). Any other connection: ask him first.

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
| CM-14 | Extreme-wind field, waves and sea surface temperature (I-28, I-29, I-32) | `active` (opened 2026-12-22; large run after CM-11, without delaying CM-06) | 2026-12-22 | [CM-14/](CM-14/) |
| CM-16 | Credit of the catalogue, texts and animation (authorship of the source database; "diagrama de fase"; Methods that open and close; play by the times of the satellite or of ERA5) | `done` (live on MASTER since 2026-12-24, accepted by Danilo 2026-12-28; [handoff](CM-16/HANDOFF.md)) | 2026-12-24 | CM-16/ |
| CM-15 | Data on the storage area `/p1-sto-swell/danilocs` | `active` (opened 2026-12-29; preparing on GitHub, waits for CM-06's notice to use Swell) | 2026-12-29 | [CM-15/](CM-15/) |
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
