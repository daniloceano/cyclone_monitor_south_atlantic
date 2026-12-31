import sys;sys.path.insert(0,'/tmp/w')
from fetch import *; from flux import hs,te,tp,LA,K
from datetime import datetime
s=requests.Session()
def g(var,t):
    v,b=oc.read_domain('1h',var,t,s); r,c=oc.rows_cols('waves'); return v[r-oc.ROW0][:,c].astype('f8')
d=g('model_bathymetry',datetime(2009,6,1)); d2=g('model_bathymetry',datetime(1985,2,1)); print('bathy same',np.nanmax(abs(d-d2)),'range',np.nanmin(d),np.nanmax(d)); np.save('/tmp/w/depth.npy',d)
v,_=oc.read_domain('1h','model_bathymetry',datetime(2009,6,1),s); print('interp share',oc.interpolated_share(v.astype('f8')))
v,_=oc.read_domain('1h','mean_wave_period',datetime(2009,6,1),s); print('te interp share',oc.interpolated_share(v.astype('f8')))
w=2*np.pi/te; k=w**2/9.81
for _ in range(60): k=.5*k+.5*w**2/9.81/np.tanh(k*d)
kd=np.minimum(k*d,50); cg=.5*(1+2*kd/np.sinh(2*kd))*w/k; r=cg/(9.81*te/4/np.pi)
sea=np.isfinite(r); lim=(d<.5*9.81*te**2/2/np.pi)
near=np.zeros(d.shape,bool)
land=~np.isfinite(hs[30]); 
print('sea points where depth<L/2: % of point-times',100*lim[sea].mean(),' err>5%',100*(abs(1/r-1)[sea]>.05).mean(),'>10%',100*(abs(1/r-1)[sea]>.1).mean(),'>20%',100*(abs(1/r-1)[sea]>.2).mean())
print('ratio true/deep range',np.nanpercentile(r,[0,.1,1,50,99,99.9,100]))
br=(LA<-5)&(LA>-55)&(np.arange(281)*.5-100>-70)&(np.arange(281)*.5-100<-34)
print('off Brazil-Argentina: lim%',100*lim[:,br][sea[:,br]].mean(),'>10%',100*(abs(1/r-1)[:,br][sea[:,br]]>.1).mean())
out=~lim&sea; print('max error where NOT flagged',np.nanmax(abs(1/r-1)[out])*100)
for lo,hi in((0,20),(20,50),(50,100),(100,200)):
    m=sea&((d>lo)&(d<=hi)); print(lo,hi,'n points',int(((d>lo)&(d<=hi)).sum()),'true/deep median',np.median(r[m]),'p5-95',np.percentile(r[m],[5,95]))
q=np.stack([len(oc.pack(oc.encode(te[i],0,.1)[0])) for i in range(56)]); print('te KB',q.mean()/1e3,'GB all',q.mean()*61392/1e9,'tp KB',np.mean([len(oc.pack(oc.encode(tp[i],0,.1)[0])) for i in range(56)])/1e3)
print('quantisation err P %', np.percentile(100*abs((np.rint(hs/.05)*.05)**2*np.rint(te/.1)*.1/(hs**2*te)-1)[sea&(hs>1)],[50,95,99.9]))
