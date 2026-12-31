"""LEC input of one catalogue cyclone from ARCO-ERA5 (0.25 deg, 37 levels, 3-hourly), as CM-06 mandate 02."""
import json,sys,datetime as dt,numpy as np,requests,xarray as xr
from concurrent.futures import ThreadPoolExecutor
from numcodecs import get_codec
B="https://storage.googleapis.com/gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3"
year,tid,out=sys.argv[1:4]
ts=json.load(open(f"/tmp/live/details_{year}.json"))["tracks"][tid]["timesteps"]
ts=[t for t in ts if int(t["date"][11:13])%3==0]
open(f"{out}/track","w").write("time;Lat;Lon\n"+"".join(f"{t['date'][:13].replace('T','-')}00;{t['lat']:.6f};{t['lon']:.6f}\n" for t in ts))
s=requests.Session(); md=s.get(B+"/.zmetadata").json()["metadata"]
def arr(name,key):
    z=md[f"{name}/.zarray"]; r=s.get(f"{B}/{name}/{key}",timeout=120); r.raise_for_status()
    return np.frombuffer(get_codec(z["compressor"]).decode(r.content),z["dtype"]),z
lev=arr("level","0")[0]
la=np.array([t["lat"] for t in ts]); lo=np.array([t["lon"] for t in ts])
lat=90-0.25*np.arange(721); lon=0.25*np.arange(1440); lon180=np.where(lon>=180,lon-360,lon)
j=np.where((lat>=la.min()-10)&(lat<=la.max()+10))[0]; i=np.where((lon180>=lo.min()-10)&(lon180<=lo.max()+10))[0]
o=np.argsort(lon180[i]); i=i[o]
att=md["time/.zattrs"]; print(att, len(ts),"times")
t0=dt.datetime.fromisoformat(att["units"].split("since ")[1].strip()[:10])
V={"t":"temperature","z":"geopotential","w":"vertical_velocity","u":"u_component_of_wind","v":"v_component_of_wind"}
def get(a):
    v,k=a; h=int((dt.datetime.fromisoformat(ts[k]["date"])-t0).total_seconds()//3600)
    d,z=arr(V[v],f"{h}.0.0.0"); return a,d.reshape(z["chunks"][1:])[:,j][:,:,i].astype("f4")
D={v:np.empty((len(ts),len(lev),len(j),len(i)),"f4") for v in V}
with ThreadPoolExecutor(5) as ex:
    for (v,k),d in ex.map(get,[(v,k) for k in range(len(ts)) for v in V]): D[v][k]=d
un={"t":"K","z":"m**2 s**-2","w":"Pa s**-1","u":"m s**-1","v":"m s**-1"}
ds=xr.Dataset({v:(("valid_time","pressure_level","latitude","longitude"),D[v],{"units":un[v]}) for v in V},
 coords={"valid_time":np.array([t["date"] for t in ts],"M8[ns]"),"pressure_level":("pressure_level",lev.astype("f8"),{"units":"hPa"}),"latitude":lat[j],"longitude":lon180[i]})
ds.to_netcdf(f"{out}/{tid}.nc"); print(ds)
