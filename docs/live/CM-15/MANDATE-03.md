# CM-15 — Mandate 03: site data made from the storage area, compared with those in `/home`

**Status: ready. Danilo allowed two short connections for it, with MPAS running, and the sizes of the folders of `/home/danilocs`, on 2026-12-30** (decision
card "Liberar conexões e medição"). No third connection.

For **Claude Code on Danilo's Mac**. **[AGENTS.md § 9](../../../AGENTS.md#9-access-to-swell) prevails over every step.** The rules of
[mandate 01](MANDATE-01.md), "Beside the MPAS watchers" and "Before connecting", hold here too. **Nothing is deleted, moved or overwritten.**

[`finish_copy.sh`](finish_copy.sh) does by itself on Swell what the [run 02](RUN_02_REPORT.md) left:

1. Adds up sizes in `/home/danilocs` by first folder, and how much changed since 28 December (names, sizes and dates only).
2. Accepts the last check of the copy, only if its single problem is the known false alarm of `build_log.json`.
3. Makes the build `2026-12-29-cm14` again from the storage area, with the same code (`a3196fb`), in `/p1-sto-swell/danilocs/cyclone_monitor_site_data/2026-12-29-cm14`.
   It is the newest build, uses every store (wind, waves and sea temperature too) and is the one being published. It replaces `2026-12-23-cm11` as reference.
4. Compares every file with the manifest of the one in `/home`. Dates are ignored wherever they are (`SOURCES.md` and `basin_intersections.json` too).

Tested in the cloud with a small imitation of the folders: false alarm accepted, another problem refused, dates ignored, damaged file found. Never run on Swell.

## First connection (one ssh call)

1. Read only: `date -u`, `uptime`, `tmux ls`, `df -h` of the three areas, last LEC progress; `git cat-file -t a3196fb` in `/home/danilocs/cyclone_monitor_site_repo`; the manifest of
   `2026-12-29-cm14` exists. If one is missing, or `cm15_tmp/site_test` already exists, stop and report.
2. Send `finish_copy.sh` to `/home/danilocs/cm15_tmp/` and start it in `tmux` session `cm15fin`:
   `PY=<python of sacat312> bash /home/danilocs/cm15_tmp/finish_copy.sh 2>&1 | tee -a /home/danilocs/cm15_tmp/finish.log`
3. See that `finish.state` has a first line and close the connection.

## Second connection, when Danilo asks, at least 4 hours later (one ssh call)

**Changed by Danilo on 2026-12-30, 22:43 (Brasília):** the first connection was made at 22:29, and he asked for the second one to be made during the night without him. It is scheduled once, for
2026-12-31 at 06:00 (Brasília), on the Mac, by the session that holds this mandate. One attempt, and the single repetition of § 9 only if the connection fails. If another session is
connected (apart from the MPAS project), wait up to 1 hour for it to end, then give up. Then write the report on `main`, without waiting for him. The list of `/home` stays in the conversation.

About 1.49 million hard links at 160 per second are 2 h 40 min; the rest was not measured. Read only: `finish.state`, last 60 lines of `finish.log`, `results/home_sizes.txt`, `compare.json`,
`sizes.txt`, `verify_processed.json`, the end of `build.log`, `df -h`, last LEC progress. If the last line is not `DONE`, bring the same and start nothing again.

## Report

`docs/live/CM-15/RUN_03_REPORT.md` on `main` (public repository, same care as before): times, result of the comparison, what differs in `build_log.json`, sizes, the LEC's pace, what failed. A line in
[TASKS.md](TASKS.md). **`home_sizes.txt` goes only to Danilo, in the conversation:** it names folders of other projects. In the report, say only how much is this project's.

## Do not

Touch or delete any original, the folder `2026-12-29-cm14` of `/home`, `cm14pub`, `lec-*`, MPAS or the web machine; open files of other projects; change `config/paths.*`; `git pull` in the
clones; schedule anything.
