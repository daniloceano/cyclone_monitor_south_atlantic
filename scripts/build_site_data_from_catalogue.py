#!/usr/bin/env python3
"""
Build the site's data files from a build of the South Atlantic Cyclone Catalogue.

Front CM-04. The catalogue (repository daniloceano/south-atlantic-cyclone-catalogue)
replaces the old 6,789-cyclone population. This script turns its tables into the
JSON the site reads, keeping the file layout and schema of
scripts/build_site_data.py so the frontend needs only small changes.

What is shown (Danilo, 2026-12-15, CM-04):
  * every catalogue cyclone, with its track and T42 vorticity;
  * the old wind (10 m, 100 m) and Cyclone Phase Space data, and the old
    CycloPhaser life-cycle phases, ONLY for cyclones linked to an old one by the
    catalogue's exact match (old_to_new_ids.csv, status == "matched": same
    timestamps, positions equal to the stored precision). They are copied from
    the old site files under the NEW identifier, timestep by timestep, after
    checking that the timestamps and positions agree;
  * NO Lorenz Energy Cycle: the old LEC used a formula with an error and is hidden
    until front CM-06.

Inputs
------
  --catalogue DIR   catalogue build: catalogue_points.parquet,
                    catalogue_cyclones.parquet, old_to_new_ids.csv
  --old-data DIR    the old site data (default: site/public/data, i.e. the files
                    currently in Git and on MASTER): summary.json, details/,
                    wind/ (read only)
  --sources FILE    provenance registry (default data/metadata/sources.json)
  --out DIR         output folder (must not be the --old-data folder)

Outputs (in --out)
------------------
  summary.json, summary_south_america.json (first download, see
  make_summary_subset.py), details/{year}.json, wind/{year}.json, wind/meta.json,
  sources.json, basins.geojson (copied), build_log.json.
  Run scripts/compute_basin_intersections.py --data-dir OUT afterwards.

Nothing here changes a value: vorticity, positions, wind and CPS numbers are
copied (rounded to the same display precision as before). No cyclone count is
hard-coded.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import shutil
import subprocess
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_site_data import (  # noqa: E402  (same constants as the old builder)
    COORD_DECIMALS,
    CPS_CLASS_GROUPS,
    CPS_CLASS_LABELS,
    DISPLAY_VARIABLES,
    VOR42_DECIMALS,
    build_intensity_pdf,
    compute_thresholds,
    write_sources_markdown,
)

PROJECT_ROOT = Path(__file__).resolve().parents[1]

# Genesis regions shown by the site (Danilo, 2026-12-15): the three hotspots of the
# old monitor. The catalogue labels seven boxes; the other four are not shown.
REGION_DISPLAY_NAMES = {
    "ARG": "Southeastern Argentina",
    "LA-PLATA": "La Plata River Discharge",
    "SE-BR": "Southeast Brazil",
}
# The two selection criteria are offered in the same filter (Danilo, 2026-12-15).
# These strings are the filter keys; the frontend maps them to the flags.
ORIGIN_SOUTH_ATLANTIC = "South Atlantic (ocean)"
ORIGIN_SOUTH_AMERICA = "South America (continent)"

# Map lines: one point every MAP_STEP_HOURS (plus the last point), at most
# MAX_MAP_POINTS. Only the drawn line is thinned; details/{year}.json keeps every
# hourly point.
MAP_STEP_HOURS = 6
MAX_MAP_POINTS = 120

# Per-timestep fields copied from the old details for matched cyclones.
OLD_TIMESTEP_FIELDS = ("phase", "cps_B", "cps_VTL", "cps_VTU", "cps_class", "cps_state",
                       "cps_size_km", "cps_dir", "cps_original")
# Per-cyclone fields copied from the old summary for matched cyclones.
OLD_SUMMARY_FIELDS = ("max_wind10", "max_wind100", "cps_class", "cps_label", "cps_group",
                      "cps_identified", "cps_seq", "warm_seclusion")
# Position agreement required between a new point at FULL precision and the old
# site value, which was rounded to 2 decimals: rounding alone moves it by up to
# 0.005 deg, and the catalogue match allows 5e-6 deg more (5 vs 6 stored decimals).
# Comparing two rounded values instead would flag pairs that differ only by the
# rounding (0.01 deg); that was the false alarm of the first run on Swell (mandate 02).
POSITION_TOLERANCE_DEG = 0.0051


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def git_commit() -> str | None:
    try:
        return subprocess.run(["git", "-C", str(PROJECT_ROOT), "rev-parse", "HEAD"],
                              capture_output=True, text=True, check=True).stdout.strip()
    except Exception:
        return None


def iso(ts) -> str:
    return pd.Timestamp(ts).strftime("%Y-%m-%dT%H:%M:%S")


def map_coords(lons: np.ndarray, lats: np.ndarray, hours: np.ndarray) -> list:
    """Thin the drawn line by time (MAP_STEP_HOURS), always keeping both ends."""
    keep = np.flatnonzero((hours - hours[0]) % MAP_STEP_HOURS == 0)
    if keep[-1] != len(lons) - 1:
        keep = np.append(keep, len(lons) - 1)
    if len(keep) > MAX_MAP_POINTS:
        idx = np.linspace(0, len(keep) - 1, MAX_MAP_POINTS).round().astype(int)
        keep = keep[np.unique(idx)]
    return [[round(float(lons[i]), COORD_DECIMALS), round(float(lats[i]), COORD_DECIMALS)]
            for i in keep]


class OldData:
    """Lazy reader of the old site files (summary, details and wind per year)."""

    def __init__(self, root: Path):
        self.root = root
        with open(root / "summary.json") as f:
            summary = json.load(f)
        self.summary = {int(t["id"]): t for t in summary["tracks"]}
        self._details: dict[int, dict] = {}
        self._wind: dict[int, dict] = {}
        meta = root / "wind" / "meta.json"
        self.wind_meta = json.load(open(meta)) if meta.exists() else None

    def details(self, old_id: int) -> list:
        year = int(self.summary[old_id]["year"])
        if year not in self._details:
            with open(self.root / "details" / f"{year}.json") as f:
                self._details[year] = json.load(f)["tracks"]
        return self._details[year][str(old_id)]["timesteps"]

    def wind(self, old_id: int) -> dict | None:
        year = int(self.summary[old_id]["year"])
        if year not in self._wind:
            path = self.root / "wind" / f"{year}.json"
            self._wind[year] = json.load(open(path))["tracks"] if path.exists() else {}
        return self._wind[year].get(str(old_id))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--catalogue", required=True, type=Path)
    ap.add_argument("--old-data", type=Path, default=PROJECT_ROOT / "site" / "public" / "data")
    ap.add_argument("--sources", type=Path, default=PROJECT_ROOT / "data" / "metadata" / "sources.json")
    ap.add_argument("--out", required=True, type=Path)
    args = ap.parse_args()

    t0 = datetime.now(timezone.utc)
    if args.out.resolve() == args.old_data.resolve():
        print("--out must differ from --old-data (the old files are read while writing)")
        return 2

    cat = args.catalogue
    points_path = cat / "catalogue_points.parquet"
    cyclones_path = cat / "catalogue_cyclones.parquet"
    match_path = cat / "old_to_new_ids.csv"
    for p in (points_path, cyclones_path, match_path, args.old_data / "summary.json"):
        if not p.exists():
            print(f"missing input: {p}")
            return 2

    print(f"reading {points_path}")
    pts = pd.read_parquet(points_path, columns=["track_id", "time", "lon", "lat", "vor42"])
    pts = pts.sort_values(["track_id", "time"], kind="stable").reset_index(drop=True)
    cyc = pd.read_parquet(cyclones_path).set_index("track_id")
    match = pd.read_csv(match_path)
    matched = match[match["status"] == "matched"].copy()
    matched["new_track_id"] = matched["new_track_id"].astype("int64")
    if matched["new_track_id"].duplicated().any() or matched["old_track_id"].duplicated().any():
        print("old_to_new_ids.csv: a matched identifier appears twice; refusing to link")
        return 1
    new_to_old = dict(zip(matched["new_track_id"], matched["old_track_id"].astype("int64")))

    old = OldData(args.old_data)
    out = args.out
    (out / "details").mkdir(parents=True, exist_ok=True)
    (out / "wind").mkdir(parents=True, exist_ok=True)

    summaries: list[dict] = []
    details_by_year: dict[int, dict] = {}
    wind_by_year: dict[int, dict] = {}
    problems: list[str] = []   # fatal: a link refused
    warnings: list[str] = []   # reported, not fatal
    linked = 0
    linked_not_in_catalogue = 0

    starts = np.flatnonzero(np.r_[True, pts["track_id"].to_numpy()[1:] != pts["track_id"].to_numpy()[:-1]])
    ends = np.r_[starts[1:], len(pts)]
    tid_arr = pts["track_id"].to_numpy()
    time_arr = pts["time"].to_numpy()
    lon_arr = pts["lon"].to_numpy()
    lat_arr = pts["lat"].to_numpy()
    vor_arr = pts["vor42"].to_numpy()

    n_tracks = len(starts)
    print(f"{n_tracks:,} tracks, {len(pts):,} points")
    for k, (a, b) in enumerate(zip(starts, ends)):
        if k % 5000 == 0:
            print(f"  {k:,}/{n_tracks:,}")
        tid = int(tid_arr[a])
        row = cyc.loc[tid]
        times = pd.DatetimeIndex(time_arr[a:b])
        lons, lats, vors = lon_arr[a:b], lat_arr[a:b], vor_arr[a:b]
        hours = ((times - times[0]) / pd.Timedelta(hours=1)).to_numpy().round().astype(int)
        year = int(times[0].year)
        if tid // 10000 != year:
            warnings.append(f"{tid}: identifier year {tid // 10000} != genesis year {year}")

        code = row.get("genesis_region")
        region = REGION_DISPLAY_NAMES.get(code) if isinstance(code, str) else None
        entry = {
            "id": tid,
            "year": year,
            "month": int(times[0].month),
            "start": iso(times[0]),
            "end": iso(times[-1]),
            "duration_h": int(hours[-1]),
            "genesis_lat": round(float(lats[0]), COORD_DECIMALS),
            "genesis_lon": round(float(lons[0]), COORD_DECIMALS),
            "lysis_lat": round(float(lats[-1]), COORD_DECIMALS),
            "lysis_lon": round(float(lons[-1]), COORD_DECIMALS),
            "genesis_region": region,
            "genesis_on_continent": bool(row["genesis_on_continent"]),
            "touches_south_atlantic": bool(row["touches_south_atlantic"]),
            "max_vor42": round(float(np.max(vors)), VOR42_DECIMALS),
            "coords": map_coords(lons, lats, hours),
        }

        timesteps = [
            {"date": iso(t), "lon": round(float(x), COORD_DECIMALS),
             "lat": round(float(y), COORD_DECIMALS), "vor42": round(float(v), VOR42_DECIMALS)}
            for t, x, y, v in zip(times, lons, lats, vors)
        ]

        old_id = new_to_old.get(tid)
        if old_id is not None and old_id in old.summary:
            old_ts = old.details(old_id)
            by_date = {t["date"]: t for t in old_ts}
            ok = len(old_ts) == len(timesteps) and all(
                ts["date"] in by_date
                and abs(by_date[ts["date"]]["lon"] - float(x)) <= POSITION_TOLERANCE_DEG
                and abs(by_date[ts["date"]]["lat"] - float(y)) <= POSITION_TOLERANCE_DEG
                for ts, x, y in zip(timesteps, lons, lats)
            )
            if not ok:
                problems.append(f"{tid}: old track {old_id} does not agree timestep by timestep; not linked")
            else:
                linked += 1
                entry["old_id"] = old_id
                for f in OLD_SUMMARY_FIELDS:
                    if f in old.summary[old_id]:
                        entry[f] = old.summary[old_id][f]
                for ts in timesteps:
                    o = by_date[ts["date"]]
                    for f in OLD_TIMESTEP_FIELDS:
                        if f in o:
                            ts[f] = o[f]
                w = old.wind(old_id)
                if w:
                    wind_by_year.setdefault(year, {})[str(tid)] = w
        elif old_id is not None:
            linked_not_in_catalogue += 1

        summaries.append(entry)
        details_by_year.setdefault(year, {})[str(tid)] = {"timesteps": timesteps}

    for w in warnings[:20]:
        print("  warning: " + w)
    if problems:
        print(f"\n{len(problems)} problem(s):")
        for p in problems[:50]:
            print("  " + p)

    # ── Display variables (vorticity for all; wind for the linked cyclones) ──
    display_variables = {}
    for var, meta in DISPLAY_VARIABLES.items():
        values = np.array([s[meta["field"]] for s in summaries if s.get(meta["field"]) is not None],
                          dtype="float64")
        if values.size == 0:
            continue
        thr = compute_thresholds(values)
        display_variables[var] = {
            **{k: meta[k] for k in ("label", "short_label", "unit", "field", "decimals")},
            "n": int(values.size),
            "quantile_thresholds": {k: round(v, 4) for k, v in thr.items()},
            "intensity_pdf": build_intensity_pdf(values, thr),
        }

    # ── Provenance registry ─────────────────────────────────────────────────
    registry = json.load(open(args.sources))
    sources_registry = {k: v for k, v in registry.items() if not k.startswith("$")}
    json.dump(sources_registry, open(out / "sources.json", "w"), indent=2)
    write_sources_markdown(sources_registry, out / "SOURCES.md")

    for name in ("basins.geojson",):
        if (args.old_data / name).exists():
            shutil.copy2(args.old_data / name, out / name)

    region_names = sorted({s["genesis_region"] for s in summaries if s["genesis_region"]})
    summary_obj = {
        "generated": datetime.now().strftime("%Y-%m-%dT%H:%M:%S"),
        "total_tracks": len(summaries),
        "date_range": {"start": min(s["start"] for s in summaries),
                       "end": max(s["end"] for s in summaries)},
        "years": sorted({s["year"] for s in summaries}),
        "months": sorted({s["month"] for s in summaries}),
        "regions": region_names + [ORIGIN_SOUTH_ATLANTIC, ORIGIN_SOUTH_AMERICA],
        "origin_filters": {"south_atlantic": ORIGIN_SOUTH_ATLANTIC,
                           "south_america": ORIGIN_SOUTH_AMERICA},
        "lec_available": False,
        "linked_old_count": linked,
        "display_variables": display_variables,
        "cps_classes": [
            {"code": c, "label": CPS_CLASS_LABELS.get(c, c),
             "group": CPS_CLASS_GROUPS.get(c, "Undetermined"), "count": n}
            for c, n in sorted(Counter(s.get("cps_class") for s in summaries if s.get("cps_class")).items(),
                               key=lambda kv: -kv[1])
        ],
        "cps_groups": [
            {"group": g, "count": n}
            for g, n in sorted(Counter(s.get("cps_group") for s in summaries if s.get("cps_group")).items(),
                               key=lambda kv: -kv[1])
        ],
        "warm_seclusion_count": sum(1 for s in summaries if s.get("warm_seclusion")),
        "tracks": summaries,
        "sources": sources_registry,
    }
    with open(out / "summary.json", "w") as f:
        json.dump(summary_obj, f, separators=(",", ":"))
    # Small first download: the cyclones with genesis over South America (default view).
    from make_summary_subset import SUBSET_FILE, write_subset
    print(f"{SUBSET_FILE}: {write_subset(summary_obj, out)} tracks")

    for year, tracks in sorted(details_by_year.items()):
        with open(out / "details" / f"{year}.json", "w") as f:
            json.dump({"year": year, "tracks": tracks}, f, separators=(",", ":"))
    levels = (old.wind_meta or {}).get("levels")
    for year in sorted(details_by_year):
        with open(out / "wind" / f"{year}.json", "w") as f:
            json.dump({"year": year, "levels": list(levels) if levels else [],
                       "tracks": wind_by_year.get(year, {})}, f, separators=(",", ":"))
    if old.wind_meta:
        meta = dict(old.wind_meta)
        meta["years"] = sorted(details_by_year)
        meta["total_tracks"] = sum(len(v) for v in wind_by_year.values())
        meta["generated"] = datetime.now().strftime("%Y-%m-%dT%H:%M:%S")
        json.dump(meta, open(out / "wind" / "meta.json", "w"), indent=2)

    # ── Small statistics file for the About page (no hard-coded counts there) ──
    cat_log_path = cat / "build_log.json"
    cat_log = json.load(open(cat_log_path)) if cat_log_path.exists() else {}
    n = len(summaries)
    stats = {
        "generated": datetime.now().strftime("%Y-%m-%dT%H:%M:%S"),
        "total_tracks": n,
        "total_points": int(len(pts)),
        "date_range": summary_obj["date_range"],
        "genesis_years": [min(summary_obj["years"]), max(summary_obj["years"])],
        "genesis_on_continent": sum(s["genesis_on_continent"] for s in summaries),
        "touches_south_atlantic": sum(s["touches_south_atlantic"] for s in summaries),
        "both_criteria": sum(s["genesis_on_continent"] and s["touches_south_atlantic"] for s in summaries),
        "by_region": {r: sum(s["genesis_region"] == r for s in summaries) for r in region_names},
        "linked_old": linked,
        "with_wind10": sum("max_wind10" in s for s in summaries),
        "with_wind100": sum("max_wind100" in s for s in summaries),
        "with_cps": sum("cps_class" in s for s in summaries),
        "with_phases": sum(
            any("phase" in ts for ts in details_by_year[s["year"]][str(s["id"])]["timesteps"])
            for s in summaries),
        "lec_available": False,
        "map_line_step_hours": MAP_STEP_HOURS,
        "catalogue": {
            "repository": "https://github.com/daniloceano/south-atlantic-cyclone-catalogue",
            "code_commit": (cat_log.get("code") or {}).get("commit"),
            "dataset": (cat_log.get("inputs") or {}).get("dataset"),
        },
    }
    json.dump(stats, open(out / "catalogue_stats.json", "w"), indent=2)

    log = {
        "script": "scripts/build_site_data_from_catalogue.py",
        "code_commit": git_commit(),
        "started_utc": t0.isoformat(timespec="seconds"),
        "finished_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "inputs": {str(p): sha256(p) for p in (points_path, cyclones_path, match_path,
                                                 args.old_data / "summary.json", args.sources)},
        "counts": {
            "tracks": len(summaries),
            "points": int(len(pts)),
            "matched_in_match_table": int(len(matched)),
            "linked_with_old_data": linked,
            "matched_but_not_in_old_summary": linked_not_in_catalogue,
            "genesis_on_continent": sum(s["genesis_on_continent"] for s in summaries),
            "touches_south_atlantic": sum(s["touches_south_atlantic"] for s in summaries),
            "by_region": dict(Counter(s["genesis_region"] or "none" for s in summaries)),
            "with_wind10": sum("max_wind10" in s for s in summaries),
            "with_wind100": sum("max_wind100" in s for s in summaries),
            "with_cps": sum("cps_class" in s for s in summaries),
        },
        "problems": problems,
        "warnings": warnings,
        "map_line": {"step_hours": MAP_STEP_HOURS, "max_points": MAX_MAP_POINTS},
        "outputs": {p.name: p.stat().st_size for p in [out / "summary.json"]},
    }
    json.dump(log, open(out / "build_log.json", "w"), indent=2)
    print(json.dumps(log["counts"], indent=2))
    print(f"summary.json {(out / 'summary.json').stat().st_size / 1e6:.1f} MB")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
