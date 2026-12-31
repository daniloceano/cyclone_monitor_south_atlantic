#!/usr/bin/env bash
# CM-15, MANDATE-03: what copy_to_sto.sh left. Accepts the last check of the copy if its only problem is the known false alarm,
# makes the site data of CM-14 (2026-12-29-cm14) again from the storage area with the same code, and compares them file by file.
# Run it in tmux on Swell; it can be started again. Nothing is deleted or overwritten outside $OUT and $WORK.
set -Eeuo pipefail

: "${PY:?python of the environment sacat312}"
HOME_D=${HOME_D:-/home/danilocs} P1=${P1:-/p1-swell/danilocs} STO=${STO:-/p1-sto-swell/danilocs}
WORK=${WORK:-$HOME_D/cm15_tmp}
BUILD=${BUILD:-2026-12-29-cm14} COMMIT=${COMMIT:-a3196fb}
REF=$HOME_D/cyclone_monitor_site_data/$BUILD
NEW=$STO/south-atlantic-cyclone-catalogue
OUT=$STO/cyclone_monitor_site_data/$BUILD
LOW="nice -n 19 ionice -c 3"

step=start
state() {
  step=$1
  echo "$(date -u +%FT%TZ) $1 | LEC: $(tr -d '\n' < "$P1/lec_catalogue_v1/arco/progress.json" 2>/dev/null | cut -c1-300 || true)" | tee -a "$WORK/finish.state"
}
trap 'echo "$(date -u +%FT%TZ) STOPPED at: $step" | tee -a "$WORK/finish.state"' ERR

cd "$WORK"
exec 9>"$WORK/copy.lock"
flock -n 9 || { echo "another copy of this script is running"; exit 1; }

# /home is filling up: only names of the first folder, sizes and dates; no file is opened. The result does not go to the repository.
state "sizes in /home, by first folder"
find "$HOME_D" -xdev -type f -printf '%T@ %s %n %i %P\n' 2>/dev/null | $LOW awk -v since="$(date -d 2026-12-28 +%s)" '
  $3 > 1 { if ($4 in seen) next; seen[$4] }   # files with several names (hard links) count once
  { name = $5; if (!sub(/\/.*/, "", name)) name = "(files outside folders)"; total[name] += $2; if ($1 >= since) recent[name] += $2 }
  END { for (n in total) printf "%.3f GB, %.3f GB changed since 28 December: %s\n", total[n] / 1e9, recent[n] / 1e9, n }' |
  sort -rn > results/home_sizes.txt || echo "sizes of /home incomplete"

state "last check of the copy"
# processed/build_log.json (catalogue) and data/build_log.json (site) are two different files with one name. The copy
# itself is equal to the original: another difference would have another message or raise the count.
"$PY" - results/verify_processed.json <<'PY'
import json, os, sys
final = sys.argv[1]
if not os.path.exists(final):
    r = json.load(open(final + ".tmp"))
    if r["problems"] != 1 or r["first_problems"] != ["different from the manifest: build_log.json"]:
        sys.exit(f"not only the known false alarm: {r['first_problems']}")
    json.dump({**r, "pass": True, "accepted": "build_log.json: the site's file has the same name (MANDATE-03)"}, open(final, "w"), indent=1)
print(open(final).read())
PY

state "build of the site data"
[ -d "$WORK/site_test" ] || git -C "$HOME_D/cyclone_monitor_site_repo" worktree add --detach "$WORK/site_test" "$COMMIT"
mkdir -p "$OUT"
(cd "$WORK/site_test" &&
  $LOW "$PY" scripts/build_site_data_from_catalogue.py --catalogue "$NEW/processed" --satellite "$NEW/processed" \
    --era5 "$NEW/processed" --ocean "$NEW/processed" --old-data site/public/data --out "$OUT/data" &&
  $LOW "$PY" scripts/compute_basin_intersections.py --data-dir "$OUT/data") > results/build.log 2>&1

state "manifest of the new build"
(cd "$OUT" && find data -type f -print0 | $LOW xargs -0 -P 2 -n 500 sha256sum | sort -k 2) > results/new_manifest.txt

state "comparison with the build in /home"
$LOW "$PY" - "$REF" "$OUT" results/new_manifest.txt <<'PY' | tee results/compare.json
import json, re, sys
ref, new, new_manifest = sys.argv[1:]
def read(path):
    found = {}
    for line in open(path):
        digest, name = line.rstrip("\n").split(maxsplit=1)
        found[name.lstrip("*").removeprefix("./").removeprefix("data/")] = digest
    return found
def without_dates(path):
    text = open(path, encoding="utf-8").read()
    if path.endswith(".md"):
        return re.sub(r"^_Generated .*_$", "", text, flags=re.M)
    drop = lambda x: ({k: drop(v) for k, v in x.items() if k not in ("generated", "finished_utc")} if isinstance(x, dict)
                      else [drop(v) for v in x] if isinstance(x, list) else x)
    return drop(json.loads(text))
a, b = read(f"{ref}/MANIFEST.sha256.txt"), read(new_manifest)
differ = sorted(k for k in a.keys() & b.keys() if a[k] != b[k])
only_dates = [k for k in differ if k.endswith((".json", ".md")) and without_dates(f"{ref}/data/{k}") == without_dates(f"{new}/data/{k}")]
real = [k for k in differ if k not in only_dates]
result = {"in_home": len(a), "in_storage_area": len(b), "missing": sorted(a.keys() - b.keys())[:20], "extra": sorted(b.keys() - a.keys())[:20],
          "differ_only_in_the_date": only_dates, "differ": real[:50], "n_differ": len(real)}
if "build_log.json" in real:  # folders, durations and commits: a person reads what differs
    x, y = (without_dates(f"{d}/data/build_log.json") for d in (ref, new))
    result["build_log"] = {k: [x.get(k), y.get(k)] for k in x.keys() | y.keys() if x.get(k) != y.get(k)}
print(json.dumps(result, indent=1))
sys.exit(0 if a and a.keys() == b.keys() and set(real) <= {"build_log.json"} else 1)
PY
cp results/new_manifest.txt "$OUT/MANIFEST.sha256.txt"

state "sizes"
for d in "$NEW"/raw "$NEW"/external "$NEW"/processed/* "$STO"/cyclone_monitor_archive/* "$OUT"; do
  if [ -d "$d" ]; then echo "$d $(find "$d" -type f | wc -l) files $(du -sb "$d" | cut -f1) bytes"; fi
done | tee results/sizes.txt
state DONE
