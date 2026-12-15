# CM-03 — Close the transition and tidy up

Opened 2026-12-15 with Danilo's authorisation (see [DECISIONS.md](../DECISIONS.md)).
Scope: [QUEUE.md](../QUEUE.md) § "CM-03 — proposed scope". Rules: [AGENTS.md](../../../AGENTS.md)
(autonomy rule of 2026-12-15: the child merges PRs itself; Danilo is asked only for
science, irreversible/administrative steps, scope changes, publishing on MASTER and the
final acceptance).

Out of scope: science, data or units; regenerating data; moving code to the MASTER GitLab
(T6); rebuilding the catalogue (CM-04). Anything new goes to [IDEAS.md](../IDEAS.md).

## In progress

| Task | Since | Notes |
|---|---|---|
| T1 — Safety copy of the pipeline data to Swell (I-14) | 2026-12-15 | Mandate [MANDATE-01.md](MANDATE-01.md) for Claude Code on the Mac. Copy only, checksums, inventory recorded here. |
| T2 — Switch Vercel off (pause/disconnect, remove `SITE_PASSWORD`; project not deleted) | 2026-12-15 | Repository and docs first (no dependency on Vercel left). Dashboard step after Danilo's visual acceptance, see [DECISIONS_LOCAL.md](DECISIONS_LOCAL.md). |
| T3 — Site and repository items (I-10, I-15, I-04, I-02, I-11, I-12, I-06, I-05, I-07, I-08) | 2026-12-15 | Branch + PR, merged by the child after build and checks. |
| T4 — One publication on MASTER at the end | — | Needs Danilo's visual acceptance. Route: [deployment-master.md](../../deployment-master.md). |

## Done

| Task | Date | Result |
|---|---|---|
| T0 — Open the front | 2026-12-15 | Atlas item `cyclone-monitor/CM-03` set to `active`; this folder created; queue line updated. |

## Paused / abandoned

_(none)_
