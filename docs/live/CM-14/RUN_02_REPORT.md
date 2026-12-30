# CM-14 — Run 02: site data and preview (mandate 02)

**State: in progress.** Stopped at a wrong test (19:12 UTC, 2026-12-29); Danilo then authorised two more connections. Connection C done, D pending.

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

## Connection B — 2026-12-29, 22:05:06 to 22:05:08 UTC

One ssh call, right after an MPAS watcher's query (next one 382 s later), with no other ssh process on the Mac. The last state was
`FAILED at: 2 checks`, so only the state, the log and the small result files came (72 kB). No site data was brought.
`cm15copy` and the `lec-*` sessions were running and were not touched.

## Result of the build (step 2)

Site clone at `a3196fb`. Build and basin intersections both finished, 19:05:06 to 19:12:43 UTC. [`run_02/checks.json`](run_02/checks.json),
[`run_02/build_log.json`](run_02/build_log.json):

| Check | Result |
|---|---|
| `problems`, `warnings` | empty (so no point without a 10 m wind was reported) |
| `wind025` | 61,392 times, 61,392 files, 7.13 GB |
| `waves` | 61,392 times, 184,176 files, 2.70 GB |
| `sst` | 15,348 times, 15,348 files, 1.07 GB |
| `satellite`, `era5` | equal to `2026-12-23-cm11` |
| `counts` | equal but the wind: `with_wind10` 25,508 = `tracks`; `with_wind100` gone |
| no `wind/` folder | pass |
| `sources.json` has the three entries | reported **FAIL**, wrongly |

**The wrong test.** It looked for `era5_ocean`, `explosive_deepening` and `cps_notable` at the top level of `sources.json`; they are under
its `sources` key. The registry the build used has the same sha256 as the one in the repository, and that one has the three under
`sources`. The written `sources.json` in the build was not read back.

## Not done

- On Swell: `MANIFEST.sha256.txt`, the list of files that differ from `2026-12-23-cm11`, the sizes (step 8), the list of files for the Mac.
- Steps 3 to 7: Mac copy, preview, tests, passage comparison, times, screenshots.
- `CASES_CHECK.md` and `LOW_WIND_POINTS.md` were not written. Their raw tables came: [`run_02/cases.csv`](run_02/cases.csv) (54 rows)
  and [`run_02/low_wind.csv`](run_02/low_wind.csv) (the hours around the 7 low points of 300).

## To finish, if Danilo authorises it

The build in `/home/danilocs/cyclone_monitor_site_data/2026-12-29-cm14/` stays and need not be made again. It takes two more connections:
one to correct the test (`["sources"]`) and run `checks.py` and `manifest.py` in `tmux`, one later to bring the files with `bring.sh`.
The duration of the manifest (about 1.5 million files) was not measured.

## LEC pace

3.93 s per time at 19:04 UTC and 3.95 s at 22:04 UTC. `retried_requests` went from 0 to 132, with no failure listed; cause not looked into.

## Connection C — 2026-12-30, 01:51:00 to 01:51:28 UTC

Authorised by Danilo ("Sim" to two more connections, same conditions). Right after an MPAS watcher's query (next one 497 s later), with no other ssh
process on the Mac. Sent [`run_02/checks_v2.py`](run_02/checks_v2.py) (only change: `["sources"]`; 12 of 12 pass on the Mac and on Swell) and
[`run_02/resume.sh`](run_02/resume.sh), started in `tmux` session `cm14m02`. Nothing is rebuilt. When the connection closed, the manifest was being made.
`/home` had 263 GB free. `cm15copy` and the `lec-*` sessions were not touched.

Steps 9 and 10 are written: [`../CM-08/CASES_CHECK.md`](../CM-08/CASES_CHECK.md), [`LOW_WIND_POINTS.md`](LOW_WIND_POINTS.md).
Connection D is the same `bring.sh` call of connection B.
