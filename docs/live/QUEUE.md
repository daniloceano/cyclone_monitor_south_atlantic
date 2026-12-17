# Queue — macro-stages and fronts

Maintained by the mother conversation. Child conversations update only the state line
of their own front. Rules: [AGENTS.md](../../AGENTS.md).

States: `active` · `waiting` · `done` · `not-opened` (proposed, needs Danilo's
authorisation to open) · `discontinued` · `cancelled`.

_Last updated: 2026-12-17 (CM-04 closed)._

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
| CM-05 | Life cycle (CycloPhaser) and satellite imagery | `not-opened` (after CM-04) | — | — |
| CM-06 | LEC with the corrected formula | `not-opened` (after CM-04) | — | — |
| CM-07 | CPS for all cyclones, checked on cases and satellite | `not-opened` (after CM-05) | — | — |
| CM-08 | Explosive cyclones | `not-opened` (after CM-04) | — | — |

Exact order after CM-05 is Danilo's call when each front is proposed.

### CM-04 — proposed scope

- Create the catalogue repository (own versions; DOI when a release is published) and its one-way mirror to the lab GitLab (T6), with docs to the lab's standard.
- Import the full Gramcianinov tracking database (provenance record first) on Swell; the data origin moves to Swell through the tested route Swell → Mac → MASTER.
- **Selection rule (Danilo's proposal, 2026-12-15):** every cyclone with genesis over the South American continent **plus** every cyclone with at least one timestep over the South Atlantic. Both criteria become site filters, alongside the existing genesis regions. Exact masks (continent, South Atlantic boundaries) are proposed by the child and decided by Danilo.
- Site shows the new population with what is available for it; publication on MASTER with Danilo's acceptance.
- Questions for the short interview: what the site shows for cyclones without LEC/CPS/wind yet (the current LEC is wrong; the two wind datasets cover only the old processed set); how old and new IDs relate (no association without evidence); whether the old processed set stays visible until CM-06/CM-07.
- Carried over: raw 10 m wind files missing (re-download from Zenodo when needed); `generated_by` strings follow at the next regeneration.

### CM-05 — proposed scope

CycloPhaser with the existing configuration for TRACK, calibrated for the Gramcianinov database; satellite imagery (true colour, enhanced IR, water vapour; see IDEAS I-16 for coverage, volume and the 6-hour estimate).
