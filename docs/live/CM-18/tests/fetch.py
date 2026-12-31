"""Wave fields of the 8 cyclones of CM-14's F7 (life + 72 h) and of a sample over 1979-2020."""
import json,sys,time,threading
from datetime import datetime,timedelta
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests
sys.path.insert(0,'/home/user/south-atlantic-cyclone-catalogue/src')
from sacatalogue.era5 import ocean as oc
OUT=Path('/tmp/w/f'); OUT.mkdir(exist_ok=True)
V={'hs':'significant_height_of_combined_wind_waves_and_swell','tp':'peak_wave_period','mwd':'mean_wave_direction','te':'mean_wave_period',
'hsw':'significant_height_of_total_swell','tsw':'mean_period_of_total_swell','dsw':'mean_direction_of_total_swell',
'hww':'significant_height_of_wind_waves','tww':'mean_period_of_wind_waves','dww':'mean_direction_of_wind_waves'}
for i,n in enumerate(('first','second','third'),1):
    V[f'h{i}']=f'significant_wave_height_of_{n}_swell_partition';V[f't{i}']=f'mean_wave_period_of_{n}_swell_partition';V[f'd{i}']=f'mean_wave_direction_of_{n}_swell_partition'
loc=threading.local(); nb=[0]
def get(a):
    n,t=a; p=OUT/f'{n}_{t:%Y%m%d%H}.npy'
    if p.exists(): return
    s=getattr(loc,'s',None) or requests.Session(); loc.s=s
    v,b=oc.read_domain('1h',V[n],t,s); nb[0]+=b
    r,c=oc.rows_cols('waves'); np.save(p,v[r-oc.ROW0][:,c].astype('float32'))
if __name__=='__main__':
    d=json.load(open('/home/user/cyclone_monitor_south_atlantic/site/public/data/details/2009.json'))
    ids='20091085 20090774 20090588 20091031 20091007 20090910 20091145 20090012'.split()
    T=set()
    for i in ids:
        e=d['tracks'][i]
        ts=[datetime.fromisoformat(q['date'].replace('Z','')[:19]) for q in e['timesteps']]
        t=min(x for x in ts if x.hour%6==0)
        while t<=max(ts)+timedelta(hours=72): T.add(t); t+=timedelta(hours=6)
    S=[datetime(y,m,15,12) for k,y in enumerate(range(1979,2021,3)) for m in ((k%3)+1,(k%3)+4,(k%3)+7,(k%3)+10)]
    jobs=[(n,t) for t in sorted(T) for n in V]+[(n,t) for t in S for n in('hs','tp','te')]
    if len(sys.argv)>1: jobs=jobs[:int(sys.argv[1])]
    print(len(T),len(S),len(jobs)); t0=time.time()
    with ThreadPoolExecutor(12) as ex: list(ex.map(get,jobs))
    print('done',time.time()-t0,'s',nb[0]/1e6,'MB')
