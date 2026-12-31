import sys;sys.path.insert(0,'/tmp/w')
from origin import *
from multiprocessing import Pool
IDS='20091085 20090774 20090588 20091031 20091007 20090910 20091145 20090012'.split()
GV=[(45,.25),(30,.25),(60,.25),(45,.1),(45,.5)]
def one(a):
    cid,shift=a
    tr={t+timedelta(days=shift):c[cid] for t,c in allc.items() if cid in c and t.hour%6==0}
    cnt={m:np.zeros(1+len(GV),int) for m in('A','B','C')}; cells={m:[set() for _ in range(1+len(GV))] for m in cnt}; high=0
    for t in ps.times_needed('waves',tr):
        hs=rd('hs',t); i=np.flatnonzero((np.rint(hs/.05)>np.rint(P95/.05)).ravel()); high+=i.size
        la,lo=LA.ravel()[i],LO.ravel()[i]
        for m in cnt:
            hit=np.zeros((1+len(GV),i.size)); tot=np.zeros(i.size)
            for h,T,d in SETS[m]:
                e=np.nan_to_num(rd(h,t).ravel()[i])**2; per=rd(T,t).ravel()[i]; dr=rd(d,t).ravel()[i]; tot+=e
                f=np.zeros((1+len(GV),i.size),bool)
                for hh in range(0,73,6):
                    u=t-hh*H
                    if u not in tr: continue
                    km=ps.GROUP_KMH*per*hh; a,b=ps.displace(la,lo,dr,km); o=ps.owned(a,b,tr[u],[]); f[0]|=o
                    dw,_=samp(rd('dww',u),a,b); hw,_=samp(rd('hww',u),a,b); a2,b2=ps.displace(la,lo,dr,km+50)
                    y=np.sin(np.radians(b2-b))*np.cos(np.radians(a2)); x=np.cos(np.radians(a))*np.sin(np.radians(a2))-np.sin(np.radians(a))*np.cos(np.radians(a2))*np.cos(np.radians(b2-b))
                    df=adiff(dw,np.degrees(np.arctan2(y,x)))
                    for k,(ang,sh) in enumerate(GV): f[k+1]|=o&(df<=ang)&(hw**2>=sh*e)
                hit+=e*f
            for k in range(1+len(GV)):
                j=i[hit[k]>=.5*tot]; cnt[m][k]+=j.size; cells[m][k]|=set(j.tolist())
    return cid,shift,high,cnt,{m:[len(s) for s in v] for m,v in cells.items()}
if __name__=='__main__':
    with Pool(4) as p: R=p.map(one,[(c,s) for c in IDS for s in(0,-20,20)],chunksize=1)
    import pickle; pickle.dump(R,open('/tmp/w/control.pkl','wb'))
    names=['rule']+[f'gen{a}/{s}' for a,s in GV]
    print('high points real/control',sum(r[2] for r in R if r[1]==0),sum(r[2] for r in R if r[1])/2)
    for m in 'ABC':
        for k,n in enumerate(names):
            re=sum(r[3][m][k] for r in R if r[1]==0); co=sum(r[3][m][k] for r in R if r[1])/2
            print(f'{m} {n:10} real {re:7} control {co:9.0f} ratio {re/co:.2f}')
    print('per cyclone: real / control(-20) / control(+20), rule then gen45/.25')
    for c in IDS:
        print(c,*[f"{m}: "+' '.join('/'.join(str(next(r for r in R if r[0]==c and r[1]==s)[3][m][k]) for s in(0,-20,20)) for k in(0,1)) for m in 'AC'],sep='  ')
