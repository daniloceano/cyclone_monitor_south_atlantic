#!/usr/bin/env bash
# CM-15, MANDATE-02: copy the project's data to the storage area, check every file and build the site data there
# as a test, on Swell, without a person or a connection. Run it in tmux; the same command goes on where it stopped.
#
# Nothing is deleted, moved or overwritten, and nothing outside $STO and $WORK is written (besides the entry of the
# temporary git worktree). It stops at the first problem; the state is in $WORK/copy.state.
set -Eeuo pipefail

: "${PY:?python of the environment sacat312}"
HOME_D=${HOME_D:-/home/danilocs} P1=${P1:-/p1-swell/danilocs} STO=${STO:-/p1-sto-swell/danilocs}
WORK=${WORK:-$HOME_D/cm15_tmp} MAX=${MAX:-10} # MB/s
COMMIT=${COMMIT:-b8ee97b}                     # code of the published build that is the reference
CAT=$HOME_D/south-atlantic-cyclone-catalogue/data
REF=$HOME_D/cyclone_monitor_site_data/2026-12-23-cm11
NEW=$STO/south-atlantic-cyclone-catalogue
OUT=$STO/cyclone_monitor_site_data/cm15-test
ARCHIVE=$STO/cyclone_monitor_archive
LOW="nice -n 19 ionice -c 3"

step=start
state() {
  step=$1
  echo "$(date -u +%FT%TZ) $1 | LEC: $(tr -d '\n' < "$P1/lec_catalogue_v1/arco/progress.json" 2>/dev/null | cut -c1-300 || true)" | tee -a "$WORK/copy.state"
}
trap 'echo "$(date -u +%FT%TZ) STOPPED at: $step" | tee -a "$WORK/copy.state"' ERR

cd "$WORK"
exec 9>"$WORK/copy.lock"
flock -n 9 || { echo "another copy of this script is running"; exit 1; }
mkdir -p journals results

copy_and_check() { # name, source, destination, options of verify, --, excluded paths
  local name=$1 src=$2 dst=$3; shift 3
  local extra=() skip=()
  while [ $# -gt 0 ] && [ "$1" != "--" ]; do extra+=("$1"); shift; done
  [ $# -gt 0 ] && shift
  [ $# -gt 0 ] && skip=(--exclude "$@")
  if grep -qs '"pass": true' "results/verify_$name.json"; then echo "$name: already checked"; return; fi
  state "copy $name"
  $LOW "$PY" storage.py copy "$src" "$dst" --journal "journals/$name.txt" --max-mb-s "$MAX" "${skip[@]}"
  state "check $name"
  $LOW "$PY" storage.py verify "$src" "$dst" --journal "journals/$name.txt" "${extra[@]}" "${skip[@]}" > "results/verify_$name.json.tmp" ||
    { cat "results/verify_$name.json.tmp"; false; }
  mv "results/verify_$name.json.tmp" "results/verify_$name.json"
  cat "results/verify_$name.json"
}

raw_manifest() { # the raw folders list "sha256  size  path"; make the usual two columns
  awk 'NF == 3 {print $1 "  " $3}' "$CAT/raw/$1/MANIFEST.sha256.txt" > "results/$1.txt"
}

# What cannot be made again goes first.
raw_manifest gramcianinov_v4
raw_manifest gramcianinov_update_2026-12-16
copy_and_check raw_v4 "$CAT/raw/gramcianinov_v4" "$NEW/raw/gramcianinov_v4" --manifest results/gramcianinov_v4.txt
copy_and_check raw_update "$CAT/raw/gramcianinov_update_2026-12-16" "$NEW/raw/gramcianinov_update_2026-12-16" \
  --manifest results/gramcianinov_update_2026-12-16.txt
copy_and_check external "$CAT/external" "$NEW/external"
copy_and_check received "$HOME_D/received_data" "$ARCHIVE/received_data"
copy_and_check wind10 "$P1/cyclone_monitor_south_atlantic/data/raw/wind10" "$ARCHIVE/raw_wind10"
copy_and_check mac_copy "$HOME_D/backups/cyclone_monitor" "$ARCHIVE/backups"

# The catalogue's products, compared also with the manifest of the published build. The excluded names are the stores
# and work files of CM-14, which are already in the destination, CM-07's future ones and the old samples.
prefix=$(awk '$2 ~ /era5\/meta\.json$/ && !p {p = $2; sub(/era5\/meta\.json$/, "", p); sub(/^\.\//, "", p); print p; exit}' "$REF/MANIFEST.sha256.txt")
copy_and_check processed "$CAT/processed" "$NEW/processed" --manifest "$REF/MANIFEST.sha256.txt" --prefix "$prefix" -- \
  wind025 waves sst passage ocean_work ocean_sample ocean_checks.json MANIFEST_ocean.sha256.txt \
  era5_sample era5_sample_work satellite_sample_work satellite_values_sample_work

# Test: the published build made again from the new place, with the same code, and compared file by file.
state "build of the site data"
[ -d "$WORK/site_test" ] || git -C "$HOME_D/cyclone_monitor_site_repo" worktree add --detach "$WORK/site_test" "$COMMIT"
mkdir -p "$OUT"
(cd "$WORK/site_test" &&
  $LOW "$PY" scripts/build_site_data_from_catalogue.py --catalogue "$NEW/processed" --satellite "$NEW/processed" \
    --era5 "$NEW/processed" --old-data site/public/data --out "$OUT/data" &&
  $LOW "$PY" scripts/compute_basin_intersections.py --data-dir "$OUT/data") > results/build.log 2>&1

state "comparison with the published build"
(cd "$OUT/data" && find . -type f -print0 | $LOW xargs -0 -P 2 -n 500 sha256sum) > results/new_manifest.txt
$LOW "$PY" - "$REF/MANIFEST.sha256.txt" "$prefix" results/new_manifest.txt "$REF/data" "$OUT/data" <<'PY' | tee results/compare.json
import json, sys
ref, prefix, new, ref_data, new_data = sys.argv[1:]
def read(path, start):
    found = {}
    for line in open(path):
        digest, name = line.rstrip("\n").split(maxsplit=1)
        found[name.lstrip("*").removeprefix("./").removeprefix(start)] = digest
    return found
a, b = read(ref, prefix), read(new, "")
differ = sorted(k for k in a.keys() & b.keys() if a[k] != b[k])
def without_dates(path):
    d = json.load(open(path))
    return {k: v for k, v in d.items() if k not in ("generated", "finished_utc")} if isinstance(d, dict) else d
only_dates = []
for k in differ:
    if k.endswith(".json") and without_dates(f"{ref_data}/{k}") == without_dates(f"{new_data}/{k}"):
        only_dates.append(k)
real = [k for k in differ if k not in only_dates]
print(json.dumps({"published": len(a), "new": len(b), "missing": len(a.keys() - b.keys()), "extra": len(b.keys() - a.keys()),
                  "differ_only_in_the_date": only_dates, "differ": real[:50], "n_differ": len(real)}, indent=1))
# build_log.json also has folders, durations and commits: a person reads it.
sys.exit(0 if a and a.keys() == b.keys() and set(real) <= {"build_log.json"} else 1)
PY

state "sizes"
for d in "$NEW"/raw "$NEW"/external "$NEW"/processed/* "$ARCHIVE"/* "$OUT"; do
  [ -d "$d" ] && echo "$d $(find "$d" -type f | wc -l) files $(du -sb "$d" | cut -f1) bytes"
done | tee results/sizes.txt
df -h "$HOME_D" "$STO"
state DONE
