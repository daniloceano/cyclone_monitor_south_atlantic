#!/usr/bin/env bash
# CM-14 mandate 02, steps 1, 2, 8, 9 and 10 (the Swell part). Stops at the first failure.
# Writes only in its own work folder and in the new build folder. Nothing is deleted.
set -Eeuo pipefail
export HEAD_EXPECTED=a3196fb30157039f2b048ca4124f2f87582d374f
export W=/home/danilocs/cm14_tmp/mandate02
export R=$W/results
export SITE=/home/danilocs/cyclone_monitor_site_repo
export CAT=/home/danilocs/south-atlantic-cyclone-catalogue/data/processed
export STO=/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue/processed
export BASE=/home/danilocs/cyclone_monitor_site_data
export OLD=$BASE/2026-12-23-cm11
export OUT=$BASE/2026-12-29-cm14
LEC=/p1-swell/danilocs/lec_catalogue_v1
STEP=start
T0=$(date +%s)
mkdir -p "$R"
state() { STEP="$1"; echo "$(date -u +%FT%TZ) $1" | tee -a "$W/state"; }
trap 'rc=$?; [ $rc -eq 0 ] || echo "$(date -u +%FT%TZ) FAILED at: $STEP (exit $rc, after $(( $(date +%s)-T0 )) s)" | tee -a "$W/state"' EXIT
lec() { { date -u +%FT%TZ; cat $LEC/arco/progress.json; echo; tail -n 15 $LEC/logs/m03_followup.log; } > "$R/$1" 2>&1 || true; }

state "1 space"
lec lec_start.txt
df -h "$BASE" /p1-sto-swell/danilocs | tee "$R/df_before.txt"
free_kb=$(df -Pk "$BASE" | awk 'NR==2{print $4}')
[ "$free_kb" -ge $((30*1024*1024)) ] || { echo "less than 30 GB free"; exit 1; }
[ ! -e "$OUT" ] || { echo "$OUT already exists"; exit 1; }
PY=""
for p in $HOME/{miniconda3,anaconda3,miniforge3,mambaforge}/envs/sacat312/bin/python; do [ -x "$p" ] && { PY=$p; break; }; done
[ -n "$PY" ] || PY=$(bash -lic 'conda activate sacat312 >/dev/null 2>&1 && command -v python' 2>/dev/null | tail -1)
[[ "$PY" == *sacat312* ]] || { echo "python of sacat312 not found"; exit 1; }
export PATH="$(dirname "$PY"):$PATH"

state "9-10 tables"
"$PY" "$W/tables.py"

state "2 pull"
cd "$SITE"
git pull --ff-only origin main
git rev-parse HEAD | tee "$R/site_commit.txt"
[ "$(git rev-parse HEAD)" = "$HEAD_EXPECTED" ] || git merge-base --is-ancestor "$HEAD_EXPECTED" HEAD
test -f site/src/components/FieldsWindow.tsx
mkdir "$OUT"

state "2 build"
"$PY" scripts/build_site_data_from_catalogue.py --catalogue "$CAT" --satellite "$CAT" --era5 "$CAT" \
    --ocean "$STO" --old-data site/public/data --out "$OUT/data" 2>&1 | tee "$R/build.log"
state "2 basins"
"$PY" scripts/compute_basin_intersections.py --data-dir "$OUT/data" 2>&1 | tee "$R/basins.log"
cp "$OUT/data/build_log.json" "$R/build_log.json"
cp "$OLD/data/build_log.json" "$R/build_log_cm11.json"
state "2 checks"
"$PY" "$W/checks.py"
state "2+8 manifest, differences, sizes, file list"
"$PY" "$W/manifest.py"

lec lec_end.txt
df -h "$BASE" /p1-sto-swell/danilocs | tee "$R/df_after.txt"
echo "$(( $(date +%s)-T0 ))" > "$R/duration_s.txt"
state "DONE"
