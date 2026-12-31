# CM-15 — Mandate 02: copy to the storage area, check, and test build

**Status: ready. Danilo allowed two short connections for it beside the MPAS watchers on 2026-12-29** (decision card "Liberar as duas
conexões"): one to start the copy, one on the next day to bring the result. No third one.

For **Claude Code on Danilo's Mac**. **[AGENTS.md § 9](../../../AGENTS.md#9-access-to-swell) prevails over every step.** The rules of
[mandate 01](MANDATE-01.md), "Beside the MPAS watchers" and "Before connecting", hold here too. **Nothing is deleted, moved or overwritten.**

[`copy_to_sto.sh`](copy_to_sto.sh) does everything by itself on Swell, one step at a time, at the lowest priority and at most 10 MB/s:

1. Copies to `/p1-sto-swell/danilocs`, first what cannot be made again: the two raw track databases, the received files, the 10 m wind of the old clone and
   the safety copy of the Mac; then the catalogue's products. Not copied: the old samples (candidates to delete) and the LEC (T7).
2. After each copy, reads every file again and compares the sha256 with the original's, with the published manifest and with the raw databases' manifests.
3. As a test, builds the published site data again from the new place, with the same code (`b8ee97b`, in a temporary git worktree), and compares every
   file with the manifest of `2026-12-23-cm11`.

It stops at the first problem and goes on from there if started again. Tested in the cloud with a small imitation of the folders, with a damaged file too; never run on Swell.

## First connection (one ssh call)

1. Read only: `date -u`, `uptime`, `tmux ls`, `df -h` of the three areas, last LEC progress. If a new heavy run of the project is going besides the LEC, stop and report.
2. Check that `b8ee97b` exists in `/home/danilocs/cyclone_monitor_site_repo` (`git cat-file -t b8ee97b`), and `head -2` of
   `/home/danilocs/cyclone_monitor_site_data/2026-12-23-cm11/MANIFEST.sha256.txt`. If either is not there, stop.
3. Send `copy_to_sto.sh` to `/home/danilocs/cm15_tmp/` (`storage.py` is there; its sha256 must be that of the catalogue's `main`) and start it in `tmux` session `cm15copy`:
   `PY=<python of sacat312> bash /home/danilocs/cm15_tmp/copy_to_sto.sh 2>&1 | tee -a /home/danilocs/cm15_tmp/copy.log`
4. See that `copy.state` has a first line and close the connection.

## Second connection, on the next day, when Danilo asks (one ssh call)

**Free since 2026-12-30, 22:03 (Brasília):** CM-14 no longer needs Swell. Its sender (`tmux` `cm14pub`) may still be running and gives up by itself after 48 h: do not touch it, nor
the folder `2026-12-29-cm14`. On 30 December Swell's network was very slow (about 47 kB/s in at 10:16) and the storage area is a network mount, so the copy
may be late. Look only at small files and add, read only: is `cm15copy` alive, the last two progress lines of `copy.log` with their times, and the bytes received and sent by
the network interfaces in 5 seconds (`/proc/net/dev` read twice). If the storage area does not answer, do not insist: report and close.

Expected: about 8 h of copy, 2 to 3 h of build, and the checks, whose time is not known.

Read only: `copy.state`, last 60 lines of `copy.log`, everything in `results/` except `new_manifest.txt` and the two lists `gramcianinov_*.txt`, `build_log.json` of the test and of
`2026-12-23-cm11`, `df -h`, last block of `m03_followup.log`. If the last line is not `DONE`, bring the same and start nothing again: the child decides.

## Report

`docs/live/CM-15/RUN_02_REPORT.md` on `main` (public repository, same care as in mandate 01): times of each step, files and GB, result of every check,
the comparison with the published build (including what differs in `build_log.json`), the LEC's pace at each line of `copy.state`, sizes, what failed. A line in [TASKS.md](TASKS.md). Then
tell Danilo in Portuguese, in two or three lines.

## Do not

Delete or change any original, the test build or the worktree; change `config/paths.*`; `git pull` in the clones; touch MPAS, `lec-*` or the web machine; schedule anything.
