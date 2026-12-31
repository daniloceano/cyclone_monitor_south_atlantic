"""Read only: positions/pressure of the CM-08 candidates and the low 10 m wind points."""
import os
from pathlib import Path
import pandas as pd

cat, res = Path(os.environ["CAT"]), Path(os.environ["R"])
cols = ["track_id", "time", "lat", "lon", "mslp", "mslp_lon_source", "wind10", "wind10_lon_source",
        "wind10_lat_source", "source_file", "time_shifted", "time_repaired"]
pts = pd.read_parquet(cat / "catalogue_points.parquet", columns=cols)
H = pd.Timedelta(hours=1)

cases = [("2020-06-30 12", 20200575), ("2019-01-02", 20190006), ("2016-10-26 18", 20160751),
         ("2014-01-03 00", 20140005), ("2014-02-12 12", 20140078), ("2014-01-15 00", 20140030),
         ("2012-07-30 06", 20120497), ("2012-07-13 00", 20120444), ("2012-07-10 12", 20120437)]
rows = []
for start, tid in cases:
    c = pts[pts.track_id == tid].set_index("time").sort_index()
    if len(start) == 10:  # no published hour: every point of 2 and 3 January
        d = pd.Timestamp(start)
        want = list(c[(c.index >= d) & (c.index < d + 48 * H)].index) or [d]
    else:
        want = [pd.Timestamp(start), pd.Timestamp(start) + 24 * H]
    for t in want:
        if t in c.index:
            p = c.loc[t]
            rows.append((start, tid, t, f"{p.lat:.2f}", f"{p.lon:.2f}", f"{p.mslp:.1f}",
                         "yes" if p.mslp_lon_source != -999 else "no"))
        else:
            rows.append((start, tid, t, "no point", "no point", "no point", ""))
pd.DataFrame(rows, columns=["published_start", "track_id", "time", "lat", "lon", "mslp", "closed_low"]
             ).to_csv(res / "cases.csv", index=False)

v = pd.read_csv(cat / "explosive_verify.csv", parse_dates=["time"])
low = v[v.wind10_minus_era5_6deg < -0.05]
out = []
for r in low.itertuples():
    w = pts[(pts.track_id == r.track_id) & (pts.time >= r.time - 3 * H) & (pts.time <= r.time + 3 * H)].copy()
    w["row_time"] = r.time
    w["diff_of_row"] = r.wind10_minus_era5_6deg
    out.append(w.sort_values("time").drop(columns=["mslp", "mslp_lon_source"]))
pd.concat(out).to_csv(res / "low_wind.csv", index=False)
print(f"cases: {len(rows)} rows; low wind rows: {len(low)} of {len(v)}")
