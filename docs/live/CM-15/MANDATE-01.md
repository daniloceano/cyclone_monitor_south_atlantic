# CM-15 — Mandate 01: inventory and test of the storage area

**Status: ready, but do not run before CM-15's child conversation hands it to Danilo** (order of the [queue](../QUEUE.md): CM-14, CM-06, CM-15).

For **Claude Code on Danilo's Mac**. **[AGENTS.md § 9](../../../AGENTS.md#9-access-to-swell) prevails over every step:** one connection at a time
counting every session and project, commands grouped, one retry after 15 minutes, stop at the first authentication error.

**Nothing is copied, moved or deleted here.** The only writing on Swell is a work folder in `/home/danilocs/cm15_tmp/` and test folders
that the tool makes and removes in the storage area.

## Before connecting

1. No other session is connected to Swell (`pgrep -fl ssh` on the Mac; ask Danilo about his own if in doubt).
2. `git pull` of the catalogue on the Mac; `scripts/storage/storage.py` must exist (PR #24). It uses only the standard library.
   **Do not `git pull` the catalogue clone on Swell:** CM-14's script works from it.

## First connection (one ssh call)

1. **State, read only:** `date -u`, `uptime`, `tmux ls`, last line of the LEC's progress (`/p1-swell/danilocs/lec_catalogue_v1/arco/progress.json`) and
   of the waves (`/home/danilocs/cm14_tmp/finish_waves.state` and the last `progress` of `ocean_run.log`).
2. **Storage area, read only:** `df -hT` and `df -i` of `/home`, `/p1-swell` and `/p1-sto-swell`; `quota -s` (and `lfs quota` or the like if the filesystem has one);
   type and options of the mount; `ls -la /p1-sto-swell /p1-sto-swell/danilocs`; any README or `.snapshot` there that speaks of
   quota, backup or how long files are kept. If nothing says whether there is a backup, write "not known": do not guess.
3. **Who points to the old places, read only:** `crontab -l`; symbolic links in `/home/danilocs` (depth 1) that point to the folders of the next step.
4. Create `/home/danilocs/cm15_tmp/`, send `storage.py` and the script below through the same call, and start the script in `tmux` session `cm15inv`:

   ```bash
   #!/usr/bin/env bash
   # Read only, except for the test folders that `speed` makes and removes.
   set -uo pipefail
   cd /home/danilocs/cm15_tmp
   PY=$1                       # python of the environment sacat312
   CAT=/home/danilocs/south-atlantic-cyclone-catalogue/data
   STO=/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue
   RUN="nice -n 19 ionice -c 3 $PY storage.py"
   # Speed first: short. The three kinds of small file.
   for d in satellite/ir satellite_values/ir era5/msl; do
     $RUN speed --source $CAT/processed/$d --dest $STO --n 1500 --max-seconds 120 > speed_${d//\//_}.json; echo "speed $d exit $?"
   done
   # The catalogue comes first, so that files shared by hard link are counted there and not in the site builds.
   shopt -s nullglob
   $RUN inventory $CAT /home/danilocs/cyclone_monitor_site_data /home/danilocs/cyclone_monitor_site_repo \
     /home/danilocs/received_data /home/danilocs/backups/cyclone_monitor \
     /home/danilocs/g04_scratch/cm04_03 /home/danilocs/g04_scratch/cm05_03 /home/danilocs/cm[01][0-9]_tmp \
     /p1-swell/danilocs/cyclone_monitor_south_atlantic $STO \
     --depth 3 --out inventory.json > inventory.md; echo "inventory exit $?"
   $RUN inventory /p1-swell/danilocs/lec_catalogue_v1 --depth 1 --out inventory_lec.json > inventory_lec.md; echo "lec exit $?"
   echo DONE
   ```

   `bash inventory.sh <python> 2>&1 | tee inventory.log`. The LEC deletes files while it is measured: a few "No such file" errors there are normal.
5. See that the session is alive and **close the connection**, the shared one too.

## Second connection, at least 30 minutes later (one ssh call)

Bring `inventory.log`, the `.md`, `.json` and `speed_*.json` files, and the LEC's and the waves' last progress. If `DONE` is not there, bring what
exists, close and look once more after another 30 minutes or later. Check that no `cm15_speed_*` folder is left in `$STO`; if one is, its path goes in the report.
Close the connection.

## Report

`docs/live/CM-15/RUN_01_REPORT.md` on `main`. **Public repository: no addresses, server names, users of other people, keys or details of the
web machine;** in the mount, only type and options.

1. State of the machine, and the LEC's and the waves' pace before and after.
2. Space, limit of files, quota, backup (what was found or "not known").
3. Speed, one line per kind of file: writing, reading, hard links (work or not), one tar. Projected time of the copy: files of the inventory of `$CAT`
   (without the ocean stores) divided by the slowest writing speed.
4. Inventory: one line per folder with path, files, GB, GB not shared, last change, who uses it (processes, mandates still to run), whether it can be made
   again (how, or "no"), and a proposal: **moves / stays / candidate to delete / does not belong to the project**. The raw tracks, the received files and the safety
   copy of the Mac cannot be made again.
5. Symbolic links and unreadable entries, all of them.
6. What failed.

**Gate for the copy (decided by the child, not here):** hard links work; space and number of files allow at least twice the inventory; projected copy up to
24 h. If hard links do not work or it is slower, the child proposes another way.

Put the tables and `speed_*.json` numbers in the report, not the raw files. A line in [TASKS.md](TASKS.md). Then tell Danilo in Portuguese, in two or
three lines, what was found.

## Do not

Copy, move, change or delete anything that exists; use more than one process on Swell; touch `lec-*`, `cm14*` or any other run; read inside folders of other
projects or in the CDS keys; contact the web machine.
