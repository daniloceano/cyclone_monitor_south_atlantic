# Mandate — read-only check of Swell after the outage (2026-12-28)

For **Claude Code on Danilo's Mac**, on behalf of every front (CM-06, CM-12, CM-14). Written by the
CM-06 child. **Read [AGENTS.md](../../AGENTS.md) § 9 "Access to Swell" first and follow it strictly.**

## Rules for this check

- **One** ssh connection to Swell (key, usual host alias), everything grouped into a single ssh call
  (or one ControlMaster session). If it fails: wait 15 min, try **once** more; if it fails again, or
  on an authentication or refused-access error, stop and report.
- **Read only.** Do not restart, stop, kill, start, retry, copy or change anything on Swell. If a run
  is alive, leave it alone. Do not connect to MASTER.
- No secrets, no key values, no MASTER host details in anything written.

## What to collect (one ssh call)

1. **Machine:** `date -u; uptime; who -b` (last boot: a reboot means every run stopped), `df -h /p1-swell /home`, `free -g`.
2. **Sessions and processes:** `tmux ls`; `ps -u danilocs -o pid,etime,pcpu,rss,cmd --sort=-pcpu | head -40`.
3. **CM-06 LEC** (run root `/p1-swell/danilocs/lec_catalogue_v1`):
   - `cat logs/status.txt`; `tail -n 30 logs/scheduler.log`; last 20 lines of the ARCO extractor log;
     `cat arco/progress.json`; `tail -n 3 arco/times.jsonl`.
   - **Is `lec-arco` running now? State it clearly** (the order of the resumptions depends on it). It was
     paused 2026-12-23 22:26 BRT with resume point 1990-08-30 12 UTC; an automatic restart was armed:
     find whether it fired (`crontab -l`, `atq`, restart scripts and their logs in `logs/`).
   - Same for `lec-catalogue` and `lec-levels` (`tmux capture-pane -p -t <session> | tail -n 15` is fine).
   - `sqlite3 -readonly state.sqlite3 "select state, source, count(*) from cyclones group by 1,2;"`;
     failed counts by the first 40 characters of `last_error`; `ls claims | wc -l`; `ls ready | wc -l`;
     `du -sh era5 arco 2>/dev/null`.
4. **CM-14:** does `tmux` session `cm14ocean` exist; last progress line of `/home/danilocs/cm14_tmp/ocean_run.log`
   (last reading: 33 %, no failures). Nothing else.
5. **CM-12 copy** ([CM-12/MANDATE-01.md](CM-12/MANDATE-01.md), [PUBLISH_MASTER.md](CM-12/PUBLISH_MASTER.md)):
   on the Swell side, `/home/danilocs/cyclone_monitor_site_data/2026-12-23-cm11/` and any transfer parts
   or logs made for that copy: what exists, sizes, last modification times, any process still copying.

## Report

`docs/live/SWELL_CHECK_2026-12-28.md` on `main` (English; `git pull` before, push after): time of the
check, connection result, boot time, disks, running sessions, then one section per front — CM-06 (both
routes, **`lec-arco` running yes/no**, whether the automatic restart fired, counts by state and source),
CM-14 (`cm14ocean`), CM-12 (copy). Then tell Danilo in Portuguese, in three or four lines.
