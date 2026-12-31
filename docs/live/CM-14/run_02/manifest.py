import gzip, hashlib, json, os, time
from pathlib import Path

out, old, res, sto = (Path(os.environ[k]) for k in ("OUT", "OLD", "R", "STO"))
STORES, YEARS = ("wind025", "waves", "sst"), {"1996", "1997", "2018", "2019"}

def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()

files = sorted(os.path.relpath(os.path.join(d, f), out) for d, _, fs in os.walk(out / "data") for f in fs)
ref = {}
for line in open(old / "MANIFEST.sha256.txt"):
    h, p = line.rstrip("\n").split(None, 1)
    ref[p.lstrip("*").removeprefix("./")] = h
assert any(p.startswith("data/") for p in ref), "unexpected paths in the earlier manifest"
new, size = {}, {}
with open(out / "MANIFEST.sha256.txt", "w") as m, gzip.open(res / "MANIFEST.sha256.txt.gz", "wt", compresslevel=3) as z:
    for i, rel in enumerate(files, 1):
        h = sha(out / rel)
        new[rel], size[rel] = h, os.path.getsize(out / rel)
        m.write(f"{h}  {rel}\n"); z.write(f"{h}  {rel}\n")
        if i % 100000 == 0:
            print(f"{time.strftime('%FT%TZ', time.gmtime())} hashed {i} of {len(files)}", flush=True)

store_of = lambda p: p.split("/")[1] if p.split("/")[1] in STORES else None
differs = [p for p in files if not store_of(p) and ref.get(p) != new[p]]
missing = sorted(set(ref) - set(new))
(res / "differs.txt").write_text("".join(f"{p}\n" for p in differs))
pick = list(differs)
for p in files:
    s = store_of(p)
    if not s:
        continue
    parts = p.split("/")[2:]
    if parts[0] in ("meta.json", "climatology") or (len(parts) > 2 and parts[1] in YEARS):
        pick.append(p)
(res / "transfer.lst").write_text("".join(f"{p}\n" for p in pick))
(res / "transfer.sha").write_text("".join(f"{new[p]}  {p}\n" for p in pick))
passage = [f"passage/{s}/{n}" for s in ("wind025", "waves") for n in ("meta.json", "1997.npz", "2019.npz")]
(res / "passage.lst").write_text("".join(f"{p}\n" for p in passage))
(res / "passage.sha").write_text("".join(f"{sha(sto / p)}  {p}\n" for p in passage))
tot = lambda ps: {"files": len(ps), "bytes": sum(size[p] for p in ps)}
sizes = {s: tot([p for p in files if store_of(p) == s]) for s in STORES}
sizes["new_against_cm11"] = tot([p for p in files if ref.get(p) != new[p]])
sizes["all"] = tot(files)
sizes["transfer"] = tot(pick)
sizes["passage_transfer_bytes"] = sum(os.path.getsize(sto / p) for p in passage)
sizes["differs_outside_stores"] = len(differs)
sizes["missing_from_cm11"] = {"files": len(missing), "outside_wind": [p for p in missing if not p.startswith("data/wind/")][:50]}
sizes["manifest_sha256"] = sha(out / "MANIFEST.sha256.txt")
json.dump(sizes, open(res / "sizes.json", "w"), indent=1)
print(json.dumps(sizes, indent=1))
