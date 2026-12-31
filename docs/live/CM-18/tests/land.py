import sys;sys.path.insert(0,'/tmp/w')
from origin import *
for c in('20091007','20090774'):
    k=run(c)['A']; q={}
    for x in k:
        for j in x[1][x[4]]: q[j]=q.get(j,0)+1
    j=np.array(list(q)); print(c,len(j),'lat',np.percentile(LA.ravel()[j],[0,25,50,75,100]),'lon',np.percentile(LO.ravel()[j],[0,25,50,75,100]))
    tr=[(t,a[c]) for t,a in allc.items() if c in a]; print(tr[0],tr[-1])
