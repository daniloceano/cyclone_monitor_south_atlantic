# CM-14 — Run 02: site data and preview (mandate 02)

**State: in progress.** Connection A done; connection B pending, to be asked for by Danilo. No third connection.

## Conditions (checked on the Mac, 2026-12-29)

All four met: Part B done for the three stores; CM-10/CM-11 data live and accepted (mandate 01 of CM-12, `QUEUE.md`); `main`
includes `756f67d`, PR #35 and the three sources; PR #43 and `FieldsWindow.tsx` present.

## Connection A — 2026-12-29, 19:04:32 to 19:04:59 UTC

- Right after an MPAS watcher's query (next one 368 s later), with no other ssh process on the Mac. Nothing of MPAS was touched.
- Before: `/home` 274 GB free, storage area 318 TB free. `cm15copy` (started 19:00:44 UTC) and the three `lec-*` sessions
  were running and were not touched. LEC: 3.93 s per time (5,040 times done at 19:04:05).
- Started [`run_02/run.sh`](run_02/run.sh) in `tmux` session `cm14m02`, lowered priority. Work folder
  `/home/danilocs/cm14_tmp/mandate02/` (`state`, `run.log`, `results/`); new build `/home/danilocs/cyclone_monitor_site_data/2026-12-29-cm14/`.
- When the connection closed: steps 9 and 10 done (54 rows of cases; 7 of 300 low wind points), `git pull` of the site clone running.

## Connection B — how

One ssh call running `bash /home/danilocs/cm14_tmp/mandate02/bring.sh`, which writes one tar to stdout (data only if the last state is
`DONE`), limited to 20 MB/s on the Mac, extracted into a new empty folder. Wait for a safe window with
[`run_02/gate.sh`](run_02/gate.sh) and check that no other ssh, CM-15's included, is connected.
