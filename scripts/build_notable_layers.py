#!/usr/bin/env python3
"""Satellite images and ERA5 fields for the gallery of notable cyclones (front CM-12).

Input: site/public/notable/cases.json (made by build_notable_cases.py). Images and fields
are read at the published times and centred on the published positions, so no catalogue
ID is involved and no position is interpolated.

The reading, sampling and file formats are those of the catalogue repository (fronts
CM-05, CM-10 and CM-11), imported from a clone given by --catalogue; this script only
gives it other positions and times.

  satellite  Every published time. Cases that began up to 2017: GridSat-B1 (ir, wv);
             later: GOES-16 (ir, wv, and true colour at 12 UTC).
             -> satellite/{ir,wv}/{case}_{YYYYMMDDHH}.u8.gz, satellite/tc/*.webp,
                satellite/index.json, satellite/legend.json
  era5       Every published time of every case, from the hourly 0.25 deg ARCO-ERA5 store,
             on its own grid (no regridding). The main store of the site (CM-11, 0.7 deg)
             is not used here: these systems are small and it weakens them more
             (decision of 2026-12-22). Fields and packing are those of CM-11.
             The files cover REGION; values further than MARGIN degrees from the case's
             positions are "no data".
             -> era5/{field}/{YYYY}/{YYYYMMDDHH}.i16.gz, era5/meta.json
  verify     Reads some source files again and compares them with the stored values.
  compare    Lowest pressure and strongest 10 m wind of ERA5 near each published position
             against the published values (printed only).

Outputs are under site/public/notable/, outside site/public/data/, which is rebuilt from
the catalogue. Files already made are kept, so a stopped run continues.

Usage (needs h5py fsspec aiohttp requests numcodecs pandas pyarrow pillow):
  python scripts/build_notable_layers.py satellite era5 verify compare --catalogue ../south-atlantic-cyclone-catalogue
"""

from __future__ import annotations

import argparse
import importlib.util
import json
import shutil
import sys
import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "site" / "public" / "notable"
WORK = ROOT / "tmp" / "notable_layers"
MARGIN = 18.0  # degrees around the positions; the map draws 15
GOES_FROM = 2018
ERA5_STORE = "full_37-1h-0p25deg-chunk-1.zarr-v3"
ERA5_T0 = datetime(1900, 1, 1)
REGION = {"north": 5.0, "south": -62.0, "west": -75.0, "east": 0.0}
STEP = 0.25


def load_catalogue_code(path: Path):
    """Modules of the catalogue repository used here."""
    sys.path.insert(0, str(path / "src"))

    def script(name: str):
        spec = importlib.util.spec_from_file_location(name, path / "scripts" / "satellite" / f"{name}.py")
        mod = importlib.util.module_from_spec(spec)
        sys.modules[name] = mod
        spec.loader.exec_module(mod)
        return mod

    from sacatalogue.era5 import arco, encoding
    from sacatalogue.satellite import colours, values
    return script("make_satellite_images"), script("make_satellite_values"), colours, values, arco, encoding


def cases() -> list[dict]:
    return json.loads((OUT / "cases.json").read_text(encoding="utf-8"))["cases"]


def stamp(t: str) -> str:
    return t[:13].replace("-", "").replace("T", "")


# ------------------------------------------------------------------------ satellite

def satellite_jobs() -> list[dict]:
    """One job per case and published time; the source follows the first year of the case."""
    return [
        {
            "source": "goes16" if int(c["points"][0]["t"][:4]) >= GOES_FROM else "gridsat_b1",
            "time": pd.Timestamp(p["t"]),
            "crops": [(c["id"], float(p["lon"]), float(p["lat"]))],
        }
        for c in cases()
        for p in c["points"]
    ]


def satellite_job(args: tuple) -> list[dict]:
    """Make the crops of one time in the work folder; returns the index rows."""
    job, catalogue = args
    msi, msv, *_ = load_catalogue_code(Path(catalogue))
    rows = []
    for mod, work in ((msv, WORK / "values_work"), (msi, WORK / "images_work")):
        if mod is msi and not (job["source"] == "goes16" and job["time"].hour == 12):
            continue  # only true colour is taken from the image script
        part = work / "parts" / f"{msi.job_key(job)}.parquet"
        if not part.exists():
            msv._init_worker(2, "aws")
            msi._STATE.update(fetcher=msv._STATE["fetcher"], gridsat_mirror="aws", rings=coast_rings())
            mod.process_job(job, str(WORK), str(work))
        r = pd.read_parquet(part)
        rows += r[r["product"] == "tc"].to_dict("records") if mod is msi else r.to_dict("records")
    return rows


def coast_rings() -> list[np.ndarray]:
    """The site's Natural Earth 1:50m land rings, as (lon, lat) rows."""
    flat = json.loads((ROOT / "site" / "public" / "geo" / "coastlines_50m.json").read_text())
    flat = flat["rings"] if isinstance(flat, dict) else flat
    return [np.asarray(r, dtype="float64").reshape(-1, 2) for r in flat]


def build_satellite(a) -> None:
    _, _, colours, values, *_ = load_catalogue_code(a.catalogue)
    jobs = [(j, str(a.catalogue)) for j in satellite_jobs()]
    tracks: dict[str, list[dict]] = {}
    missing, clipped, total = [], 0, 0
    with ProcessPoolExecutor(a.workers) as ex:
        for (job, _), rows in zip(jobs, ex.map(satellite_job, jobs)):
            case = job["crops"][0][0]
            entry = {"t": job["time"].strftime("%Y-%m-%dT%H:%M:%S"), "src": job["source"], "p": [], "v": []}
            for r in rows:
                if r["status"] != "ok":
                    missing.append(f"{case} {entry['t']} {r['product']}: {r['status']}")
                    continue
                p = r["product"]
                src = WORK / r["file"]
                dst = OUT / "satellite" / p / src.name
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(src, dst)
                total += dst.stat().st_size
                entry["p"].append(p)
                if p != "tc":
                    entry["v"].append(p)
                    clipped += int(r["n_clip_lo"] + r["n_clip_hi"])
            if entry["p"]:
                tracks.setdefault(case, []).append(entry)
    write_json(OUT / "satellite" / "index.json", {"tracks": tracks})
    write_json(OUT / "satellite" / "legend.json", {**colours.legend(), "encoding": values.legend_encoding()})
    print(f"satellite: {sum(map(len, tracks.values()))} of {len(jobs)} times, {total / 1e6:.1f} MB, "
          f"{clipped} clipped pixels; not made: {missing}")


# ------------------------------------------------------------------------ ERA5

class Era5Source:
    def __init__(self, arco, enc):
        self.arco, self.enc, self.bytes = arco, enc, 0
        self.levels = [int(x) for x in np.frombuffer(self._get("level/0"), "<i8")]
        lat = np.frombuffer(self._get("latitude/0"), "<f4").astype("float64")
        lon = np.frombuffer(self._get("longitude/0"), "<f4").astype("float64")
        if not (np.allclose(lat, np.linspace(90, -90, 721)) and np.allclose(lon, np.arange(1440) * STEP)):
            raise SystemExit("ERA5 store: unexpected grid")
        self.lat = np.arange(REGION["north"], REGION["south"] - STEP / 2, -STEP)
        self.lon = np.arange(REGION["west"], REGION["east"] + STEP / 2, STEP)
        self.rows = np.rint((90 - self.lat) / STEP).astype(int)
        self.cols = np.rint((self.lon % 360) / STEP).astype(int)

    def _get(self, key: str) -> bytes:
        for attempt in range(5):
            try:
                r = self.arco.session().get(f"{self.arco.BASE}{ERA5_STORE}/{key}", timeout=300)
                r.raise_for_status()
                break
            except OSError:
                if attempt == 4:
                    raise
                time.sleep(2**attempt)
        self.bytes += len(r.content)
        return self.arco.blosc_decode(r.content)

    def read(self, t: datetime, names=None) -> dict[str, np.ndarray]:
        """Fields of one time on REGION, in the stored units."""
        i = int((t - ERA5_T0).total_seconds() // 3600)
        names = names or list(self.enc.FIELDS)
        out = {}
        for v in dict.fromkeys(self.enc.FIELDS[n]["var"] for n in names):
            of_v = [n for n in names if self.enc.FIELDS[n]["var"] == v]
            nd = 3 if self.enc.FIELDS[of_v[0]]["level"] is None else 4
            x = np.frombuffer(self._get(f"{v}/{i}" + ".0" * (nd - 1)), "<f4").reshape(-1, 721, 1440)
            for n in of_v:
                f = self.enc.FIELDS[n]
                k = 0 if f["level"] is None else self.levels.index(f["level"])
                y = x[k][np.ix_(self.rows, self.cols)].astype("float64") * f["scale"]
                if not np.isfinite(y).all():
                    raise SystemExit(f"{t} {n}: missing values in the source")
                out[n] = y
        return out


def window(c: dict, src: Era5Source) -> np.ndarray:
    """True on the grid points kept for a case."""
    lat = [p["lat"] for p in c["points"]]
    lon = [p["lon"] for p in c["points"]]
    s, n, w, e = min(lat) - MARGIN, max(lat) + MARGIN, min(lon) - MARGIN, max(lon) + MARGIN
    if s < REGION["south"] or n > REGION["north"] or w < REGION["west"] or e > REGION["east"]:
        raise SystemExit(f"{c['id']}: enlarge REGION")
    return ((src.lat >= s) & (src.lat <= n))[:, None] & ((src.lon >= w) & (src.lon <= e))[None, :]


def era5_times() -> list[tuple[dict, datetime]]:
    out = sorted(((c, datetime.fromisoformat(p["t"])) for c in cases() for p in c["points"]), key=lambda x: x[1])
    if len({t for _, t in out}) != len(out):
        raise SystemExit("two cases share a time: the files would overwrite each other")
    return out


def build_era5(a) -> None:
    *_, arco, enc = load_catalogue_code(a.catalogue)
    src = Era5Source(arco, enc)
    todo = era5_times()

    def one(item) -> int:
        c, t = item
        path = {n: OUT / enc.rel_path(n, t.strftime("%Y%m%d%H")) for n in enc.FIELDS}
        if all(p.exists() for p in path.values()):
            return 0
        keep, clipped = window(c, src), 0
        for name, v in src.read(t).items():
            codes, st = enc.encode(np.where(keep, v, np.nan), name)
            clipped += st["n_clip"]
            enc.write_atomic(path[name], enc.file_body(codes))
        return clipped

    with ThreadPoolExecutor(a.workers) as ex:
        clipped = sum(ex.map(one, todo))
    write_json(OUT / "era5" / "meta.json", {
        "format": enc.FORMAT,
        "time": {"start": todo[0][1].isoformat(), "end": todo[-1][1].isoformat(), "step_hours": 6},
        "times": [t.isoformat() for _, t in todo],
        "grid": {
            "rows": len(src.lat), "cols": len(src.lon),
            "lat_first": src.lat[0], "lat_last": src.lat[-1], "dlat": -STEP,
            "lon_first": src.lon[0], "dlon": STEP,
        },
        "fields": enc.fields_meta(),
        "window_deg": MARGIN,
        "source": f"gs://gcp-public-data-arco-era5/ar/{ERA5_STORE}",
        "generated_by": "scripts/build_notable_layers.py",
    })
    size = sum(f.stat().st_size for f in (OUT / "era5").rglob("*.gz"))
    print(f"era5: {len(todo)} times, {size / 1e6:.1f} MB stored, {src.bytes / 1e9:.2f} GB read, {clipped} clipped")


# ------------------------------------------------------------------------ verify

def verify_satellite_job(args: tuple) -> tuple[str, float, bool]:
    job, catalogue = args
    _, msv, _, values, *_ = load_catalogue_code(Path(catalogue))
    msv._init_worker(2, "aws")
    case = job["crops"][0][0]
    _, sample, _ = msv.read_time(msv._STATE["fetcher"], job["source"], job["time"], job["crops"], None, "aws")
    worst, same = 0.0, True
    for p in ("ir", "wv"):
        f = OUT / "satellite" / p / f"{case}_{job['time']:%Y%m%d%H}.u8.gz"
        v = sample(case, p)
        if v is None or not f.exists():
            same &= not f.exists() and (v is None or not np.isfinite(v).any())
            continue
        e = values.ENCODING[p]
        stored = values.read(f, p)
        same &= bool((np.isfinite(stored) == np.isfinite(v)).all())
        worst = max(worst, float(np.nanmax(np.abs(stored - np.clip(v, e["vmin"], e["vmax"])))))
    return f"{case} {job['time']:%Y-%m-%d %H}", worst, same


def verify(a) -> None:
    *_, values, arco, enc = load_catalogue_code(a.catalogue)
    rng = np.random.default_rng(20261222)
    ok = True

    made = json.loads((OUT / "satellite" / "index.json").read_text())["tracks"]
    jobs = [j for j in satellite_jobs()
            if any(e["t"] == j["time"].strftime("%Y-%m-%dT%H:%M:%S") for e in made.get(j["crops"][0][0], []))]
    pick = [(jobs[i], str(a.catalogue)) for i in sorted(rng.choice(len(jobs), a.n_verify, replace=False))]
    with ProcessPoolExecutor(a.workers) as ex:
        res = list(ex.map(verify_satellite_job, pick))
    good = all(same and worst <= values.step("ir") / 2 + 1e-4 for _, worst, same in res)
    ok &= good
    print(f"satellite: {len(res)} times read again, largest difference {max(w for _, w, _ in res):.4f} K, "
          f"same no-data areas {all(s for *_, s in res)}: {'pass' if good else 'FAIL'}")

    src = Era5Source(arco, enc)
    todo = era5_times()
    worst = {}
    for i in rng.choice(len(todo), a.n_verify, replace=False):
        c, t = todo[i]
        keep = window(c, src)
        for name, v in src.read(t).items():
            codes = enc.read_body((OUT / enc.rel_path(name, t.strftime("%Y%m%d%H"))).read_bytes(), *v.shape)
            stored = enc.decode(codes, name)
            ok &= bool((np.isfinite(stored) == keep).all())
            worst[name] = max(worst.get(name, 0.0), float(np.abs(stored - v)[keep].max()))
    good = all(w <= enc.FIELDS[n]["step"] / 2 + 1e-6 for n, w in worst.items())
    ok &= good
    print(f"era5: {a.n_verify} times read again, largest difference {worst}: {'pass' if good else 'FAIL'}")
    if not ok:
        raise SystemExit("verify failed")


def compare(a) -> None:
    *_, enc = load_catalogue_code(a.catalogue)
    g = json.loads((OUT / "era5" / "meta.json").read_text())["grid"]
    lat = g["lat_first"] + g["dlat"] * np.arange(g["rows"])
    lon = g["lon_first"] + g["dlon"] * np.arange(g["cols"])

    def field(name: str, t: str) -> np.ndarray:
        return enc.decode(enc.read_body((OUT / enc.rel_path(name, stamp(t))).read_bytes(), g["rows"], g["cols"]), name)

    print("case, time of the lowest published pressure (or strongest wind): published hPa and kt, "
          "ERA5 lowest pressure within 300 km and strongest 10 m wind within 500 km")
    for c in cases():
        top = lambda p: max(map(float, p["wind"].split("/")))  # noqa: E731
        p = min(c["points"], key=lambda p: (p["p"] or 9999, -top(p)))
        x = np.radians(lon[None, :] - p["lon"]) * np.cos(np.radians((lat[:, None] + p["lat"]) / 2))
        km = 6371 * np.hypot(x, np.radians(lat[:, None] - p["lat"]))
        msl = field("msl", p["t"])[km <= 300].min()
        wind = np.hypot(field("u10", p["t"]), field("v10", p["t"]))[km <= 500].max() * 3600 / 1852
        print(f"  {c['id']:9} {p['t'][:13]}  {p['p'] or '-':>5} hPa {p['wind']:>6} kt   {msl:7.1f} hPa {wind:5.1f} kt")


def write_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("steps", nargs="+", choices=["satellite", "era5", "verify", "compare"])
    ap.add_argument("--catalogue", type=Path, default=ROOT.parent / "south-atlantic-cyclone-catalogue")
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--n-verify", type=int, default=12, help="times read again, of each kind")
    a = ap.parse_args()
    a.catalogue = a.catalogue.resolve()
    for s in a.steps:
        {"satellite": build_satellite, "era5": build_era5, "verify": verify, "compare": compare}[s](a)


if __name__ == "__main__":
    main()
