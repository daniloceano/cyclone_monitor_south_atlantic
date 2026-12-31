# CM-06 — LEC with the corrected formula

Opened 2026-12-21 with Danilo's authorisation ([DECISIONS.md](../DECISIONS.md)); opening
prompt from the mother conversation. Rules: [AGENTS.md](../../../AGENTS.md) (autonomy rule
of 2026-12-15). **This front has priority for Swell resources and may use all of
Danilo's CDS keys**; CM-10 and CM-11 run in parallel without CDS keys.

**Goal:** Lorenz Energy Cycle computed with the corrected LorenzCycleToolKit 2.0.0 (same
pinned commit and configuration as `daniloceano/lec-climatology-rerun`) for the cyclones
of the new catalogue (`daniloceano/south-atlantic-cyclone-catalogue`), stored as a
versioned catalogue product with provenance, checked on cases, and shown again on the
site (LEC diagram and series in the cyclone panel, with a version note). Nothing of the
old LEC returns. Published on MASTER at the end, with Danilo's visual acceptance.

**Out of scope:** equations or scientific configuration changes without Danilo's
decision; CPS (CM-07); explosive cyclones (CM-08); satellite (CM-10); ERA5 on the site
(CM-11). Anything else goes to `IDEAS.md`.

## Interview (science only, one question at a time)

| # | Question | State |
|---|---|---|
| Q1 | Population: all 25,508 catalogue cyclones or a subset? | **decided 2026-12-21: all catalogue cyclones** (Danilo, decision card; [DECISIONS.md](../DECISIONS.md)). |
| Q2 | Reuse of the 3,820 cyclones already computed in the corrected rerun: criterion of equality | **decided 2026-12-21: criterion L2 accepted** (Danilo, decision card); mandate 01 implements it and tests it on pilots |
| Q3 | Aggregate LEC by the new CycloPhaser phases (CM-05) or by the article's frozen windows? | **decided 2026-12-21: new CycloPhaser phases (CM-05)** for the site (Danilo, decision card); does not affect the run (the LEC is computed per timestep for the whole track; aggregation is a later, separate step) |

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Open the front: Atlas item `active`, this folder, queue line | done 2026-12-21 | |
| T2 — Mandate 01 (Swell): catalogue population in the rerun workflow, key preflight, pilots, start of the full run | Part A done 2026-12-22; run in progress | Production since 2026-12-22 12:41 UTC, projected end about 2026-12-28 ([RUN_01_REPORT.md](RUN_01_REPORT.md)); 83 reused, 507 deferred (antimeridian). [MANDATE-01.md](MANDATE-01.md). Part A starts the run; Part B (re-executions) reports progress. |
| T2b — Mandate 02 (Swell): second ERA5 route without the CDS queue (ARCO-ERA5 0.25°, 37 levels), equivalence gate, both routes in parallel | both routes running since 2026-12-22; queue test (step 1b) in progress | Equivalence gate passed ([RUN_02_REPORT.md](RUN_02_REPORT.md)). [MANDATE-02.md](MANDATE-02.md); see L3. |
| T2c — Mandate 03 (Swell): the 1,427 CDS connection failures back to the queue for the Google route; CDS route off | done 2026-12-29 | 1,428 failures handed over and 7 more CDS claims released; 0 `FAILED_*`; nothing behind the walk; projected end 1 to 2 January ([RUN_02_REPORT.md](RUN_02_REPORT.md), last section). [MANDATE-03.md](MANDATE-03.md); see L5. Connection closed: tell the CM-15 thread. |
| T2d — Mandate 04 (Swell, one connection ~2 Jan with Danilo's ok, MPAS watchers): progress check; if finished, retry leftovers or start `validate_run` | mandate written 2026-12-31 | [MANDATE-04.md](MANDATE-04.md). Swell network was nearly stopped on 30 Dec 10:16, so the 1–2 Jan projection may slip. |
| T3 — Population decision (Q1) and, if a subset, stop line for the run | done 2026-12-21 | All cyclones: **no stop line**, every tier runs. |
| T4 — Reuse decision (Q2), checked on pilot evidence | decided 2026-12-21; pilot check in mandate 01 | |
| T5 — Phase aggregation decision (Q3) | done 2026-12-21 | New CycloPhaser phases; article windows only in the article repository. |
| T6 — Product: versioned LEC dataset in the catalogue (per-timestep terms, provenance), validated | to do | after the run |
| T7 — Case checks with Danilo (cases chosen with him) | to do | |
| T8 — Site: LEC diagram and series in the cyclone panel, version note, 3-hourly → 1-hourly interpolation with `lec_original` (AGENTS.md § 5) | to do | Also IDEAS I-44 if not done yet (whole track line visible after choosing a time; mother, 2026-12-31, accepted by Danilo, low priority). |
| **T8b — COMPULSORY before closing: two decisions on explosive cyclones** (IDEAS I-40; Danilo asked on 2026-12-24 that this be ensured, because he will forget) | to do, when the LEC run ends | Tell the mother conversation when the run ends, so that the count with any starting hour under the final rule is prepared (not run yet). Then take to Danilo, one at a time: (1) calculate the pressure again from ERA5 or not; say then whether the pressure has the same cut at Greenwich as the wind (I-42), to be checked before; (2) 24 h starting at four hours of the day or at any hour. Record in DECISIONS.md. **The front does not close without both answers.** |
| T9 — Publication on MASTER with Danilo's visual acceptance; handoff | to do | |

## Status

- **2026-12-24 — Swell unreachable** for Danilo, no forecast (IT on holiday; unknown whether it is his IP). Unknown whether the run (`lec-catalogue`, `lec-arco`, `lec-levels`) is still going; the 27–29 Dec projection is unconfirmed. Front `waiting`. When Swell is back: execute mandate 01 Part B (progress, restart once if stopped; both routes resume from their state).
- **2026-12-23 22:26 — `lec-arco` paused** (authorised by Danilo, CM-12 publication needed Swell's network): stopped cleanly, no failures, resume point 1990-08-30 12 UTC. An automatic restart was armed on Swell; unknown whether it ran. **Part B must first check** whether `lec-arco` (and `lec-catalogue`, `lec-levels`) are running (`tmux ls`, process list, last lines of the logs, `arco/times.jsonl`) and start a route only if it is not running, so that no route runs twice. Follow the Swell access rules in `AGENTS.md` (few connections, no repeated retries after a drop).

- **2026-12-28 — Swell back** (network loss, no reboot). Read-only check: `lec-arco` running again since 28 Dec ~16:14 UTC from the right point; 7,133 of 25,510 complete; 1,427 `FAILED_FINAL` from CDS connection errors during the outage; projected end ~4 Jan 2027 without them. Front `active` again.

## Dependencies

- **CM-15 waits (2026-12-29):** (a) its first Swell connection comes after mandate 03 has ended and its connection is closed: tell the CM-15 thread then; (b) the LEC data move last: tell it when the LEC run has ended and been checked.
- **CM-07 waits for this run (2026-12-22):** its CPS run on Swell (`docs/live/CM-07/MANDATE-01.md`) starts only after the LEC production ends. When it ends, tell the CM-07 thread.

## Local decisions (small, reversible; child conversation)

- **L1 (2026-12-21) — Run order instead of waiting for Q1.** The full catalogue
  population is prepared and run in priority tiers: tier 1 = genesis in ARG, LA-PLATA,
  SE-BR (the article's regions), tier 2 = the other genesis boxes, tier 3 = genesis in no
  box. Any answer to Q1 is a prefix of this order, so the CDS keys work from day one and
  the answer only sets where the run stops. Danilo asked for the LEC to start first
  (2026-12-21).
- **L2 (2026-12-21) — Proposed reuse criterion (to confirm in Q2).** A cyclone already
  computed in the corrected rerun is reused only if it is linked exactly to the new
  catalogue (`old_to_new_ids.csv`, `matched`) **and** the 3-hourly track file the new run
  writes (time, lat, lon, 6 decimals) is byte-identical to the one the rerun used, **and**
  the run configuration (toolkit commit, box, levels, flags, ERA5 product) is identical.
  Then the inputs of the toolkit are identical. Mandate 01 also recomputes two such
  cyclones as pilots and compares them with the reused results. If Danilo prefers to
  recompute all, the reused ones are simply queued again (about half a day).
- **L3 (2026-12-22) — Faster ERA5 without changing the configuration.** Danilo
  (2026-12-22) found the CDS queue too slow and allowed other sources and fewer levels.
  Fewer levels do not shorten the CDS queue (one job per track day) and change Ca, Az and
  the boundary terms by a few percent (toolkit docs, 10-case test, 2026-11-27). So the
  configuration stays (37 requested / 32 used levels, 3-hourly, 0.25°) and a second
  source is added: Google's public ARCO-ERA5 (0.25°, hourly, 37 levels), read once per time
  for all cyclones alive then, while the CDS works from the other end of the record.
  Gate: field and LEC-term equivalence on 3 cyclones (mandate 02). Fallback if too slow:
  Danilo decides on fewer levels or a 6-hourly step.
- **L4 (2026-12-22) — Fewer levels on the CDS, if it pays.** Danilo expects smaller CDS
  requests to queue less. Mandate 02 measures 13 vs 37 levels on 10 + 10 cyclones; if 13 is
  at least 2× faster, the CDS route switches to 13 levels, recorded per cyclone (`levels`).
- **L5 (2026-12-28) — CDS route off; the Google route computes the rest.** The CDS made 64
  cyclones in 6 days against ~110 per hour from Google, the 13-level test did not help, and its
  claims kept 1,427 outage failures away from the Google route. Same configuration (37 levels,
  3-hourly), validated in mandate 02. Reversible: one config flag.
