#!/usr/bin/env python3
"""Explosive cyclones (front CM-08): catalogue result → one site file.

Input:  docs/live/CM-08/explosive_final.csv.gz, exported on Swell from the catalogue's
        catalogue_explosive_final.parquet (method: docs/explosive.md of the catalogue).
        One row per cyclone: track_id, explosive (empty = not assessed), rate
        (bergeron), window_start (UTC), basis.
Output: site/public/explosive/explosive.json. It is outside site/public/data/ because
        that folder is rebuilt from the catalogue on Swell.

The class is copied, never recalculated. Identifiers are those of the catalogue, so the
site uses the file only with catalogue data.

Usage: python scripts/build_explosive.py [--input FILE]
"""

from __future__ import annotations

import argparse
import csv
import gzip
import hashlib
import io
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "docs" / "live" / "CM-08" / "explosive_final.csv.gz"
OUT = ROOT / "site" / "public" / "explosive" / "explosive.json"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--input", type=Path, default=SRC)
    args = ap.parse_args()

    raw = args.input.read_bytes()
    explosive: dict[str, list] = {}
    not_assessed: list[int] = []
    seen: set[str] = set()
    for r in csv.DictReader(io.StringIO(gzip.decompress(raw).decode("utf-8"))):
        tid = r["track_id"]
        if tid in seen:
            raise SystemExit(f"{tid}: appears twice")
        seen.add(tid)
        flag = r["explosive"].lower()
        if flag == "":
            not_assessed.append(int(tid))
        elif flag == "true":
            rate = float(r["rate"])
            if rate < 1:
                raise SystemExit(f"{tid}: explosive with a rate of {rate}")
            explosive[tid] = [round(rate, 2), r["window_start"].replace(" ", "T")[:13]]
        elif flag != "false":
            raise SystemExit(f"{tid}: unexpected class {r['explosive']!r}")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    out = {
        "input_sha256": hashlib.sha256(raw).hexdigest(),
        "window_hours": 24,
        "explosive": explosive,
        "not_assessed": not_assessed,
    }
    OUT.write_text(json.dumps(out, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(seen)} cyclones: {len(explosive)} explosive, {len(not_assessed)} not assessed "
          f"→ {OUT.relative_to(ROOT)} ({OUT.stat().st_size / 1000:.0f} kB)")


if __name__ == "__main__":
    main()
