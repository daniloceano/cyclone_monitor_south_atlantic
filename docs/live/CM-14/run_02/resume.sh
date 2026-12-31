#!/usr/bin/env bash
# CM-14 mandate 02, run 02: the rest of steps 2 and 8 on the build already made. Rebuilds nothing.
set -Eeuo pipefail
export W=/home/danilocs/cm14_tmp/mandate02
export R=$W/results
export STO=/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue/processed
export BASE=/home/danilocs/cyclone_monitor_site_data
export OLD=$BASE/2026-12-23-cm11
export OUT=$BASE/2026-12-29-cm14
LEC=/p1-swell/danilocs/lec_catalogue_v1
STEP=resume
T0=$(date +%s)
state() { STEP="$1"; echo "$(date -u +%FT%TZ) $1" | tee -a "$W/state"; }
trap 'rc=$?; [ $rc -eq 0 ] || echo "$(date -u +%FT%TZ) FAILED at: $STEP (exit $rc, after $(( $(date +%s)-T0 )) s)" | tee -a "$W/state"' EXIT
PY=""
for p in $HOME/{miniconda3,anaconda3,miniforge3,mambaforge}/envs/sacat312/bin/python; do [ -x "$p" ] && { PY=$p; break; }; done
[ -n "$PY" ] || PY=$(bash -lic 'conda activate sacat312 >/dev/null 2>&1 && command -v python' 2>/dev/null | tail -1)
[[ "$PY" == *sacat312* ]] || { echo "python of sacat312 not found"; exit 1; }
state "2 checks (corrected)"
"$PY" "$W/checks_v2.py"
state "2+8 manifest, differences, sizes, file list"
"$PY" "$W/manifest.py"
{ date -u +%FT%TZ; cat $LEC/arco/progress.json; echo; tail -n 15 $LEC/logs/m03_followup.log; } > "$R/lec_end.txt" 2>&1 || true
df -h "$BASE" /p1-sto-swell/danilocs | tee "$R/df_after.txt"
echo "$(( $(date +%s)-T0 ))" > "$R/duration_resume_s.txt"
state "DONE"
