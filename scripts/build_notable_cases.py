#!/usr/bin/env python3
"""Gallery of notable cyclones (front CM-12): published positions → one site file.

Inputs (transcribed from public sources, see data/notable/README.md and the
`notable_*` entries of data/metadata/sources.json):
  data/notable/cases.json      one entry per case: name, source, URL, table and page
  data/notable/positions.csv   one row per published position

Output: site/public/notable/cases.json. It is outside site/public/data/ because that
folder is rebuilt from the catalogue on Swell, and these cases are not part of it.

Nothing is interpolated, smoothed or matched to catalogue IDs. The script only checks
the rows and joins the two files.

Usage: python scripts/build_notable_cases.py
"""

from __future__ import annotations

import csv
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "data" / "notable"
OUT = ROOT / "site" / "public" / "notable" / "cases.json"

# Class codes used by the site; the source's own wording stays in `class_original`.
CLASSES = {"EX", "HY", "SD", "SS", "TD", "TS", "H1", "H2", "UN"}


def main() -> None:
    cases = json.load(open(SRC / "cases.json", encoding="utf-8"))
    registry = json.load(open(ROOT / "data" / "metadata" / "sources.json", encoding="utf-8"))["sources"]
    points = defaultdict(list)
    with open(SRC / "positions.csv", encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            lat, lon = float(r["lat"]), float(r["lon"])
            where = f"{r['case']} {r['time_utc']}"
            if not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:00:00Z", r["time_utc"]):
                raise SystemExit(f"bad time: {where}")
            if not (-60 <= lat <= 0 and -70 <= lon <= 20):
                raise SystemExit(f"position outside the South Atlantic: {where}")
            if r["class"] not in CLASSES:
                raise SystemExit(f"unknown class {r['class']}: {where}")
            if not re.fullmatch(r"\d+(/\d+)?", r["wind_kt"]):
                raise SystemExit(f"bad wind: {where}")
            points[r["case"]].append(
                {
                    "t": r["time_utc"][:19],
                    "lat": lat,
                    "lon": lon,
                    "c": r["class"],
                    "orig": r["class_original"],
                    "wind": r["wind_kt"],
                    "p": int(r["pressure_hpa"]) if r["pressure_hpa"] else None,
                }
            )

    out = []
    for c in cases:
        pts = points.pop(c["id"], [])
        if len(pts) < 2 or any(a["t"] >= b["t"] for a, b in zip(pts, pts[1:])):
            raise SystemExit(f"{c['id']}: needs at least 2 positions in time order")
        if c["source"] not in registry:
            raise SystemExit(f"{c['id']}: source {c['source']} is not in data/metadata/sources.json")
        out.append({**c, "points": pts})
    if points:
        raise SystemExit(f"positions without a case: {sorted(points)}")

    # Citation of each source, so the site shows it without the catalogue build's files.
    keep = ("name", "authors", "year", "journal", "volume", "pages", "version", "doi", "url", "license")
    sources = {
        k: {f: registry[k][f] for f in keep if registry[k].get(f)}
        for k in sorted({c["source"] for c in out})
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"sources": sources, "cases": out}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(out)} cases, {sum(len(c['points']) for c in out)} positions -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
