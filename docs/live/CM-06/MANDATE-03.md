# CM-06 — Mandate 03: hand the 1,427 failed cyclones to the Google route; stop the CDS route

For **Claude Code on Danilo's Mac**. **Read [AGENTS.md](../../../AGENTS.md) § 9 "Access to Swell" first and
follow it** (one connection, grouped commands, one retry after 15 min, stop on auth errors). Run it
only when the mother conversation gives CM-06 its turn on Swell. Background:
[SWELL_CHECK_2026-12-28.md](../SWELL_CHECK_2026-12-28.md).

## One connection, beside the MPAS watchers (Danilo, 2026-12-29)

Danilo's MPAS project has watchers that log into Swell every 10 and 15 minutes, and MPAS runs for
several days. He allowed **this one short connection** of CM-06 while they run (decision card in the
mother conversation, 2026-12-29: "Só agora: CM-14 e CM-06"). So:

- Start **right after a watcher query has ended** (if the watchers run from this Mac, watch for one to
  finish; otherwise, once connected, check with `who` and `ps` that no watcher command is running and
  wait for it if one is).
- **Never stop, change or read into anything of MPAS.**
- **Everything in one connection** (one ssh session with connection sharing; commands grouped). There is
  **no** second connection for a later check: do the essential checks before leaving (step 4) and leave a
  log on Swell to be read at the next authorised connection.
- Wait in the CM-06 turn: start only after the CM-14 thread says its connection has ended.

## Why

- 1,427 cyclones are `FAILED_FINAL`, 1,422 of them with `HTTPSConnectionPool(host='cds.climate.co…` and 5
  with HTTP 500: the CDS route used up its attempts while Swell had no network (23–28 Dec). They are not
  scientific failures.
- They still hold their CDS claim (`claims/<id>`), so the Google route (`lec-arco`), which skips claimed
  cyclones, would **never** compute them, and the existing `retry-failures` would send them back to the CDS.
- The CDS route made 64 cyclones while it had network (about 1.5 of the 6 days; none in the last 6 h)
  against ~110 per hour from Google; the 13-level test did not help (`switch_to_13: false`). Its claims
  only take cyclones away from the fast route. **Child's decision (reversible, TASKS.md L5): stop the CDS
  route; the Google route computes every remaining cyclone,** same configuration (37 levels, 3-hourly),
  as validated in mandate 02.
- **The running `lec-arco` fixed its list when it started** (`arco_extract.run`: PENDING cyclones read
  once at start, walk planned from them). Cyclones put back to `PENDING` later are not seen until it is
  restarted. A graceful restart keeps the point: on `arco/STOP` it writes `arco/state.json` (`next_time`)
  and the next start resumes there, re-reading the PENDING list.
- The failed cyclones are the newest (the CDS walked back from 2020); `lec-arco` is around November 1990
  and reaches the 2010s in a few days, so this must be done before it gets there.

## Steps

1. **Code is ready** (done by the child, 2026-12-28): branch `cm06/catalogue-population`, commit
   `e557ba9` on PR #2 of `lec-climatology-rerun` — config flag `cds_route_enabled` (default `true`) and
   `pipeline retry-failures --to-route arco` (releases the CDS claim of `FAILED_*` cyclones with no ERA5
   file and no result and sets them `PENDING`; never touches `TOO_SHORT`, other routes' cyclones or
   anything with data), with tests. On the Mac: `git pull`, run `pytest -q` (expected: all pass except
   the old `.DS_Store` test, which fails only off the Mac).
2. **On Swell, one connection, in this order** (`lec-climatology-rerun-cm06` checkout, as in the
   monitor command of RUN_01):
   1. `git pull` the branch.
   2. **Scheduler:** graceful `pipeline stop`; wait until it has exited (if not within 15 min, report and
      stop here). Back up `config.json`, set `"cds_route_enabled": false`.
   3. `pipeline retry-failures --run-root $RUN --to-route arco`; record the printed counts.
   4. Start the scheduler again with the usual start script (`logs/start_catalogue.sh`) in `tmux`
      session `lec-catalogue`.
   5. **`lec-arco`, graceful restart:** read `logs/start_arco.sh` first (it retries after failures: make
      sure a clean exit does not loop or start a second copy). `touch $RUN/arco/STOP`; wait until the
      extractor has exited and `arco/state.json` has a new `next_time` (it finishes the current time and
      packs; minutes). Start it again with `logs/start_arco.sh` in `tmux` session `lec-arco`, same
      connection count as now. Check in its first `progress` line that it resumed at that `next_time`.
      Exactly one `arco_extract` process may be running afterwards.
   6. **Do not touch `cm14ocean`.**
3. **Behind the walk:** any `PENDING` cyclone whose first time is earlier than the resume point (the
   walk never goes back) would be left out. Count them (read-only query + track files). If there are
   any, hand them over with `python -m scripts.lec_climatology_rerun.arco_extract extract --hand-over`
   on those ids (small batches, same machine, after the restart) and list them in the report.
4. **Before leaving (same connection):** wait ~5–10 min after the restarts, then check and record:
   scheduler (`lec-catalogue`) alive and `status.txt` refreshed; `config.json` has
   `cds_route_enabled: false`; the failed CDS cyclones now `PENDING` without claims (counts by state and
   source); exactly one `arco_extract` process; its first `progress` line resumed at the `next_time` of
   `state.json`; no new `FAILED_*`. Then start, in `tmux` session `lec-watch`, a small read-only logger
   that appends every 30 min, for 48 h, to `$RUN/logs/m03_followup.log`: time, counts by state and
   source, `arco/progress.json`, number of `arco_extract` processes (no network, no writes elsewhere;
   it ends by itself). Note also why `lec-arco` reads at ~42 MB/s against 72 before (sharing with
   `cm14ocean` is the likely cause; change nothing). Close the connection.

## Report

Append to `docs/live/CM-06/RUN_02_REPORT.md` (section "Mandate 03, 2026-12-…"): connection start/end times, PR commit, counts requeued
by error, claims released, cyclones behind the walk, new counts by state and source, projected end, `lec-arco` rate, the `lec-watch` logger path. A line in
[TASKS.md](TASKS.md). Then tell Danilo in Portuguese in two lines.

## Acceptance criteria

- [x] Flag and `--to-route arco` with tests; PR #2 updated (child, `e557ba9`).
- [ ] `lec-arco` restarted gracefully at its `next_time`; one extractor process; cyclones behind the walk handed over.
- [ ] Scheduler restarted with the CDS route off; `cm14ocean` untouched.
- [ ] The failed CDS cyclones back to `PENDING` without claims; 0 new `FAILED_*` from the CDS.
- [ ] One connection only, MPAS untouched; `lec-watch` logger left running.
- [ ] Report and TASKS line on `main`. Tell the CM-15 thread (through the child conversation) that the connection is closed.
