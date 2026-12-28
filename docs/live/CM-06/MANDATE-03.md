# CM-06 — Mandate 03: hand the 1,427 failed cyclones to the Google route; stop the CDS route

For **Claude Code on Danilo's Mac**. **Read [AGENTS.md](../../../AGENTS.md) § 9 "Access to Swell" first and
follow it** (one connection, grouped commands, one retry after 15 min, stop on auth errors). Run it
only when the mother conversation gives CM-06 its turn on Swell. Background:
[SWELL_CHECK_2026-12-28.md](../SWELL_CHECK_2026-12-28.md).

## Why

- 1,427 cyclones are `FAILED_FINAL`, 1,422 of them with `HTTPSConnectionPool(host='cds.climate.co…` and 5
  with HTTP 500: the CDS route used up its attempts while Swell had no network (23–28 Dec). They are not
  scientific failures.
- They still hold their CDS claim (`claims/<id>`), so the Google route (`lec-arco`), which skips claimed
  cyclones, would **never** compute them, and the existing `retry-failures` would send them back to the CDS.
- The CDS route made 64 cyclones in 6 days (none in the last 6 h) against ~110 per hour from Google; the
  13-level test did not help (`switch_to_13: false`). Its claims only take cyclones away from the fast
  route. **Child's decision (reversible, TASKS.md L5): stop the CDS route; the Google route computes every
  remaining cyclone,** same configuration (37 levels, 3-hourly), as validated in mandate 02.
- The failed cyclones are the newest (the CDS walked back from 2020); `lec-arco` is around November 1990
  and reaches the 2010s in a few days, so this must be done before it gets there.

## Steps

1. **Code** (branch `cm06/catalogue-population`, same PR #2 on `lec-climatology-rerun`; tests first, on
   the Mac):
   - a config flag `cds_route_enabled` (default `true`, so old run roots behave as before): when `false`,
     the scheduler claims no new cyclone for the CDS; a CDS download already running is allowed to
     finish; everything else unchanged (compute, validation, hand-over from `ready/`).
   - `pipeline retry-failures --to-route arco`: for `FAILED_FINAL`/`FAILED_RETRYABLE` cyclones whose
     claim owner is the CDS route and that have **no** valid ERA5 file and no result, release the claim
     and set them `PENDING` (attempt counters 0). Never touch `TOO_SHORT`, `DEFERRED`, `COMPLETE` or
     cyclones claimed by `arco`. Print counts by previous error.
   - Tests for both; `pytest -q` passes. Push.
2. **On Swell, one connection:** `git pull` the branch in the server checkout. Then, in this order:
   graceful `pipeline stop` of the scheduler (`lec-catalogue`), wait until it has exited (the open CDS
   request may be left to be retried later by Google: if it does not exit within 15 min, report and stop
   here), set `cds_route_enabled: false` in `config.json` (backup the file first), run
   `retry-failures --to-route arco`, start the scheduler again with the usual start script in the same
   `tmux` session. **Do not touch `lec-arco` or `cm14ocean`.**
3. Check after 30 min (one short check, § 9 rule 2): `status.txt`, counts by state and source, no
   `FAILED_*` from the CDS growing, `lec-arco` advancing. Also record why `lec-arco` reads at ~42 MB/s
   against 72 before (sharing with `cm14ocean` is the likely cause; just note it, change nothing).

## Report

Append to `docs/live/CM-06/RUN_02_REPORT.md` (section "Mandate 03, 2026-12-…"): PR commit, counts requeued
by error, claims released, new counts by state and source, projected end, `lec-arco` rate. A line in
[TASKS.md](TASKS.md). Then tell Danilo in Portuguese in two lines.

## Acceptance criteria

- [ ] Flag and `--to-route arco` with tests; PR #2 updated.
- [ ] Scheduler restarted with the CDS route off; `lec-arco` and `cm14ocean` untouched.
- [ ] The failed CDS cyclones back to `PENDING` without claims; 0 new `FAILED_*` from the CDS.
- [ ] Report and TASKS line on `main`.
