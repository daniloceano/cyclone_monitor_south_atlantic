# CM-03 — Mandate 01: safety copy of the pipeline data to Swell (I-14)

For **Claude Code on Danilo's Mac**. Scope is only what is written here.

## Context

The current site's pipeline data exist in a single copy: the `data/` folder of the only
clone of this repository on Danilo's Mac (found in CM-02 T5.12: `data/raw` ~654 MB,
`data/processed` ~901 MB). The raw 10 m wind files (`data/raw/wind10/`) were never
found; **do not try to recreate or download them**. Danilo decided the data are not
regenerated (they will be replaced in CM-04).

## Do

1. A fast-forward `git pull` of `main` (to read this mandate) is fine. Otherwise treat
   the clone as read-only: do not modify, move or delete anything in `data/`.
2. On the Mac, build a checksum manifest of everything under the clone's `data/`
   (tracked and untracked files): `sha256  size  relative_path`, sorted by path.
   Save it as `MANIFEST.sha256.txt` next to the copy (step 3), not in the clone.
3. Copy the whole `data/` folder to Swell with `rsync -a` (no `--delete`) into a new
   folder **`~/backups/cyclone_monitor/2026-12-15_mac_data/`** (create it; if it
   already exists, stop and report). Copy the manifest there too.
4. On Swell, recompute sha256 of every copied file and compare with the manifest.
   All must match; any difference → stop and report, do not retry blindly.
5. Make the copy read-only on Swell (`chmod -R a-w` on that folder).
6. Write the summary to this repository, on `main` (documentation only is allowed
   there): append to `docs/live/CM-03/TASKS.md` a line in "Done" and create
   `docs/live/CM-03/BACKUP_I14.md` with: Swell path (the full absolute path on Swell is
   fine; Swell is not the MASTER web machine), date, total size, file count, sha256 of
   the manifest file itself, a short inventory (top-level folders with size and file
   count, plus the largest 10 files), the note that `data/raw/wind10/` does not exist,
   and the result of the checksum comparison.
7. Also note in `BACKUP_I14.md` whether the clone has anything **outside** `data/` that
   is untracked and looks like data (just list it; do not copy it).

## Do not

- Regenerate, convert or delete any data. Touch the MASTER web machine. Change the
  clone's branch or its data. Commit anything except the two documentation files above.

## Report back

Short handoff at the end of `BACKUP_I14.md` ("what was done / what failed"). Then tell
Danilo in Portuguese that it is done.
