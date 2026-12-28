#!/usr/bin/env bash
# CM-14, MANDATE-01 Part A4: everything that is left for the waves, on Swell, without a person or a
# connection from outside. Run it in tmux from the catalogue clone, with OUT set and its environment active.
#
# It waits for the run that is going (it never stops it), repeats the failed times, tests every file and
# does Part B, steps 1 to 5 and 7. It stops at the first problem and writes the state in $LOG/finish_waves.state.
set -Eeuo pipefail

: "${OUT:?folder of the stores}" "${LOG:?folder of the logs}"
POINTS=${POINTS:-data/processed/catalogue_points.parquet}
START=${START:-1979-01-01} END=${END:-2021-01-07} WAIT=${WAIT:-300}
YEARS=${YEARS:-} # only for tests, e.g. "2009 2009"
M="python scripts/era5/make_ocean_fields.py"
COMMON=(--store waves --processed "$OUT" --start "$START" --end "$END")

step=start
state() { step=$1; echo "$(date -u +%FT%TZ) $1" | tee -a "$LOG/finish_waves.state"; }
trap 'echo "$(date -u +%FT%TZ) STOPPED at: $step" | tee -a "$LOG/finish_waves.state"' ERR
complete() { # true when the last run left nothing to do
  python - "$OUT/ocean_work/waves/progress.json" <<'PY'
import json, sys
p = json.load(open(sys.argv[1]))
print(p)
sys.exit(0 if p["done"] == p["times"] and not p["failed"] and not p["left"] else 1)
PY
}

exec 9>"$LOG/finish_waves.lock"
flock -n 9 || { echo "another copy of this script is running"; exit 1; }
cd "$(git rev-parse --show-toplevel)"

state "waiting for the run that is going"
while pgrep -f "^[^ ]*python[0-9.]* [^ ]*make_ocean_fields\.py run --store waves" >/dev/null; do sleep "$WAIT"; done

for attempt in 1 2 3; do
  if complete; then break; fi
  state "repeating the missing times, attempt $attempt"
  $M run "${COMMON[@]}" --conns 2 --max-mb-s 8
done
state "all times present?"
complete

state "testing every file"
for s in waves wind025 sst; do
  [ -d "$OUT/$s" ] || continue
  find "$OUT/$s" -name '*.i16.gz' -print0 | nice -n 19 xargs -0 -P 4 -n 200 gzip -t
  echo "$s: $(find "$OUT/$s" -name '*.i16.gz' | wc -l) files whole; leftovers: $(find "$OUT/$s" -name '*.part' | wc -l)"
done

state "check";       $M check "${COMMON[@]}"
state "verify";      $M verify "${COMMON[@]}" --n-times 30 --max-mb-s 8
state "climatology"; nice -n 10 $M climatology "${COMMON[@]}" ${YEARS:+--years $YEARS}
state "passage";     nice -n 10 $M passage --store waves --processed "$OUT" --points "$POINTS" ${YEARS:+--years $YEARS}

state "manifest and sizes"
(cd "$OUT" && find ocean_checks.json wind025/meta.json waves/meta.json sst/meta.json \
  {wind025,waves,sst}/climatology/meta.json passage/{wind025,waves}/meta.json -print0 \
  | xargs -0 sha256sum > MANIFEST_ocean.sha256.txt && cat MANIFEST_ocean.sha256.txt)
for d in waves/hs waves/tp waves/mwd waves/climatology waves passage/waves; do
  echo "$d $(find "$OUT/$d" -type f | wc -l) files $(du -sb "$OUT/$d" | cut -f1) bytes"
done
state DONE
