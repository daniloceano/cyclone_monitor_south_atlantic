#!/usr/bin/env python3
"""Compact coastline file the site draws over the satellite values (front CM-10).

The CM-05 satellite images had Natural Earth 1:50m land outlines drawn into them. The
value crops of CM-10 are coloured in the browser and carry no lines, so the site draws
the same outlines itself, from this file:

  site/public/geo/coastlines_50m.json
    {"source": "...", "version": "v5.1.2", "precision_deg": 0.01,
     "rings": [[lon0, lat0, lon1, lat1, ...], ...]}

Input: ne_50m_land.geojson v5.1.2 (the catalogue's copy, or downloaded from the
release tag). Transform: every polygon ring (exterior and holes) of the land layer
that reaches south of 30° N (satellite crops never go further north), coordinates
rounded to 0.01°, consecutive duplicate points removed. Public domain.

Usage:
  python scripts/make_coastlines.py --land path/to/ne_50m_land.geojson
  python scripts/make_coastlines.py            # downloads the v5.1.2 file
"""

from __future__ import annotations

import argparse
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_land.geojson"
MAX_LAT = 30.0


def rings_of(geo: dict):
    for feat in geo["features"]:
        g = feat["geometry"]
        polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
        for poly in polys:
            yield from poly


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--land", type=Path, default=None)
    ap.add_argument("--out", type=Path, default=ROOT / "site" / "public" / "geo" / "coastlines_50m.json")
    args = ap.parse_args()
    if args.land:
        geo = json.loads(args.land.read_text())
    else:
        with urllib.request.urlopen(URL, timeout=60) as r:
            geo = json.loads(r.read())
    rings = []
    for ring in rings_of(geo):
        if min(p[1] for p in ring) > MAX_LAT:
            continue
        flat, last = [], None
        for lon, lat, *_ in ring:
            q = (round(lon, 2), round(lat, 2))
            if q != last:
                flat += [q[0], q[1]]
                last = q
        if len(flat) >= 6:
            rings.append(flat)
    out = {"source": "Natural Earth 1:50m land (ne_50m_land.geojson), public domain",
           "version": "v5.1.2", "precision_deg": 0.01, "max_lat": MAX_LAT, "rings": rings}
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(out, separators=(",", ":")))
    print(f"wrote {args.out}: {len(rings)} rings, {args.out.stat().st_size / 1e3:.0f} kB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
