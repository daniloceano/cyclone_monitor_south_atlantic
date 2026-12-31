#!/usr/bin/env python3
"""Wind, waves and sea temperature of each cyclone for the statistics (front CM-13).

Input:  details/{year}.json (hourly positions) and the wind, wave and sea temperature stores of the site
        (ERA5; public on the live site, so no access to Swell is needed).
Output: site/public/analysis/fields.bin.gz and fields.json, one value for each position of
        tracks.bin.gz (scripts/build_analysis.py), which must be made first.

Two steps:
  measure  two JSON files per year in --cache (YYYY.json waves and sea temperature, wind_YYYY.json),
           resumable; --what chooses. At 00, 06, 12 and 18 UTC:
             waves  highest significant height among the sea points within each distance of RADII_KM
                    of the centre that are nearer to this cyclone than to any other of that time;
             wind   highest 10 m wind speed, with the same rule, over sea and land;
             sst    ERA5 daily field (12 UTC) at the grid point nearest to the centre (none over
                    land, ice or outside the grid).
  pack     gives each stored position (every 3 h) the value of the nearest of those times that the
           cyclone lived; with a tie, the earlier. Every measured time reaches a position, so the
           highest value of a cyclone is kept. No wind or wave when the circle of the distance crosses the west or
           east edge of the store (100 W, 40 E): the highest value could be outside it.

fields.bin.gz, after gzip: for each field of fields.json, one byte per position, stored as the difference
(modulo 256) from the previous byte; value = offset + step * byte; 255 = no data.

Usage: python scripts/build_analysis_fields.py measure --what sea|wind --data-dir DIR --cache DIR [--years 1979 2021]
       python scripts/build_analysis_fields.py pack --data-dir DIR --cache DIR [--radius 1000]
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import requests

OUT = Path(__file__).resolve().parents[1] / "site" / "public" / "analysis"
STORE = "https://master.iag.usp.br/monitor/data/"
RADII_KM = (500, 667, 1000)  # 1000: decision of D. Couto de Souza, 2026-12-31; 667 = 6 degrees, as the wind of the catalogue
CONNECTIONS = 6
EARTH_KM = 6371.0
RAD = np.pi / 180
FIELDS = {"wind": {"offset": 0.0, "step": 0.25}, "hs": {"offset": 0.0, "step": 0.1}, "sst": {"offset": -3.0, "step": 0.2}}
NODATA = 255
WEST, EAST = -100, 40  # edges of the stores
local = threading.local()


def grid(meta: dict, field: str, stamp: str) -> np.ndarray | None:
    if not hasattr(local, "session"):
        local.session = requests.Session()
    url = STORE + meta["path"].format(field=field, YYYY=stamp[:4], YYYYMMDDHH=stamp)
    for attempt in range(4):
        r = local.session.get(url, timeout=30)
        if r.status_code in (200, 404):
            break
        time.sleep(2 * (attempt + 1))
    if r.status_code == 404:
        return None
    r.raise_for_status()
    g, f = meta["grid"], meta["fields"][field]
    a = np.frombuffer(gzip.decompress(r.content), "<i2").reshape(g["rows"], g["cols"]).astype(np.int64)
    a = (np.cumsum(a, axis=1) + 32768) % 65536 - 32768
    return np.where(a == f["nodata"], np.nan, f["offset"] + f["step"] * a)


def positions(data_dir: Path, year: int) -> dict[str, list[tuple[int, float, float]]]:
    """Cyclones at each 6-hourly time of the year (they may have been born the year before)."""
    out: dict[str, list] = {}
    for y in (year - 1, year):
        path = data_dir / "details" / f"{y}.json"
        if not path.exists():
            continue
        for tid, track in json.loads(path.read_text(encoding="utf-8"))["tracks"].items():
            for s in track["timesteps"]:
                if s["date"][:4] == str(year) and int(s["date"][11:13]) % 6 == 0:
                    out.setdefault(s["date"], []).append((int(tid), s["lat"], s["lon"]))
    return dict(sorted(out.items()))


def highest(meta: dict, field: str):
    """For the cyclones of one time, the highest value of the field near each one: [date, id, one per distance]."""
    g = meta["grid"]
    la = ((g["lat_first"] + g["dlat"] * np.arange(g["rows"])) * RAD)[:, None]
    lo = ((g["lon_first"] + g["dlon"] * np.arange(g["cols"])) * RAD)[None, :]
    cos = np.cos(la)
    limits = [np.sin(r / 2 / EARTH_KM) ** 2 for r in RADII_KM]

    def of(item):
        date, cyclones = item
        values = grid(meta, field, date[:13].replace("-", "").replace("T", ""))
        if values is None:
            return []
        h = np.stack([np.sin((la - y * RAD) / 2) ** 2 + cos * np.cos(y * RAD) * np.sin((lo - x * RAD) / 2) ** 2
                      for _, y, x in cyclones])
        nearest = h.argmin(axis=0)
        out = []
        for k, (tid, _, _) in enumerate(cyclones):
            row = []
            for limit in limits:
                v = values[(h[k] <= limit) & (nearest == k) & np.isfinite(values)]
                row.append(round(float(v.max()), 2) if v.size else None)
            out.append([date[:13], tid, *row])
        return out

    return of


def store(name: str) -> dict:
    return requests.get(f"{STORE}{name}/meta.json", timeout=30).json()


def write(path: Path, data: dict) -> None:
    part = path.with_suffix(".part")
    part.write_text(json.dumps({"radii_km": RADII_KM, **data}))
    part.rename(path)
    print(f"{path.name}: " + ", ".join(f"{k} {len(v)}" for k, v in data.items()), flush=True)


def measure_wind(data_dir: Path, cache: Path, years: range) -> None:
    wind = highest(store("wind025"), "ws10")
    cache.mkdir(parents=True, exist_ok=True)
    for year in years:
        path = cache / f"wind_{year}.json"
        if not path.exists():
            with ThreadPoolExecutor(CONNECTIONS) as pool:
                write(path, {"wind": [r for rows in pool.map(wind, positions(data_dir, year).items()) for r in rows]})


def measure_sea(data_dir: Path, cache: Path, years: range) -> None:
    sea = store("sst")
    wave = highest(store("waves"), "hs")
    s = sea["grid"]

    def temperature(item):
        day, points = item
        sst = grid(sea, "sst", day.replace("-", "") + "12")
        if sst is None:
            return []
        out = []
        for date, tid, y, x in points:
            r = round((y - s["lat_first"]) / s["dlat"])
            c = round(((x + 180) % 360 - 180 - s["lon_first"]) / s["dlon"])
            if 0 <= r < s["rows"] and 0 <= c < s["cols"] and np.isfinite(sst[r, c]):
                out.append([date[:13], tid, round(float(sst[r, c]), 2)])
        return out

    cache.mkdir(parents=True, exist_ok=True)
    for year in years:
        path = cache / f"{year}.json"
        if path.exists():
            continue
        at = positions(data_dir, year)
        days: dict[str, list] = {}
        for date, cyclones in at.items():
            days.setdefault(date[:10], []).extend((date, *c) for c in cyclones)
        with ThreadPoolExecutor(CONNECTIONS) as pool:
            hs = [r for rows in pool.map(wave, at.items()) for r in rows]
            sst = [r for rows in pool.map(temperature, days.items()) for r in rows]
        write(path, {"hs": hs, "sst": sst})


def pack(data_dir: Path, cache: Path, radius: int) -> None:
    meta = json.loads((OUT / "meta.json").read_text())
    column = 2 + RADII_KM.index(radius)
    value: dict[str, dict[tuple[int, int], float]] = {name: {} for name in FIELDS}
    hour = lambda date: int(np.datetime64(date, "h").astype(np.int64))  # noqa: E731
    files = sorted((data_dir / "details").glob("*.json"))
    seen: dict[str, int] = {}
    if missing := [f"{kind}{f.name}" for f in files for kind in ("", "wind_") if not (cache / f"{kind}{f.name}").exists()]:
        raise SystemExit(f"not measured yet: {missing}")
    for path in sorted(cache.glob("[0-9]*.json")):  # one year more than details/: lives that cross the new year
        wind = cache / f"wind_{path.name}"
        data = {**json.loads(path.read_text()), **(json.loads(wind.read_text()) if wind.exists() else {})}
        for name, at in (("wind", column), ("hs", column), ("sst", 2)):
            for row in data.get(name, []):
                if row[at] is not None:
                    value[name][row[1], seen.setdefault(row[0], hour(row[0]))] = row[at]
    lives = []
    for path in files:
        for tid, tr in json.loads(path.read_text(encoding="utf-8"))["tracks"].items():
            steps = tr["timesteps"]
            start = hour(steps[0]["date"])
            lives.append((int(tid), start, len(steps) - 1))
            lat = np.deg2rad([s["lat"] for s in steps])
            lon = (np.array([s["lon"] for s in steps]) + 180) % 360 - 180
            half = np.rad2deg(np.arcsin(np.minimum(1, np.sin(radius / EARTH_KM) / np.cos(lat))))
            for i in np.flatnonzero((lon - half < WEST) | (lon + half > EAST)):
                for name in ("wind", "hs"):
                    value[name].pop((int(tid), start + int(i)), None)
    lives.sort()
    blob = b""
    step = meta["step_hours"]
    for name, code in FIELDS.items():
        out = []
        for tid, start, duration in lives:
            for h in [*range(0, duration, step), duration]:
                t = start + h
                before = t - t % 6
                # Nearest 6-hourly time inside the life; the earlier one in a tie.
                near = sorted((abs(c - t), c) for c in (before, before + 6) if start <= c <= start + duration)
                v = value[name].get((tid, near[0][1])) if near else None
                out.append(NODATA if v is None else round((v - code["offset"]) / code["step"]))
        a = np.array(out)
        if len(a) != next(c["length"] for c in meta["columns"] if c["name"] == "lon"):
            raise SystemExit("positions differ from tracks.bin.gz: run build_analysis.py on the same data")
        if a.min() < 0 or a[a != NODATA].max() >= NODATA:
            raise SystemExit(f"{name} does not fit one byte")
        blob += (np.diff(a, prepend=0) % 256).astype(np.uint8).tobytes()
        print(f"{name}: {np.mean(a != NODATA):.1%} of the positions with a value")
    packed = gzip.compress(blob, 9, mtime=0)
    (OUT / "fields.bin.gz").write_bytes(packed)
    (OUT / "fields.json").write_text(json.dumps({
        "format": "cm13-fields/1",
        "generated_by": "scripts/build_analysis_fields.py",
        "tracks_sha256": meta["sha256"],
        "sha256": hashlib.sha256(packed).hexdigest(),
        "radius_km": radius,
        "nodata": NODATA,
        "fields": [{"name": n, **c} for n, c in FIELDS.items()],
    }, separators=(",", ":")) + "\n")
    print(f"{len(lives)} cyclones, {len(packed) / 1e6:.2f} MB")


def main() -> None:
    global CONNECTIONS
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("step", choices=["measure", "pack"])
    ap.add_argument("--data-dir", type=Path, required=True)
    ap.add_argument("--cache", type=Path, required=True)
    ap.add_argument("--years", type=int, nargs=2, default=(1979, 2021))
    ap.add_argument("--radius", type=int, choices=RADII_KM, default=1000)
    ap.add_argument("--what", choices=["sea", "wind"], default="sea")
    ap.add_argument("--connections", type=int, default=CONNECTIONS)
    a = ap.parse_args()
    if a.step == "measure":
        CONNECTIONS = min(a.connections, CONNECTIONS)
        (measure_wind if a.what == "wind" else measure_sea)(a.data_dir, a.cache, range(a.years[0], a.years[1] + 1))
    else:
        pack(a.data_dir, a.cache, a.radius)


if __name__ == "__main__":
    main()
