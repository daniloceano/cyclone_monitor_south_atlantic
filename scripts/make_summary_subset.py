#!/usr/bin/env python3
"""
Write summary_south_america.json: the site's first, small download.

Front CM-04 (Danilo, 2026-12-17). The site opens with the region filter
"South America (continent)" on. To draw that view without waiting for the full
summary.json (all catalogue cyclones), it first loads this file, which is
summary.json with only the cyclones whose genesis is over the South American
continent, then loads summary.json in the background.

Every field other than ``tracks`` is copied unchanged from summary.json, so the
colour thresholds, intensity curves and filter options are those of the whole
catalogue. ``subset`` records what was kept. No value is changed.

Usage:
    python scripts/make_summary_subset.py --data-dir site/public/data
Called by scripts/build_site_data_from_catalogue.py after summary.json is written.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

SUBSET_FILE = "summary_south_america.json"


def write_subset(summary: dict, out_dir: Path) -> int:
    """Write the South America subset of ``summary`` to ``out_dir``; return its size."""
    tracks = [t for t in summary["tracks"] if t.get("genesis_on_continent")]
    subset = {k: v for k, v in summary.items() if k != "tracks"}
    subset["subset"] = {
        "criterion": "genesis_on_continent",
        "filter_key": (summary.get("origin_filters") or {}).get("south_america"),
        "tracks": len(tracks),
        "of_total": len(summary["tracks"]),
        "full_file": "summary.json",
    }
    subset["tracks"] = tracks
    with open(Path(out_dir) / SUBSET_FILE, "w") as f:
        json.dump(subset, f, separators=(",", ":"))
    return len(tracks)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--data-dir", type=Path, default=Path("site/public/data"))
    args = ap.parse_args()
    summary = json.load(open(args.data_dir / "summary.json"))
    if not (summary.get("origin_filters") or {}).get("south_america"):
        print("summary.json has no South America filter (old data): nothing written")
        return 0
    n = write_subset(summary, args.data_dir)
    print(f"{SUBSET_FILE}: {n} of {len(summary['tracks'])} tracks")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
