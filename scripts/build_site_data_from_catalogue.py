#!/usr/bin/env python3
"""
Build the site's data files from a build of the South Atlantic Cyclone Catalogue.

Front CM-04. The catalogue (repository daniloceano/south-atlantic-cyclone-catalogue)
replaces the old 6,789-cyclone population. This script turns its tables into the
JSON the site reads, keeping the file layout and schema of
scripts/build_site_data.py so the frontend needs only small changes.

What is shown (Danilo, 2026-12-15, CM-04):
  * every catalogue cyclone, with its track and T42 vorticity;
  * the life-cycle phases computed by the catalogue (CycloPhaser, params-track;
    catalogue_phases.parquet) for EVERY cyclone (front CM-05; Danilo, 2026-12-17:
    only the new phases are shown, the old ones are set aside);
  * satellite images made by the catalogue (front CM-05), when --satellite is given;
  * the highest 10 m wind within 6 degrees of the centre, with its place, at every
    hour of EVERY cyclone: column wind10 of the track database, kept by the catalogue
    (front CM-14; Danilo, 2026-12-29). The per-quadrant 10 m and 100 m winds of the
    previous monitor are not used any more, and the two are never mixed;
  * the old Cyclone Phase Space data ONLY for cyclones linked to an old one by the
    catalogue's exact match (old_to_new_ids.csv, status == "matched": same
    timestamps, positions equal to the stored precision). They are copied from
    the old site files under the NEW identifier, timestep by timestep, after
    checking that the timestamps and positions agree;
  * NO Lorenz Energy Cycle: the old LEC used a formula with an error and is hidden
    until front CM-06.

Inputs
------
  --catalogue DIR   catalogue build: catalogue_points.parquet,
                    catalogue_cyclones.parquet, old_to_new_ids.csv,
                    catalogue_phases.parquet (+ phases_log.json)
  --satellite DIR   optional: catalogue folder with satellite_index.parquet,
                    satellite_legend.json and satellite/{product}/{year}/*.webp;
                    if it also has satellite_values_index.parquet (CM-10), the
                    satellite_values/{product}/{year}/*.u8.gz crops are linked too
  --ocean DIR       optional (CM-14): folder with the catalogue's wind025/, waves/ and sst/
                    stores and their climatology/; linked under the same names
  --era5 DIR        optional (CM-11): catalogue folder with era5/meta.json and
                    era5/{field}/{YYYY}/*.i16.gz; every file is linked under era5/
  --from-config     takes the four folders above from config/paths.json, with every
                    layer; a folder given by hand wins
  --old-data DIR    the old site data (default: site/public/data, i.e. the files
                    currently in Git): summary.json, details/ (read only)
  --sources FILE    provenance registry (default data/metadata/sources.json)
  --out DIR         output folder (must not be the --old-data folder)

Outputs (in --out)
------------------
  summary.json, summary_south_america.json (first download, see
  make_summary_subset.py), details/{year}.json,
  sources.json, basins.geojson (copied), build_log.json; with --satellite also
  satellite/legend.json, satellite/index/{year}.json and the images (hard links
  when on the same filesystem, else copies) under satellite/{product}/{year}/;
  with --ocean also wind025/, waves/ and sst/, with their climatology/ (CM-14).
  with --era5 also era5/meta.json and era5/{field}/{YYYY}/*.i16.gz (hard links).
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

# Highest 10 m wind within 6 degrees of the centre and its place (track database, stored
# unchanged by the catalogue). The field has its own name so that it can never be taken for
# the per-quadrant max_wind10 of the previous monitor.
WIND_COLUMNS = ("wind10", "wind10_lon_source", "wind10_lat_source")
WIND_FIELD = "max_wind10_6deg"
WIND_DECIMALS = 2
VARIABLES = {"vor42": DISPLAY_VARIABLES["vor42"],
             "wind10": {**DISPLAY_VARIABLES["wind10"], "field": WIND_FIELD}}

# Per-timestep fields copied from the old details for matched cyclones.
OLD_TIMESTEP_FIELDS = ("cps_B", "cps_VTL", "cps_VTU", "cps_class", "cps_state",
                       "cps_size_km", "cps_dir", "cps_original")
# Per-cyclone fields copied from the old summary for matched cyclones.
OLD_SUMMARY_FIELDS = ("cps_class", "cps_label", "cps_group",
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
    """Lazy reader of the old site files (summary and details per year)."""

    def __init__(self, root: Path):
        self.root = root
        with open(root / "summary.json") as f:
            summary = json.load(f)
        self.summary = {int(t["id"]): t for t in summary["tracks"]}
        self._details: dict[int, dict] = {}

    def details(self, old_id: int) -> list:
        year = int(self.summary[old_id]["year"])
        if year not in self._details:
            with open(self.root / "details" / f"{year}.json") as f:
                self._details[year] = json.load(f)["tracks"]
        return self._details[year][str(old_id)]["timesteps"]


SATELLITE_PRODUCTS = ("ir", "wv", "tc")
SATELLITE_VALUE_PRODUCTS = ("ir", "wv")  # brightness temperature (CM-10)


def write_satellite(sat_dir: Path, out: Path, genesis_year: dict[int, int]) -> dict:
    """Copy the catalogue's satellite images and write the per-year index the site reads.

    Index file satellite/index/{year}.json (year = genesis year, as details/):
      {"year": Y, "tracks": {"<track_id>": [{"t": "YYYY-MM-DDTHH:MM:SS",
                                              "src": "goes16"|"gridsat_b1",
                                              "p": ["ir", "wv", "tc"]}, ...]}}
    Image path: satellite/{product}/{year of the image time}/{track_id}_{YYYYMMDDHH}.webp,
    exactly as in the catalogue. Only rows with status == "ok" are listed.

    Values (front CM-10): when the catalogue folder also has
    satellite_values_index.parquet, the ``ir``/``wv`` brightness-temperature crops are
    linked under satellite_values/{product}/{year}/{track_id}_{YYYYMMDDHH}.u8.gz and
    each index entry gets "v": the products available as values at that time (the
    site colours those in the browser and uses the WebP only for the others).
    """
    import os

    idx = pd.read_parquet(sat_dir / "satellite_index.parquet")
    idx = idx[idx["status"] == "ok"]
    unknown = sorted(set(idx["product"]) - set(SATELLITE_PRODUCTS))
    if unknown:
        raise SystemExit(f"satellite_index.parquet: unknown products {unknown}")
    idx = idx[idx["track_id"].isin(set(genesis_year))]
    sat_out = out / "satellite"
    (sat_out / "index").mkdir(parents=True, exist_ok=True)
    legend = sat_dir / "satellite_legend.json"
    if legend.exists():
        shutil.copy2(legend, sat_out / "legend.json")
    n_files, n_bytes, linked = 0, 0, 0

    def link(rel: str, prefix: str):
        nonlocal n_files, n_bytes, linked
        # `file` is relative to the catalogue folder
        if not str(rel).startswith(prefix):
            raise SystemExit(f"satellite index: unexpected path {rel}")
        src = sat_dir / rel
        dst = out / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if not dst.exists():
            try:
                os.link(src, dst)
                linked += 1
            except OSError:
                shutil.copy2(src, dst)
        n_files += 1
        n_bytes += dst.stat().st_size

    for row in idx.itertuples(index=False):
        link(row.file, "satellite/")
    images, image_bytes = n_files, n_bytes

    vals = None
    vpath = sat_dir / "satellite_values_index.parquet"
    if vpath.exists():
        vals = pd.read_parquet(vpath)
        vals = vals[(vals["status"] == "ok") & vals["track_id"].isin(set(genesis_year))]
        unknown = sorted(set(vals["product"]) - set(SATELLITE_VALUE_PRODUCTS))
        if unknown:
            raise SystemExit(f"satellite_values_index.parquet: unknown products {unknown}")
        for row in vals.itertuples(index=False):
            link(row.file, "satellite_values/")
    value_files, value_bytes = n_files - images, n_bytes - image_bytes
    vkeys = ({} if vals is None else
             vals.groupby(["track_id", "time"])["product"].agg(lambda s: set(s)).to_dict())

    keys = idx[["track_id", "time", "product", "source"]]
    if vals is not None:  # a time with values but no image still gets an entry
        keys = pd.concat([keys, vals[["track_id", "time", "product", "source"]]], ignore_index=True)
    by_year: dict[int, dict] = {}
    for (tid, t), g in keys.groupby(["track_id", "time"], sort=True):
        year = genesis_year[int(tid)]
        have = set(g["product"])
        entry = {"t": iso(t), "src": str(g["source"].iloc[0]),
                 "p": [p for p in SATELLITE_PRODUCTS if p in have]}
        v = vkeys.get((tid, t))
        if v:
            entry["v"] = [p for p in SATELLITE_VALUE_PRODUCTS if p in v]
        by_year.setdefault(year, {}).setdefault(str(int(tid)), []).append(entry)
    for year, tracks in sorted(by_year.items()):
        with open(sat_out / "index" / f"{year}.json", "w") as f:
            json.dump({"year": year, "tracks": tracks}, f, separators=(",", ":"))
    tracks = set(idx["track_id"]) | (set(vals["track_id"]) if vals is not None else set())
    return {"images": images, "bytes": image_bytes, "hard_links": linked,
            "value_files": value_files, "value_bytes": value_bytes,
            "value_per_product": ({k: int(v) for k, v in vals["product"].value_counts().items()}
                                  if vals is not None else {}),
            "tracks": len(tracks),
            "per_product": {k: int(v) for k, v in idx["product"].value_counts().items()},
            "years": sorted(by_year)}


def write_ocean(root: Path, out: Path) -> dict:
    """Link the wind (0.25°), wave and sea temperature stores of front CM-14, each with the
    climatology it is compared with, under out/{wind025,waves,sst}/."""
    counts = {}
    for name, field, wanted in (("wind025", "ws10", [f"ws10_p{p}_{m:02d}" for p in (90, 95, 99) for m in range(13)]),
                                ("waves", "hs", [f"hs_p{p}_{m:02d}" for p in (90, 95, 99) for m in range(13)]),
                                ("sst", "sst", [f"sst_mean_{d:03d}" for d in range(1, 367)])):
        src = root / name / "climatology"
        lost = [w for w in wanted if not (src / f"{w}.i16.gz").exists()]
        if lost:
            raise SystemExit(f"{name}/climatology: {len(lost)} files missing, e.g. {lost[:3]}")
        counts[name] = write_era5(root, out, name)
        dst = out / name / "climatology"
        dst.mkdir(parents=True, exist_ok=True)
        for f in ["meta.json", *(f"{w}.i16.gz" for w in wanted)]:
            shutil.copy2(src / f, dst / f)
    return counts


def write_era5(era5_dir: Path, out: Path, name: str = "era5") -> dict:
    """Link a regional ERA5 store of the catalogue (front CM-11) under out/{name}/.

    The store is shared by every cyclone (no per-cyclone files): era5/meta.json
    (grid, fields, encoding, time range) and era5/{field}/{YYYY}/{YYYYMMDDHH}.i16.gz.
    Every field listed in meta.json must have a file for every 6-hourly time of its
    range, otherwise the build stops (the catalogue's ``check`` guarantees it).
    """
    import os

    src_root = era5_dir / name
    meta = json.load(open(src_root / "meta.json"))
    if meta.get("format") != "i16-delta-gzip/1":
        raise SystemExit(f"{name}/meta.json: unknown format {meta.get('format')}")
    t0 = pd.Timestamp(meta["time"]["start"])
    t1 = pd.Timestamp(meta["time"]["end"])
    times = pd.date_range(t0, t1, freq=f"{int(meta['time']['step_hours'])}h")
    dst_root = out / name
    dst_root.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src_root / "meta.json", dst_root / "meta.json")
    n_files, n_bytes, linked, missing = 0, 0, 0, []
    for field in meta["fields"]:
        for t in times:
            rel = f"{field}/{t:%Y}/{t:%Y%m%d%H}.i16.gz"
            src = src_root / rel
            if not src.exists():
                missing.append(rel)
                continue
            dst = dst_root / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            if not dst.exists():
                try:
                    os.link(src, dst)
                    linked += 1
                except OSError:
                    shutil.copy2(src, dst)
            n_files += 1
            n_bytes += dst.stat().st_size
    if missing:
        raise SystemExit(f"{name}: {len(missing)} files missing, e.g. {missing[:5]}")
    return {"files": n_files, "bytes": n_bytes, "hard_links": linked, "times": len(times),
            "fields": list(meta["fields"]), "start": meta["time"]["start"], "end": meta["time"]["end"]}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--catalogue", type=Path, help="required, unless --from-config")
    ap.add_argument("--from-config", action="store_true", help="folders of config/paths.json, all layers")
    ap.add_argument("--old-data", type=Path, default=PROJECT_ROOT / "site" / "public" / "data")
    ap.add_argument("--sources", type=Path, default=PROJECT_ROOT / "data" / "metadata" / "sources.json")
    ap.add_argument("--out", required=True, type=Path)
    ap.add_argument("--satellite", type=Path, default=None)
    ap.add_argument("--era5", type=Path, default=None)
    ap.add_argument("--ocean", type=Path, default=None)
    args = ap.parse_args()
    if args.from_config:
        paths = json.loads((PROJECT_ROOT / "config" / "paths.json").read_text(encoding="utf-8"))
        processed = Path(paths["catalogue"]) / "processed"
        args.catalogue = args.catalogue or processed
        args.satellite = args.satellite or processed
        args.era5 = args.era5 or processed
        args.ocean = args.ocean or Path(paths["ocean"])
    elif args.catalogue is None:
        ap.error("give --catalogue or --from-config")

    t0 = datetime.now(timezone.utc)
    if args.out.resolve() == args.old_data.resolve():
        print("--out must differ from --old-data (the old files are read while writing)")
        return 2

    cat = args.catalogue
    points_path = cat / "catalogue_points.parquet"
    cyclones_path = cat / "catalogue_cyclones.parquet"
    match_path = cat / "old_to_new_ids.csv"
    phases_path = cat / "catalogue_phases.parquet"
    for p in (points_path, cyclones_path, match_path, phases_path, args.old_data / "summary.json"):
        if not p.exists():
            print(f"missing input: {p}")
            return 2

    print(f"reading {points_path}")
    pts = pd.read_parquet(points_path, columns=["track_id", "time", "lon", "lat", "vor42", *WIND_COLUMNS])
    pts = pts.sort_values(["track_id", "time"], kind="stable").reset_index(drop=True)
    cyc = pd.read_parquet(cyclones_path).set_index("track_id")
    phases = pd.read_parquet(phases_path, columns=["track_id", "time", "phase"])
    phases = phases.sort_values(["track_id", "time"], kind="stable").reset_index(drop=True)
    if len(phases) != len(pts) or not (
            (phases["track_id"].to_numpy() == pts["track_id"].to_numpy()).all()
            and (phases["time"].to_numpy() == pts["time"].to_numpy()).all()):
        print("catalogue_phases.parquet does not have exactly the points of catalogue_points.parquet")
        return 1
    phase_arr = phases["phase"].to_numpy(dtype=object)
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

    summaries: list[dict] = []
    details_by_year: dict[int, dict] = {}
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
    wind_arr, wlon_arr, wlat_arr = (pts[c].to_numpy(dtype="float64") for c in WIND_COLUMNS)
    wind_ok = (np.isfinite(wind_arr) & (wind_arr >= 0) & (np.abs(wlat_arr) <= 90)
               & (wlon_arr >= -180) & (wlon_arr <= 360))
    wlon_arr = (wlon_arr + 180) % 360 - 180
    if not wind_ok.all():
        warnings.append(f"{int((~wind_ok).sum())} points without a 10 m wind or its place")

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
        for ts, ph in zip(timesteps, phase_arr[a:b]):
            if isinstance(ph, str):
                ts["phase"] = ph

        ok_wind = wind_ok[a:b]
        for i in np.flatnonzero(ok_wind):
            timesteps[i]["wind10"] = [round(float(wind_arr[a + i]), WIND_DECIMALS),
                                      round(float(wlon_arr[a + i]), COORD_DECIMALS),
                                      round(float(wlat_arr[a + i]), COORD_DECIMALS)]
        if ok_wind.any():
            entry[WIND_FIELD] = round(float(wind_arr[a:b][ok_wind].max()), WIND_DECIMALS)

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

    # ── Display variables (vorticity and 10 m wind) ──
    display_variables = {}
    for var, meta in VARIABLES.items():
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

    satellite_counts = None
    if args.satellite:
        satellite_counts = write_satellite(args.satellite, out, {s["id"]: s["year"] for s in summaries})
        print(f"satellite: {satellite_counts['images']:,} images, "
              f"{satellite_counts['bytes'] / 1e9:.2f} GB, {satellite_counts['tracks']:,} cyclones")
        if satellite_counts["value_files"]:
            print(f"satellite values: {satellite_counts['value_files']:,} files, "
                  f"{satellite_counts['value_bytes'] / 1e9:.2f} GB")

    era5_counts = None
    if args.era5:
        era5_counts = write_era5(args.era5, out)
        print(f"era5: {era5_counts['files']:,} files, {era5_counts['bytes'] / 1e9:.2f} GB, "
              f"{era5_counts['times']:,} times, {era5_counts['start']} to {era5_counts['end']}")

    ocean_counts = None
    if args.ocean:
        ocean_counts = write_ocean(args.ocean, out)
        for name, c in ocean_counts.items():
            print(f"{name}: {c['files']:,} files, {c['bytes'] / 1e9:.2f} GB, {c['times']:,} times")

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
        "with_wind10": sum(WIND_FIELD in s for s in summaries),
        "with_cps": sum("cps_class" in s for s in summaries),
        "with_phases": sum(
            any("phase" in ts for ts in details_by_year[s["year"]][str(s["id"])]["timesteps"])
            for s in summaries),
        "phases_source": "catalogue (CycloPhaser, params-track)",
        "with_satellite": satellite_counts["tracks"] if satellite_counts else 0,
        "satellite_images": satellite_counts["images"] if satellite_counts else 0,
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
        "inputs": {str(p): sha256(p) for p in (points_path, cyclones_path, match_path, phases_path,
                                                 args.old_data / "summary.json", args.sources)},
        "satellite": satellite_counts,
        "era5": era5_counts,
        "ocean": ocean_counts,
        "counts": {
            "tracks": len(summaries),
            "points": int(len(pts)),
            "matched_in_match_table": int(len(matched)),
            "linked_with_old_data": linked,
            "matched_but_not_in_old_summary": linked_not_in_catalogue,
            "genesis_on_continent": sum(s["genesis_on_continent"] for s in summaries),
            "touches_south_atlantic": sum(s["touches_south_atlantic"] for s in summaries),
            "by_region": dict(Counter(s["genesis_region"] or "none" for s in summaries)),
            "with_wind10": sum(WIND_FIELD in s for s in summaries),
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
