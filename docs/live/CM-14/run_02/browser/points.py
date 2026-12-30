"""Three interior places of each passage, taken from the arrays made on Swell."""
import json, sys, numpy as np
from pathlib import Path
inc = Path.home() / "cm14_site_data/_transfer/incoming2/passage"
data = Path.home() / "cm14_site_data/2026-12-29-cm14/data"
out = []
for store, scale in (("wind025", 0.1), ("waves", 0.05)):
    g = json.load(open(inc / store / "meta.json"))["grid"]
    for tid in (20190612, 19970361):
        z = np.load(inc / store / f"{tid // 10000}.npz")
        i = int(np.where(z["track_id"] == tid)[0][0])
        a, b = int(z["first"][i]), int(z["first"][i + 1])
        cell, mx, st = z["cell"][a:b].astype(int), z["max"][a:b].astype(int), z["steps_p95"][a:b].astype(int)
        if store == "waves":
            assert (z["steps"][a:b] == z["steps_p95"][a:b]).all()
        have = set(cell.tolist()); n = g["cols"]
        inner = [k for k, c in enumerate(cell)
                 if all(c + dr * n + dc in have for dr in range(-3, 4) for dc in range(-3, 4))
                 and (store != "waves" or mx[k] % 2 == 0)]
        inner.sort(key=lambda k: (st[k], mx[k]))
        picks = [inner[int(f * (len(inner) - 1))] for f in (0.2, 0.6, 0.95)]
        for k in picks:
            r, c = divmod(int(cell[k]), n)
            out.append(dict(store=store, id=tid, lat=g["lat_first"] + r * g["dlat"], lon=g["lon_first"] + c * g["dlon"],
                            max=round(float(mx[k] * scale), 2), hours=int(st[k]) * 6, places=int(b - a), interior=len(inner)))
json.dump(out, open(sys.argv[1], "w"), indent=1)
for r in out: print(r)
