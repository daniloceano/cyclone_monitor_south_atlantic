import json,sys
from datetime import datetime,timedelta
import numpy as np
sys.path.insert(0,'/home/user/south-atlantic-cyclone-catalogue/src')
from sacatalogue.era5 import passage as ps, ocean as oc
from functools import lru_cache
R='/home/user/cyclone_monitor_south_atlantic/'
P95=oc.decode(oc.unpack(open(R+'docs/live/CM-14/climatology/waves/hs_p95_00.i16.gz','rb').read(),191,281),0,.05)
LA,LO=np.meshgrid(20-.5*np.arange(191),-100+.5*np.arange(281),indexing='ij')
@lru_cache(3000)
def rd(n,t):
    try: return np.load(f'/tmp/w/f/{n}_{t:%Y%m%d%H}.npy')
    except FileNotFoundError: return np.full((191,281),np.nan,'f4')
def samp(a,la,lo):
    r=np.rint((20-la)*2); c=np.rint(((lo+100+180)%360-180)*2)
    ok=(r>=0)&(r<191)&(c>=0)&(c<281)&np.isfinite(la)
    out=np.full(la.shape,np.nan); out[ok]=a[r[ok].astype(int),c[ok].astype(int)]; return out,ok
H=timedelta(hours=1)
D=json.load(open(R+'site/public/data/details/2009.json'))['tracks']
allc={}
for k,v in D.items():
    for q in v['timesteps']: allc.setdefault(datetime.fromisoformat(q['date'][:19]),{})[k]=(q['lat'],q['lon'])
SETS={'A':[('hs','tp','mwd')],'Ate':[('hs','te','mwd')],'B':[('hsw','tsw','dsw'),('hww','tww','dww')],
      'C':[('h1','t1','d1'),('h2','t2','d2'),('h3','t3','d3'),('hww','tww','dww')]}
def adiff(a,b): return np.abs((a-b+180)%360-180)
def run(cid):
    tr={t:c[cid] for t,c in allc.items() if cid in c and t.hour%6==0}
    oth=lambda t:[x for k,x in allc.get(t,{}).items() if k!=cid]
    res={}
    keep={m:[] for m in SETS}
    for t in ps.times_needed('waves',tr):
        hs=rd('hs',t); i=np.flatnonzero((np.rint(hs/.05)>np.rint(P95/.05)).ravel())
        la,lo=LA.ravel()[i],LO.ravel()[i]
        for m,comps in SETS.items():
            hit=np.zeros(i.size); tot=np.zeros(i.size); sup=np.zeros(i.size); gen=np.zeros(i.size); land=np.zeros(i.size)
            for h,T,d in comps:
                e=np.nan_to_num(rd(h,t).ravel()[i])**2; per=rd(T,t).ravel()[i]; dr=rd(d,t).ravel()[i]
                tot+=e; own=np.zeros(i.size,bool); g=np.zeros(i.size,bool); ld=np.zeros(i.size,bool); s24=np.zeros(i.size)
                hitland=np.zeros(i.size,bool)
                for hh in range(0,73,1):
                    a,b=ps.displace(la,lo,dr,ps.GROUP_KMH*per*hh)
                    if hh>=3:
                        v,ok=samp(hs,a,b); ld|=ok&np.isnan(v)
                    if hh%6: continue
                    u=t-hh*H
                    # local direction of travel at the earlier place: bearing back to the start, reversed
                    if u in tr:
                        o=ps.owned(a,b,tr[u],oth(u))
                        hitland|=o&~own&ld; own|=o
                        dw,_=samp(rd('dww',u),a,b); hw,_=samp(rd('hww',u),a,b)
                        a2,b2=ps.displace(la,lo,dr,ps.GROUP_KMH*per*hh+50)
                        br=np.degrees(np.arctan2(np.sin(np.radians(b2-b))*np.cos(np.radians(a2)),np.cos(np.radians(a))*np.sin(np.radians(a2))-np.sin(np.radians(a))*np.cos(np.radians(a2))*np.cos(np.radians(b2-b))))
                        g|=o&(adiff(dw,br)<=45)&(hw**2>=.25*e)
                    if hh==24:
                        a2,b2=ps.displace(la,lo,dr,ps.GROUP_KMH*per*hh+50)
                        br=np.degrees(np.arctan2(np.sin(np.radians(b2-b))*np.cos(np.radians(a2)),np.cos(np.radians(a))*np.sin(np.radians(a2))-np.sin(np.radians(a))*np.cos(np.radians(a2))*np.cos(np.radians(b2-b))))
                        for h2,_,d2 in SETS['C']:
                            x,ok=samp(rd(h2,u),a,b); y,_=samp(rd(d2,u),a,b)
                            s24=np.maximum(s24,np.where(np.isnan(samp(rd('hs',u),a,b)[0]),np.nan,(adiff(y,br)<=30)&(x**2>=.3*e)))
                hit+=e*own; gen+=e*g; land+=e*hitland; sup+=e*np.nan_to_num(s24)
            o=hit>=.5*tot
            keep[m].append((t,i[o],hs.ravel()[i[o]],(gen>=.5*tot)[o],(land>=.5*tot)[o],(sup>=.5*tot)[o]))
    return keep
if __name__=='__main__':
    ids='20091085 20090774 20090588 20091031 20091007 20090910 20091145 20090012'.split()
    if len(sys.argv)>1: ids=sys.argv[1:]
    import pickle
    allk={}
    print('cyclone  method places pointtimes | gen%  land%  upstream24%% | energy-share kept')
    for c in ids:
        k=run(c); allk[c]=k
        for m,l in k.items():
            cells=np.concatenate([x[1] for x in l]); g,ld,s=(np.concatenate([x[j] for x in l]) for j in (3,4,5))
            print(c,f'{m:4}',f'{len(set(cells)):6} {len(cells):7} | {100*g.mean():5.1f} {100*ld.mean():5.1f} {100*s.mean():5.1f}',flush=True)
        a={(x[0],j) for x in k['A'] for j in x[1]}
        for m in 'BC':
            b={(x[0],j) for x in k[m] for j in x[1]}; print('   A∩%s %d onlyA %d only%s %d'%(m,len(a&b),len(a-b),m,len(b-a)))
    pickle.dump(allk,open('/tmp/w/res.pkl','wb'))
