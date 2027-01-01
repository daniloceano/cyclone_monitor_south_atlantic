#!/usr/bin/env python3
"""Climate modes for the maps and statistics (front CM-13): NOAA index files → one small file.

Input (NOAA Climate Prediction Center; entry `climate_modes` of data/metadata/sources.json):
  RONI.ascii.txt                       Relative Oceanic Nino Index, overlapping three-month
                                       seasons, deg C, since 1950;
  monthly.aao.index.b79.current.ascii  monthly Antarctic Oscillation index, which is the
                                       Southern Annular Mode (SAM), since 1979. It is already
                                       in standard deviations of the monthly index of 1979-2000.
Output: site/public/analysis/modes.json, one value per month from --first to --last:
  roni   the season centred on the month (DJF → January);
  enso   0 neutral; 1 weak, 2 moderate, 3 strong El Nino; negative for La Nina;
  sam    the monthly index;   samPhase  1 if sam >= 1, -1 if sam <= -1, 0 between.

Rules:
  El Nino / La Nina  RONI, rounded to 0.1 as in NOAA's table, at or beyond +-0.5 in at least five
                     overlapping seasons in a row. The run is looked for in the whole series.
  strength           of the month, not of the peak of the episode: |RONI| 0.5-0.9 weak, 1.0-1.4
                     moderate, 1.5 or more strong (limits of NOAA's table of ENSO strengths).
  SAM                one standard deviation, as in Reboita et al. (2009).

Usage: python scripts/build_climate_modes.py [--roni FILE --sam FILE] [--first 1979 --last 2020]
Without files it downloads them.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URLS = {
    "roni": "https://www.cpc.ncep.noaa.gov/data/indices/RONI.ascii.txt",
    "sam": "https://www.cpc.ncep.noaa.gov/products/precip/CWlink/daily_ao_index/aao/monthly.aao.index.b79.current.ascii",
}
SEASONS = "DJF JFM FMA MAM AMJ MJJ JJA JAS ASO SON OND NDJ".split()
RUN = 5


def tenths(text: str) -> int:
    """'-0.95' → -10 (half away from zero, without binary fractions)."""
    hundredths = round(float(text) * 100)
    return (1 if hundredths >= 0 else -1) * ((abs(hundredths) + 5) // 10)


def enso_classes(values: list[int]) -> list[int]:
    """Class of each season from RONI in tenths of a degree."""
    out = [0] * len(values)
    for sign in (1, -1):
        i = 0
        while i < len(values):
            j = i
            while j < len(values) and sign * values[j] >= 5:
                j += 1
            if j - i >= RUN:
                for k in range(i, j):
                    out[k] = sign * (3 if abs(values[k]) >= 15 else 2 if abs(values[k]) >= 10 else 1)
            i = max(j, i + 1)
    return out


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--roni", type=Path)
    ap.add_argument("--sam", type=Path)
    ap.add_argument("--first", type=int, default=1979)
    ap.add_argument("--last", type=int, default=2020)
    ap.add_argument("--out", type=Path, default=ROOT / "site/public/analysis/modes.json")
    a = ap.parse_args()
    raw = {k: p.read_bytes() if p else urllib.request.urlopen(URLS[k], timeout=60).read() for k, p in (("roni", a.roni), ("sam", a.sam))}

    rows = [line.split() for line in raw["roni"].decode().splitlines()[1:] if line.strip()]
    months = [(int(y), SEASONS.index(s) + 1) for s, y, _ in rows]
    assert all(b == (y + m // 12, m % 12 + 1) for (y, m), b in zip(months, months[1:])), "RONI: a season is missing"
    roni = dict(zip(months, (float(v) for *_, v in rows)))
    enso = dict(zip(months, enso_classes([tenths(v) for *_, v in rows])))
    sam = {(int(y), int(m)): float(v) for y, m, v in (line.split() for line in raw["sam"].decode().splitlines() if line.strip())}

    wanted = [(y, m) for y in range(a.first, a.last + 1) for m in range(1, 13)]
    doc = {
        "generated_by": "scripts/build_climate_modes.py",
        "first": a.first,
        "last": a.last,
        "inputs": {k: {"url": URLS[k], "sha256": hashlib.sha256(raw[k]).hexdigest()} for k in raw},
        "roni": [roni[x] for x in wanted],
        "enso": [enso[x] for x in wanted],
        "sam": [sam[x] for x in wanted],
        "samPhase": [(sam[x] >= 1) - (sam[x] <= -1) for x in wanted],
    }
    a.out.write_text(json.dumps(doc, separators=(",", ":")) + "\n")
    print(f"{a.out}: {len(wanted)} months, {a.out.stat().st_size} bytes")


if __name__ == "__main__":
    main()
