import sys;sys.path.insert(0,'/tmp/w')
from fetch import *
from datetime import datetime,timedelta
d=json.load(open('/home/user/cyclone_monitor_south_atlantic/site/public/data/details/2009.json'))['tracks']
T=set()
for i in '20091085 20090774 20090588 20091031 20091007 20090910 20091145 20090012'.split():
    ts=[datetime.fromisoformat(q['date'][:19]) for q in d[i]['timesteps']]; ts=[x for x in ts if x.hour%6==0]
    for s in (-20,20):
        t=min(ts)+timedelta(days=s)
        while t<=max(ts)+timedelta(days=s,hours=72): T.add(t); t+=timedelta(hours=6)
N=['hs','tp','mwd','te','hsw','tsw','dsw','hww','tww','dww','h1','t1','d1','h2','t2','d2','h3','t3','d3']
jobs=[(n,t) for t in sorted(T) for n in N if not (OUT/f'{n}_{t:%Y%m%d%H}.npy').exists()]
print(len(T),len(jobs)); t0=time.time()
with ThreadPoolExecutor(24) as ex: list(ex.map(get,jobs))
print('done',time.time()-t0,nb[0]/1e6)
