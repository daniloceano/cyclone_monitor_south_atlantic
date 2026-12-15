# Queue — macro-stages and fronts

Maintained by the mother conversation. Child conversations update only the state line
of their own front. Rules: [AGENTS.md](../../AGENTS.md).

States: `active` · `waiting` · `done` · `not-opened` (proposed, needs Danilo's
authorisation to open) · `discontinued` · `cancelled`.

_Last updated: 2026-12-15 (CM-02 closed; macro-stage 2 proposed)._

## Macro-stage 1 — Put the house in order and leave Vercel

Current priority (project instructions, 2026-12-13): move hosting from Vercel to the
MASTER/IAG-USP infrastructure, with data processed on Swell and code on GitHub.
Infrastructure is a means, not an end.

| Front | Title | State | Opened | Folder |
|---|---|---|---|---|
| CM-01 | Organise the house (AGENTS.md, live folder, Atlas file, password out of the docs) | `done` (validated by Danilo 2026-12-13) | 2026-12-13 | [CM-01/](CM-01/) |
| CM-02 | Migration to MASTER | `done` (validated by Danilo 2026-12-15; [handoff](CM-02/HANDOFF.md)) | 2026-12-13 | [CM-02/](CM-02/) |

## Macro-stage 2 — Close the transition, then rebuild the catalogue

Proposed by the mother on 2026-12-15, after CM-02.

| Front | Title | State | Opened | Folder |
|---|---|---|---|---|
| CM-03 | Close the transition and tidy up | `done` (validated by Danilo 2026-12-15; [handoff](CM-03/HANDOFF.md)) | 2026-12-15 | [CM-03/](CM-03/) |
| CM-04 | Rebuild the catalogue from the full Gramcianinov database | `not-opened` (proposed, after CM-03) | — | — |

### CM-03 — proposed scope

- Safety copy of the current pipeline data, today only on Danilo's Mac (I-14), to Swell (copy only, no regeneration).
- Switch Vercel off and remove `SITE_PASSWORD` from its dashboard (Danilo's ok given with the front's authorisation, or asked at that step).
- Small site and repository items: I-10 larger fonts, I-15 logos at the top of About, I-04 "1979–2020" in the layout metadata, I-02 tile policy and cdnjs assets, I-11 lint, I-12 Next.js advisories (upgrade if low risk for a static export), I-06 a first smoke test, I-05 script naming, I-07 scripts README, I-08 `wget-log`.
- One publication on MASTER at the end, with Danilo's visual acceptance.
- Pending decision that may join it: T6, moving code to the MASTER GitLab (changes the "GitHub is the only memory" rule).

### CM-04 — proposed scope (to be detailed at opening)

IDEAS I-13: full Gramcianinov database filtered to South America / South Atlantic genesis; CycloPhaser life cycle; LEC reusing `lec-climatology-rerun_` (current site LEC uses an old, wrong formula); CPS for all; explosive cyclones; satellite imagery; data origin moved to Swell through the tested route Swell → Mac → MASTER. Needs a decision before opening: does the processing live in a dedicated folder of this repository or in a separate repository.
