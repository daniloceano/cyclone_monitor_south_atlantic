#!/usr/bin/env python3
"""Maps and statistics (front CM-13): site data → one compact file for the browser.

Input:  the site's data folder with catalogue data (scripts/build_site_data_from_catalogue.py):
        summary.json and details/{year}.json (hourly positions, vorticity, wind, phase).
        The same files are public on the live site, so no access to Swell is needed.
Output: site/public/analysis/meta.json and tracks.bin.gz. They are outside
        site/public/data/ because that folder is replaced by the catalogue data.

tracks.bin.gz, after gzip, holds little-endian columns one after the other, in the order and
with the types listed in meta.json → "columns". Two kinds:
  per cyclone   id, start (hours since 1970-01-01 UTC), duration (h), number of stored
                positions, distance (km), direction (degrees), phase sequence (index in
                meta.json → "sequences");
  per position  every 3 h from the genesis, plus the last hour: longitude and latitude
                (0.1 deg), vorticity (0.1e-5 s-1), wind (0.5 m/s), phase. Stored as the
                difference from the previous position of the same cyclone (the first one
                in full), low bytes first and then high bytes, which compresses better.

Calculated here, always from the HOURLY data (not from the thinned positions):
  distance    sum of the great-circle steps between consecutive hours (R = 6371 km);
  direction   where the cyclone goes to, clockwise from north: direction of the sum of the
              hourly displacements (east = dlon·cos(lat), north = dlat);
  sequence    phases in order, one letter per continuous stretch:
              I incipient, G intensification, M mature, D decay, R residual.
Nothing else is calculated: the maps and statistics are computed in the browser
(site/src/lib/analysis.ts).

Usage: python scripts/build_analysis.py --data-dir DIR [--jobs 4]
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
from multiprocessing import Pool
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "site" / "public" / "analysis"
PHASES = ["incipient", "intensification", "mature", "decay", "residual"]
LETTERS = "IGMDR"
STEP_H = 3
SCALE = {"lon": 10, "lat": 10, "vor": 10, "wind": 2}
EARTH_KM = 6371.0


def cyclone(tid: str, steps: list[dict]) -> dict:
    t = np.array([s["date"] for s in steps], "datetime64[h]").astype(np.int64)
    if (np.diff(t) != 1).any():
        raise SystemExit(f"{tid}: positions are not hourly")
    lat = np.array([s["lat"] for s in steps], float)
    lon = np.rad2deg(np.unwrap(np.deg2rad([s["lon"] for s in steps])))
    vor = np.array([s["vor42"] for s in steps], float)
    wind = np.array([s["wind10"][0] for s in steps], float)
    try:
        ph = np.array([PHASES.index(s["phase"]) for s in steps])
    except (KeyError, ValueError):
        raise SystemExit(f"{tid}: position without a known phase") from None
    la, lo = np.deg2rad(lat), np.deg2rad(lon)
    h = np.sin(np.diff(la) / 2) ** 2 + np.cos(la[1:]) * np.cos(la[:-1]) * np.sin(np.diff(lo) / 2) ** 2
    east = (np.diff(lo) * np.cos((la[1:] + la[:-1]) / 2)).sum()
    north = np.diff(la).sum()
    keep = np.arange(len(t)) % STEP_H == 0
    keep[-1] = True
    runs = ph[np.r_[True, ph[1:] != ph[:-1]]]
    q = {k: np.rint(v[keep] * SCALE[k]).astype(np.int64)
         for k, v in (("lon", lon), ("lat", lat), ("vor", vor), ("wind", wind))}
    q["phase"] = ph[keep]
    return {
        "id": int(tid),
        "start": int(t[0]),
        "duration": len(t) - 1,
        "n": int(keep.sum()),
        "distance": round(float((2 * EARTH_KM * np.arcsin(np.sqrt(h))).sum())),
        "direction": round(float(np.rad2deg(np.arctan2(east, north)))) % 360,
        "sequence": "".join(LETTERS[p] for p in runs),
        "points": {k: np.diff(v, prepend=0) for k, v in q.items()},
    }


def year(path: Path) -> tuple[str, list[dict]]:
    raw = path.read_bytes()
    tracks = json.loads(raw)["tracks"]
    return hashlib.sha256(raw).hexdigest(), [cyclone(k, v["timesteps"]) for k, v in tracks.items()]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--data-dir", type=Path, required=True)
    ap.add_argument("--jobs", type=int, default=4)
    args = ap.parse_args()

    summary = json.loads((args.data_dir / "summary.json").read_text(encoding="utf-8"))
    if "origin_filters" not in summary:
        raise SystemExit("these are the data of the previous monitor, not of the catalogue")
    files = sorted((args.data_dir / "details").glob("*.json"))
    with Pool(args.jobs) as pool:
        parts = pool.map(year, files)
    cyclones = sorted((c for _, cs in parts for c in cs), key=lambda c: c["id"])
    if [c["id"] for c in cyclones] != sorted(t["id"] for t in summary["tracks"]):
        raise SystemExit("summary.json and details/ do not hold the same cyclones")
    known = {t["id"]: t["duration_h"] for t in summary["tracks"]}
    if any(known[c["id"]] != c["duration"] for c in cyclones):
        raise SystemExit("durations differ between summary.json and details/")

    counts: dict[str, int] = {}
    for c in cyclones:
        counts[c["sequence"]] = counts.get(c["sequence"], 0) + 1
    sequences = sorted(counts, key=lambda s: (-counts[s], s))
    index = {s: i for i, s in enumerate(sequences)}

    columns, blob = [], bytearray()

    def add(name: str, values, dtype: str, split: bool = False) -> None:
        v = np.asarray(values, dtype=np.int64)
        info = np.iinfo(dtype)
        if v.min() < info.min or v.max() > info.max:
            raise SystemExit(f"{name}: {v.min()}..{v.max()} does not fit {dtype}")
        a = v.astype(np.dtype(dtype).newbyteorder("<"))
        body = a.tobytes()
        if split:
            b = np.frombuffer(body, np.uint8).reshape(-1, 2)
            body = b[:, 0].tobytes() + b[:, 1].tobytes()
        columns.append({"name": name, "type": dtype, "length": len(a), **({"split": True} if split else {})})
        blob.extend(body)

    for name, dtype in (("id", "uint32"), ("start", "uint32"), ("duration", "uint16"), ("n", "uint16"),
                        ("distance", "uint16"), ("direction", "uint16")):
        add(name, [c[name] for c in cyclones], dtype)
    add("sequence", [index[c["sequence"]] for c in cyclones], "uint16")
    for name in SCALE:
        add(name, np.concatenate([c["points"][name] for c in cyclones]), "int16", split=True)
    add("phase", np.concatenate([c["points"]["phase"] for c in cyclones]), "int8")

    digest = hashlib.sha256("".join(h for h, _ in parts).encode()).hexdigest()
    packed = gzip.compress(bytes(blob), 9, mtime=0)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "tracks.bin.gz").write_bytes(packed)
    (OUT / "meta.json").write_text(json.dumps({
        "format": "cm13-tracks/1",
        "generated_by": "scripts/build_analysis.py",
        "data_generated": summary["generated"],
        "input_sha256": digest,
        "sha256": hashlib.sha256(packed).hexdigest(),
        "bytes": len(blob),
        "step_hours": STEP_H,
        "scale": SCALE,
        "phases": PHASES,
        "sequences": sequences,
        "columns": columns,
    }, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(cyclones)} cyclones, {sum(c['n'] for c in cyclones)} positions, "
          f"{len(sequences)} phase sequences → {len(packed) / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
