import json,csv,os,sys
tid=sys.argv[1]; d=json.load(open("/tmp/live/details_2020.json")); ts=d["tracks"][tid]["timesteps"]
K="Az Ae Kz Ke Cz Ca Ck Ce BAz BAe BKz BKe Gz Ge RGz RGe RKz RKe".split()
R={r[""][:19].replace(" ","T"):{k:float(r[k]) for k in K} for r in csv.DictReader(open(f"/tmp/lecrun/LEC_Results/{tid}_track/{tid}_track_results.csv"))}
at=sorted(R)
for t in ts:
    i=t["date"]
    if i in R: v,o=R[i],True
    else:
        a=max((x for x in at if x<i),default=None); b=min((x for x in at if x>i),default=None)
        if not a or not b: continue
        w=((int(i[11:13])-int(a[11:13]))%24)/3; v={k:R[a][k]*(1-w)+R[b][k]*w for k in K}; o=False
    t.update({k:round(x,3) for k,x in v.items()}); t["lec_original"]=o
os.makedirs("/tmp/work/overlay/data/details",exist_ok=True); json.dump(d,open("/tmp/work/overlay/data/details/2020.json","w"))
print(sum("Az" in t for t in ts),len(ts),[ (t['date'],t.get('cps_class')) for t in ts[::8]])
