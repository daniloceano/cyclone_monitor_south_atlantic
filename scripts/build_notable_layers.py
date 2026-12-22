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
  era5       Only the cases that the site's main ERA5 store does not cover (--era5-from).
             Up to 2021-12-31: the 0.703125 deg ARCO store of CM-11. Later: the hourly
             0.25 deg ARCO store, regridded here to the same grid with the same
             first-order conservative (area-weighted) method.
             Values further than MARGIN degrees from the case's positions are "no data".
             -> era5/{field}/{YYYY}/{YYYYMMDDHH}.i16.gz, era5/meta.json
  verify     Reads some source files again and compares them with the stored values, and
             compares the regridding with the published 0.703125 deg store.

Outputs are under site/public/notable/, outside site/public/data/, which is rebuilt from
the catalogue. Files already made are kept, so a stopped run continues.

Usage (needs h5py fsspec aiohttp requests numcodecs pandas pyarrow pillow):
  python scripts/build_notable_layers.py satellite era5 verify --catalogue ../south-atlantic-cyclone-catalogue
"""

from __future__ import annotations

import argparse
import importlib.util
import json
import shutil
import sys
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
STORE_025 = "full_37-1h-0p25deg-chunk-1.zarr-v3"
T0_025 = datetime(1900, 1, 1)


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

def overlap(src_edges: np.ndarray, dst_edges: np.ndarray) -> np.ndarray:
    """Length of each source cell inside each target cell, (target, source)."""
    lo = np.maximum(dst_edges[:-1, None], src_edges[None, :-1])
    hi = np.minimum(dst_edges[1:, None], src_edges[None, 1:])
    return np.clip(hi - lo, 0, None)


def regrid_weights(enc) -> tuple[np.ndarray, np.ndarray]:
    """First-order conservative weights 0.25 deg -> 0.703125 deg, latitudes ascending."""
    lat = np.clip(np.linspace(-90.125, 90.125, 722), -90, 90)
    wlat = overlap(np.sin(np.radians(lat)), np.sin(np.radians(np.linspace(-90, 90, enc.NLAT_SRC + 1))))
    src = np.arange(1441) * 0.25 - 0.125
    dst = (np.arange(enc.NLON_SRC + 1) - 0.5) * enc.DLON
    wlon = sum(overlap(src + s, dst) for s in (-360.0, 0.0, 360.0))
    return wlat / wlat.sum(1, keepdims=True), wlon / wlon.sum(1, keepdims=True)


class Era5Source:
    def __init__(self, arco, enc):
        self.arco, self.enc = arco, enc
        self.meta = arco.metadata()
        for v in enc.source_vars():
            arco.check_layout(self.meta, v)
        lat = arco.read_coord(self.meta, "latitude").astype("float64")
        self.rows = np.where(lat <= enc.LAT_NORTH_LIMIT)[0][::-1]
        self.lat = lat[self.rows]
        self.levels = [int(x) for x in arco.read_coord(self.meta, "level")]
        self.last = arco.index_time(self.meta["time/.zarray"]["shape"][0] - 1)
        self.weights = regrid_weights(enc)
        self.bytes = 0

    def coarse(self, when: list[datetime]) -> dict[datetime, dict[str, np.ndarray]]:
        """All fields at times of one 8-time chunk of the 0.703125 deg store."""
        g = self.arco.time_index(when[0]) // self.arco.CHUNK_T
        arrays = {}
        for v in self.enc.source_vars():
            arrays[v], n = self.arco.read_group(self.meta, v, g)
            self.bytes += n
        out = {}
        for t in when:
            k = self.arco.time_index(t) - g * self.arco.CHUNK_T
            out[t] = {}
            for name, f in self.enc.FIELDS.items():
                x = arrays[f["var"]][k]
                x = x if f["level"] is None else x[self.levels.index(f["level"])]
                out[t][name] = x.T[self.rows].astype("float64") * f["scale"]
        return out

    def fine(self, t: datetime) -> dict[str, np.ndarray]:
        """All fields at one time of the 0.25 deg store, regridded."""
        i = int((t - T0_025).total_seconds() // 3600)
        wlat, wlon = self.weights
        arrays, out = {}, {}
        for name, f in self.enc.FIELDS.items():
            v = f["var"]
            if v not in arrays:
                nd = 3 if f["level"] is None else 4
                raw = self._get(f"{v}/{i}" + ".0" * (nd - 1))
                x = np.frombuffer(self.arco.blosc_decode(raw), dtype="<f4")
                arrays[v] = x.reshape((-1, 721, 1440)) if nd == 4 else x.reshape((1, 721, 1440))
            k = 0 if f["level"] is None else self.fine_levels.index(f["level"])
            x = arrays[v][k].astype("float64")[::-1]  # south first, as the weights
            if not np.isfinite(x).all():
                raise SystemExit(f"{t} {name}: missing values in the source")
            out[name] = (wlat @ x @ wlon.T)[self.rows] * f["scale"]
        return out

    def _get(self, key: str) -> bytes:
        r = self.arco.session().get(f"{self.arco.BASE}{STORE_025}/{key}", timeout=300)
        r.raise_for_status()
        self.bytes += len(r.content)
        return r.content

    @property
    def fine_levels(self) -> list[int]:
        if not hasattr(self, "_levels"):
            self._levels = [int(x) for x in np.frombuffer(self.arco.blosc_decode(self._get("level/0")), "<i8")]
            lat = np.frombuffer(self.arco.blosc_decode(self._get("latitude/0")), "<f4")
            lon = np.frombuffer(self.arco.blosc_decode(self._get("longitude/0")), "<f4")
            if not (np.allclose(lat, np.linspace(90, -90, 721)) and np.allclose(lon, np.arange(1440) / 4)):
                raise SystemExit("0.25 deg store: unexpected grid")
        return self._levels


def era5_cases(a) -> list[dict]:
    return [c for c in cases() if c["points"][0]["t"] >= a.era5_from]


def window(c: dict, src: Era5Source) -> np.ndarray:
    """True on the grid points kept for a case."""
    lat = [p["lat"] for p in c["points"]]
    lon = [p["lon"] for p in c["points"]]
    glon = (np.arange(src.enc.NLON_SRC) * src.enc.DLON + 180) % 360 - 180
    rows = (src.lat >= min(lat) - MARGIN) & (src.lat <= max(lat) + MARGIN)
    cols = (glon >= min(lon) - MARGIN) & (glon <= max(lon) + MARGIN)
    return rows[:, None] & cols[None, :]


def era5_batches(a, src: Era5Source) -> list[tuple[dict, list[datetime], bool]]:
    """(case, times read together, from the 0.703125 deg store?)"""
    out = []
    for c in era5_cases(a):
        groups: dict = {}
        for p in c["points"]:
            t = datetime.fromisoformat(p["t"])
            coarse = t <= src.last
            groups.setdefault((coarse, src.arco.time_index(t) // src.arco.CHUNK_T if coarse else t), []).append(t)
        out += [(c, ts, key[0]) for key, ts in groups.items()]
    return out


def build_era5(a) -> None:
    *_, arco, enc = load_catalogue_code(a.catalogue)
    src = Era5Source(arco, enc)
    src.fine_levels  # read once, before the threads
    clipped = 0

    def path(name: str, t: datetime) -> Path:
        return OUT / enc.rel_path(name, t.strftime("%Y%m%d%H"))

    def one(batch) -> int:
        c, times, coarse = batch
        if all(path(n, t).exists() for t in times for n in enc.FIELDS):
            return 0
        fields = src.coarse(times) if coarse else {times[0]: src.fine(times[0])}
        keep, n_clip = window(c, src), 0
        for t, by_name in fields.items():
            for name, v in by_name.items():
                codes, st = enc.encode(np.where(keep, v, np.nan), name)
                n_clip += st["n_clip"]
                enc.write_atomic(path(name, t), enc.file_body(codes))
        print(f"  {c['id']} {times[0]:%Y-%m-%d %H} ({len(times)}, {'0.70' if coarse else '0.25'} deg store)", flush=True)
        return n_clip

    batches = era5_batches(a, src)
    with ThreadPoolExecutor(a.workers) as ex:
        clipped = sum(ex.map(one, batches))
    times = sorted(t for _, ts, _ in batches for t in ts)
    if len(set(times)) != len(times):
        raise SystemExit("two cases share a time: the files would overwrite each other")
    write_json(OUT / "era5" / "meta.json", {
        "format": enc.FORMAT,
        "time": {"start": times[0].isoformat(), "end": times[-1].isoformat(), "step_hours": 6},
        "times": [t.isoformat() for t in times],
        "grid": enc.grid_meta(src.lat),
        "fields": enc.fields_meta(),
        "window_deg": MARGIN,
        "source": {
            "to_" + src.last.date().isoformat(): f"gs://gcp-public-data-arco-era5/ar/{arco.STORE}",
            "later": f"gs://gcp-public-data-arco-era5/ar/{STORE_025}, conservative regrid to the same grid",
        },
        "generated_by": "scripts/build_notable_layers.py",
    })
    size = sum(f.stat().st_size for f in (OUT / "era5").rglob("*.gz"))
    print(f"era5: {len(times)} times, {size / 1e6:.1f} MB stored, {src.bytes / 1e9:.2f} GB read, {clipped} clipped")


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
    src.fine_levels
    batches = era5_batches(a, src)
    old = [b for b in batches if b[2]]
    new = [b for b in batches if not b[2]]
    chosen = [old[i] for i in rng.choice(len(old), 2, replace=False)] + [new[i] for i in rng.choice(len(new), 2, replace=False)]
    worst = {}
    for c, times, coarse in chosen:
        fields = src.coarse(times) if coarse else {times[0]: src.fine(times[0])}
        keep = window(c, src)
        for t, by_name in fields.items():
            for name, v in by_name.items():
                codes = enc.read_body((OUT / enc.rel_path(name, t.strftime("%Y%m%d%H"))).read_bytes(), *v.shape)
                stored = enc.decode(codes, name)
                ok &= bool((np.isfinite(stored) == keep).all())
                worst[name] = max(worst.get(name, 0.0), float(np.nanmax(np.abs(stored - v)[keep])))
    good = all(w <= enc.FIELDS[n]["step"] / 2 + 1e-6 for n, w in worst.items())
    ok &= good
    print(f"era5 stored values: largest difference {worst}: {'pass' if good else 'FAIL'}")

    # Regridding: the 0.25 deg store treated here against the published 0.703125 deg store.
    diff = {}
    for c, times, _ in old[:: max(1, len(old) // 3)][:3]:
        a_, b_ = src.coarse(times[:1])[times[0]], src.fine(times[0])
        for name in enc.FIELDS:
            diff[name] = max(diff.get(name, 0.0), float(np.abs(a_[name] - b_[name]).max()))
    good = all(d <= enc.FIELDS[n]["step"] for n, d in diff.items())
    ok &= good
    print(f"era5 regridding against the published store, whole band: largest difference {diff}: {'pass' if good else 'FAIL'}")
    if not ok:
        raise SystemExit("verify failed")


def write_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("steps", nargs="+", choices=["satellite", "era5", "verify"])
    ap.add_argument("--catalogue", type=Path, default=ROOT.parent / "south-atlantic-cyclone-catalogue")
    ap.add_argument("--era5-from", default="2021-01-07T01", help="cases that begin after the main ERA5 store")
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--n-verify", type=int, default=12, help="satellite times read again")
    a = ap.parse_args()
    a.catalogue = a.catalogue.resolve()
    for s in a.steps:
        {"satellite": build_satellite, "era5": build_era5, "verify": verify}[s](a)


if __name__ == "__main__":
    main()
