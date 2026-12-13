# CM-01 — Handoff

**Status: closed. Validated by Danilo on 2026-12-13** (AGENTS.md, QUEUE.md and
DECISIONS.md approved). Atlas item `cyclone-monitor/CM-01` is `done`.

## What was delivered (documentation only, committed to `main`)

- [`AGENTS.md`](../../../AGENTS.md) — permanent rules for any agent.
- [`docs/live/QUEUE.md`](../QUEUE.md) — macro-stage 1; CM-01 `active`, CM-02 "Migration to
  MASTER" proposed, not opened.
- [`docs/live/DECISIONS.md`](../DECISIONS.md) — decisions of 2026-12-13 and those
  recorded from the August/September 2026 history; one open decision (login).
- [`docs/live/IDEAS.md`](../IDEAS.md) — nine unprioritised items (I-01 … I-09).
- [`docs/atlas-project.json`](../../atlas-project.json) — `atlas-project/1`, objective
  `monitor-ciclones`; validated with Atlas Vivo's own parser (2 items, no errors or
  reviews).
- Password replaced by placeholders in `docs/deployment.md`, `.env.example` and
  `site/.env.example`. README points to `AGENTS.md` and `docs/live/`.

## What is still open (for the mother)

1. **Atlas source registration:** the file exists, but Atlas reads it only after a
   source is registered on the Atlas side (Fontes → new source, entry
   `docs/atlas-project.json`, parser `structured-project`, project `monitor-ciclones`).
   Not done by CM-01. Whether to link Atlas's own three `monitor-ciclones` tasks is also
   open.
2. **Password:** still in Git history (not rewritten, by rule). Changing it on Vercel is
   Danilo's action, if wanted. Keep/remove login → CM-02.
3. **CM-02 — Migration to MASTER** proposed in the queue; needs authorisation to open.

## Notes

- Verified vs reported claims of the opening checkpoint: [FINDINGS.md](FINDINGS.md).
- No code, data, pipeline, Vercel or MASTER configuration was changed. The two
  `.env.example` files are templates that the deployed site does not read.
