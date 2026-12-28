# Swell check after the outage — 2026-12-28

Read-only check asked for in [SWELL_CHECK_MANDATE.md](SWELL_CHECK_MANDATE.md), by Claude Code on Danilo's Mac, under
[AGENTS.md § 9](../../AGENTS.md#9-access-to-swell). Nothing was started, stopped or changed on Swell. Times are UTC
(Brasília = UTC − 3 h).

## Summary

- **Swell did not reboot.** It lost its network, and the runs stayed alive.
- **`lec-arco` is running: YES.** The automatic restart fired on 2026-12-24, and the run advances again since today. **Do not start it again.**
- **`cm14ocean` is running: YES,** at the same time as the LEC. Do not start it again.
- **The outage left failures to redo:** 1,427 cyclones `FAILED_FINAL` in the LEC and 5,228 failed times in the waves.
- **The CM-12 copy is stopped;** its source folder on Swell is there.

## Machine

| Item | Value |
|---|---|
| Check | 2026-12-28 17:24:19 to 17:24:23, one ssh call by the usual alias, first attempt, no error |
| Last boot | 2026-12-11 20:18; up 16 days 21 h |
| Load, memory | 3.5; 987 of 1007 GB available |
| `/p1-swell` | 53 of 182 TB used (31 %), 120 TB free |
| `/home` | 882 GB of 1.3 TB used (72 %), 356 GB free |
| `tmux` sessions | `lec-catalogue` (since 22 Dec 12:28), `cm14ocean` (23 Dec 10:17), `lec-arco` (24 Dec 11:26) |

**Another login was open:** an interactive shell of the same user, opened at about 17:13, origin not checked. No ssh was
active on this Mac before the check, and the login was only seen in the output. It should be identified before the next
connection (§ 9, rule 1).

**When the network came back:** not logged directly. The current extractor process started at about 16:14 and
opened the Google store at 16:19, so the network was back by 16:19 at the latest.

## CM-06 — LEC (`/p1-swell/danilocs/lec_catalogue_v1`)

### Google route (`lec-arco`): running

- **The automatic restart fired:** `relaunch.log` says `2026-12-24T11:26:18Z lec-arco relaunched`. This was the script's
  10-hour limit. The script has ended, and no other restart is armed for this run (`crontab` has only an unrelated
  monitor; `atq` is not installed).
- **No net progress until today.** The start script tries again after each failure; the current process dates from today, 16:14.
- **It resumed from the right point:** 576 times done since the restart, which is exactly 1990-08-30 12 UTC to 1990-11-10 09 UTC.
- **Now:** next time 1990-11-10 12 UTC, 80,494 times left, 6.74 s per time, 42.3 MB/s, 64 connections, no failures, 7 requests repeated.
  Before the pause it made 72.5 MB/s and 3.76 s per time. The cause of the difference was not investigated.

### Scheduler (`lec-catalogue`) and CDS route: running

- Same process since 22 Dec 12:28; `status.txt` updated at 17:23:47. `scheduler.log` is empty (0 bytes since the start), so it says nothing.
- 112 cyclones completed in the last hour, all by the Google route. The CDS route has 64 complete, none in the last 6 h, and
  one request open (20180341, for about 1 h).
- **Projected end in `status.txt`: 2027-01-04 00:03 UTC**, if nothing stops. It should not be taken as including the
  failed cyclones below.

### `lec-levels`: ended

There is no session. The test finished on 22 Dec 21:53 with `switch_to_13: false` (13 levels were not faster than 37).

### Counts

| State | Source | Cyclones |
|---|---|---:|
| `COMPLETE` | arco | 6,986 |
| `COMPLETE` | cds | 64 |
| `COMPLETE` | reused | 83 |
| `COMPUTING` | arco | 1 |
| `DOWNLOADING` | none yet | 1 |
| `DEFERRED` | none | 507 |
| `FAILED_FINAL` | none | **1,427** |
| `PENDING` | none | 16,441 |
| **Total** | | **25,510** |

| Failure (first 40 characters of `last_error`) | Cyclones |
|---|---:|
| `HTTPSConnectionPool(host='cds.climate.co` | 1,422 |
| `500 Server Error: Internal Server Error ` | 5 |

The five messages visible in full in `status.txt` are name-resolution errors, which fits the CDS route using up its attempts
without network. The other messages were not read in full.

`claims`: 8,488. `ready`: 0. `era5`: 18 GB. `arco`: 13 GB.

## CM-14 — waves (`cm14ocean`): running

- Same process since 23 Dec 13:12: it went through the outage without restarting.
- Last line (17:22:05): **23,772 of 61,392 times done (38.7 %), 5,228 failed, 32,392 left**, at 1998-11-06 18 UTC. The previous
  reading was 33 % without failures.
- Its own projection is 138.7 h, about 2027-01-03 12 UTC, without redoing the failed times. They probably come from the outage; their
  errors were not read. Part B, step 1 of [CM-14/MANDATE-01.md](CM-14/MANDATE-01.md) already repeats failed times once.

## CM-12 — copy of the CM-10 and CM-11 data: stopped

- **Source intact by name and date, not by checksum:** `/home/danilocs/cyclone_monitor_site_data/2026-12-23-cm11/`, 54 GB on disk,
  `data/` and `MANIFEST.sha256.txt` (138,087,419 bytes), last changed 23 Dec 02:18.
- **No copy process is running.** The upload script ended by its own time limit on 26 Dec 01:04; the last lines of its log are
  name-resolution errors.
- **Left on Swell:** `/home/danilocs/cm12_tmp/` (scripts, list of pieces, logs; about 300 kB). No transfer parts there: pieces were streamed.
- The web machine and the temporary transfer folder were not contacted. The last known state is still 26 of 157 pieces.

## For the mother conversation to decide

1. **Two runs are already going together** (LEC and waves), while § 9 asks for one at a time when resuming. Neither was resumed by
   this check. Leave both, or stop one?
2. **The CM-12 copy** was planned first, but `lec-arco` is running and pausing it again needs Danilo's authorisation (CM-12 mandate 01, amendment 5).
3. **The 1,427 failed cyclones:** CM-06 has to find out whether the Google route will still cover them or they must be put
   back in the queue. This check did not establish it.
