# Queue — macro-stages and fronts

Maintained by the mother conversation. Child conversations update only the state line
of their own front. Rules: [AGENTS.md](../../AGENTS.md).

States: `active` · `waiting` · `done` · `not-opened` (proposed, needs Danilo's
authorisation to open) · `discontinued` · `cancelled`.

_Last updated: 2026-12-15 (CM-03 closed)._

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

### CM-04 — proposed scope (to be detailed at opening)

IDEAS I-13: full Gramcianinov database filtered to South America / South Atlantic genesis; CycloPhaser life cycle; LEC reusing `lec-climatology-rerun_` (current site LEC uses an old, wrong formula); CPS for all; explosive cyclones; satellite imagery; data origin moved to Swell through the tested route Swell → Mac → MASTER. Needs a decision before opening: does the processing live in a dedicated folder of this repository or in a separate repository.

### Pending decisions before CM-04 (mother, 2026-12-15)

1. ~~T6 — MASTER GitLab~~ **Decided 2026-12-15:** one-way mirror from GitHub to the lab GitLab plus documentation to the lab's standard (see DECISIONS.md). To be done as a small task inside CM-04.
2. ~~Where the catalogue processing lives~~ **Decided 2026-12-15:** a separate repository with its own versions and DOI; the site reads a published version.
3. ~~Delete the Vercel project~~ **Decided 2026-12-15:** delete; Danilo confirms it in the Vercel dashboard.

Also carried into CM-04: raw 10 m wind files missing (re-download from Zenodo when needed); `generated_by` strings follow at the next regeneration.
