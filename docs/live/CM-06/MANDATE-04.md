# CM-06 — Mandate 04: progress check and, if finished, validation of the LEC run

For **Claude Code on Danilo's Mac**. **Read [AGENTS.md](../../../AGENTS.md) § 9 "Access to Swell" first.**
Danilo's MPAS watchers log into Swell every 10–15 min: this mandate is **one connection**, opened right
after a watcher query has ended, only with Danilo's ok for this connection. Never stop, change or read
into anything of MPAS or of other fronts' sessions. Run root `RUN=/p1-swell/danilocs/lec_catalogue_v1`,
checkout `/p1-swell/danilocs/lec-climatology-rerun-cm06` (branch `cm06/catalogue-population`).

## In the one connection

1. `date -u; uptime`; `tmux ls`; processes of `lec-catalogue`, `lec-arco`, `lec-watch`.
2. `cat $RUN/logs/status.txt`; `tail -n 20 $RUN/logs/m03_followup.log`; `cat $RUN/arco/progress.json`;
   read-only counts by state and source (`sqlite3 -readonly`); failed counts by error.
3. **If not finished:** record the position of the walk, the rate (MB/s, s per time) since 29 Dec, any
   failures, and the projected end. Do **not** restart anything unless a route has died; if one has, restart it
   once with its usual start script (graceful, as in mandate 03) and say so. Close the connection.
4. **If finished** (no `PENDING`, `DOWNLOAD*`, `COMPUT*` or `VALIDATING`; only `COMPLETE`, `DEFERRED` and,
   possibly, `FAILED_*`):
   - If there are `FAILED_*`: list them by error; run `retry-failures --to-route arco` and hand them over with
     `arco_extract extract --hand-over` (they are behind the walk), in `tmux` session `lec-retry`. Do not wait.
   - Otherwise, start `validate_run` (catalogue mode) in `tmux` session `lec-validate`, writing to
     `$RUN/logs/validate_run.log` (use `--workers 8`; it opens every product and may take hours). Do not wait.
   - The schedulers may be stopped gracefully once nothing is left for them (`pipeline stop`; `arco/STOP`), so
     they do not keep a connection pool open. `lec-watch` may be left to end by itself.
   - Record disk use of `$RUN` (`du -sh lec_results era5 arco`).
   Close the connection.

## Report

Append to `docs/live/CM-06/RUN_02_REPORT.md` (section "Mandate 04, <date>"): connection times, counts by state
and source, rate and projected end (or end time), failures, what was started (`lec-retry` / `lec-validate`) and
its log path, disk use. A line in [TASKS.md](TASKS.md). Then tell Danilo in Portuguese in two lines.
