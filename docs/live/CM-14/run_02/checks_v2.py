import json, os, sys
from pathlib import Path

out, old, res = (Path(os.environ[k]) for k in ("OUT", "OLD", "R"))
new = json.load(open(out / "data/build_log.json"))
ref = json.load(open(old / "data/build_log.json"))
strip = lambda d, *k: {x: y for x, y in (d or {}).items() if x not in ("hard_links", *k)}
c, oc = new["counts"], new["ocean"]
checks = {
    "problems empty": not new["problems"],
    "warnings only wind": all("points without a 10 m wind" in w for w in new["warnings"]),
    "wind025 times/files": (oc["wind025"]["times"], oc["wind025"]["files"]) == (61392, 61392),
    "waves times/files": (oc["waves"]["times"], oc["waves"]["files"]) == (61392, 184176),
    "sst times/files": (oc["sst"]["times"], oc["sst"]["files"]) == (15348, 15348),
    "satellite equal": strip(new["satellite"]) == strip(ref["satellite"]),
    "era5 equal": strip(new["era5"]) == strip(ref["era5"]),
    "counts equal but wind": strip(c, "with_wind10", "with_wind100") == strip(ref["counts"], "with_wind10", "with_wind100"),
    "with_wind10 == tracks": c["with_wind10"] == c["tracks"],
    "no with_wind100": "with_wind100" not in c,
    "no wind/ folder": not (out / "data/wind").exists(),
    "sources entries": {"era5_ocean", "explosive_deepening", "cps_notable"} <= set(json.load(open(out / "data/sources.json"))["sources"]),
}
json.dump({"checks": checks, "warnings": new["warnings"]}, open(res / "checks.json", "w"), indent=1)
for k, v in checks.items():
    print("pass" if v else "FAIL", k)
sys.exit(0 if all(checks.values()) else 1)
