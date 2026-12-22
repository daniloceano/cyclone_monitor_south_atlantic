#!/usr/bin/env python3
"""Cyclone Phase Space of the notable cyclones (front CM-07): 3-hourly table → one site file.

Input: data/notable/cps_3hourly.csv, made by scripts/cps/notable_series.py of the catalogue
repository from data/notable/positions.csv and ERA5 0.25 deg (method: docs/cps.md there; entry
`cps_notable` of data/metadata/sources.json). Columns `*_3` hold the running mean of 3 times,
the standard for every CPS (Danilo, 2026-12-22); `*_1` and `*_5` are kept for comparison.

Output: site/public/notable/cps.json, {case: [{t, b, l, u, c}]}: B (m), VTL and VTU (positive =
warm core) and the class of that time. Times without B are left out. The published classes of
cases.json are not read or changed here.

Usage: python scripts/build_notable_cps.py
"""

from __future__ import annotations

import csv
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "data" / "notable"
OUT = ROOT / "site" / "public" / "notable" / "cps.json"
CLASSES = {"extratropical", "subtropical", "tropical", "unclassified"}


def main() -> None:
    with open(SRC / "positions.csv", encoding="utf-8", newline="") as f:
        published = {(r["case"], r["time_utc"][:19]): (float(r["lat"]), float(r["lon"])) for r in csv.DictReader(f)}
    out, seen = defaultdict(list), set()
    with open(SRC / "cps_3hourly.csv", encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            key = (r["case"], r["time"].replace(" ", "T"))
            if key in published:
                seen.add(key)
                if published[key] != (float(r["lat"]), float(r["lon"])):
                    raise SystemExit(f"{key}: position differs from positions.csv; compute the CPS again")
            if not r["cls_3"]:
                continue
            if r["cls_3"] not in CLASSES:
                raise SystemExit(f"{key}: unknown class {r['cls_3']}")
            out[r["case"]].append({"t": key[1], "b": round(float(r["B_3"]), 1), "l": round(float(r["VTL_3"]), 1),
                                   "u": round(float(r["VTU_3"]), 1), "c": r["cls_3"]})
    if seen != set(published):
        raise SystemExit(f"published times without CPS: {sorted(set(published) - seen)}")
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, separators=(",", ":"))
    print(f"{len(out)} cases, {sum(map(len, out.values()))} times -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
