# Queue — macro-stages and fronts

Maintained by the mother conversation. Child conversations update only the state line
of their own front. Rules: [AGENTS.md](../../AGENTS.md).

States: `active` · `waiting` · `done` · `not-opened` (proposed, needs Danilo's
authorisation to open) · `discontinued` · `cancelled`.

_Last updated: 2026-12-15 (CM-02 closed)._

## Macro-stage 1 — Put the house in order and leave Vercel

Current priority (project instructions, 2026-12-13): move hosting from Vercel to the
MASTER/IAG-USP infrastructure, with data processed on Swell and code on GitHub.
Infrastructure is a means, not an end.

| Front | Title | State | Opened | Folder |
|---|---|---|---|---|
| CM-01 | Organise the house (AGENTS.md, live folder, Atlas file, password out of the docs) | `done` (validated by Danilo 2026-12-13) | 2026-12-13 | [CM-01/](CM-01/) |
| CM-02 | Migration to MASTER | `done` (validated by Danilo 2026-12-15; [handoff](CM-02/HANDOFF.md)) | 2026-12-13 | [CM-02/](CM-02/) |

### CM-02 — what is known so far (proposal, not scope)

- Migration has not started; the questions to the MASTER administrator have no answers
  yet (server, URL, Swell access, `/data/` serving, authentication, staging). The draft
  list is in the December 2026 migration package (historical, outside this repository).
- Decided 2026-12-13: remove the site login for now (see [DECISIONS.md](DECISIONS.md)); proposed as the first task of CM-02, through a branch and a PR.
- Vercel stays active as fallback until MASTER is accepted.
