import sys; sys.path.insert(0,'/tmp/w')
import glob,numpy as np
from datetime import datetime
from origin import P95,LA
K=1025*9.81**2/(64*np.pi)/1000
S=[f'{y}{m:02d}1512' for k,y in enumerate(range(1979,2021,3)) for m in((k%3)+1,(k%3)+4,(k%3)+7,(k%3)+10)]
def L(n,ts): return np.stack([np.load(f'/tmp/w/f/{n}_{t}.npy') for t in ts])
hs,tp,te=(L(n,S) for n in('hs','tp','te'))
ok=np.isfinite(hs)&np.isfinite(tp)&np.isfinite(te); print('K',K,'sea share',ok.mean(), 'te range',np.nanmin(te),np.nanmax(te))
W=np.broadcast_to(np.cos(np.radians(LA)),hs.shape)
def rep(name,m):
    r=te[m]/tp[m]; p=K*hs[m]**2*te[m]
    print(f'{name}: n={m.sum()} Te/Tp median {np.median(r):.3f} p5 {np.percentile(r,5):.2f} p95 {np.percentile(r,95):.2f} | P median {np.median(p):.0f} max {p.max():.0f}')
    for a in(.9,.857,round(float(np.median(r)),3)):
        e=100*(a/r-1); print(f'   Te={a}Tp: bias {e.mean():+.1f}% median|e| {np.median(abs(e)):.1f}% p95|e| {np.percentile(abs(e),95):.0f}% share>20% {100*(abs(e)>20).mean():.0f}%  share>50% {100*(abs(e)>50).mean():.0f}%')
rep('all sea',ok); rep('south of 20S',ok&(LA<-20)); rep('high waves >p95',ok&(hs>P95)); rep('Hs>=4',ok&(hs>=4)); rep('20S-20N',ok&(LA>=-20))
# additivity
import os
T=sorted({f[-14:-4] for f in glob.glob('/tmp/w/f/dww_*')})[::12]; v={n:L(n,T) for n in('hs','te','mwd','tp','hsw','tsw','dsw','hww','tww','dww','h1','h2','h3','t1','t2','t3')}
E=np.nan_to_num(v['hsw'])**2+np.nan_to_num(v['hww'])**2; g=np.isfinite(v['hs'])&(v['hs']>1)
r=np.sqrt(E[g])/v['hs'][g]; print('sqrt(sw2+ww2)/hs',np.percentile(r,[1,50,99]))
q=(np.nan_to_num(v['hsw']**2*v['tsw'])+np.nan_to_num(v['hww']**2*v['tww']))[g]/(v['hs']**2*v['te'])[g]; print('P sum/P',np.percentile(q,[1,50,99]))
E3=sum(np.nan_to_num(v[f'h{i}'])**2 for i in(1,2,3)); s=np.nan_to_num(v['hsw'])>1; print('partitions/total swell energy',np.percentile(E3[s]/v['hsw'][s]**2,[1,5,50,99]))
print('nan share of ww where sea',np.isnan(v['dww'][np.isfinite(v['hs'])]).mean(), 'sw',np.isnan(v['dsw'][np.isfinite(v['hs'])]).mean())
d=np.abs((v['dsw']-v['mwd']+180)%360-180); m=g&(v['hsw']>.95*v['hs']); print('dsw vs mwd when swell only',np.nanmedian(d[m]))
hp=np.isfinite(v['hs'])&(v['hs']>P95); f=np.nan_to_num(v['hww'][hp])**2/v['hs'][hp]**2; print('high waves: share of points with wind sea >20% and swell >20% of energy',((f>.2)&(f<.8)).mean(),'mostly windsea',(f>=.8).mean(),'mostly swell',(f<=.2).mean())
