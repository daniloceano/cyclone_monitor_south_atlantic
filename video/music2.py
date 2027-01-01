"""Original soundtrack for the film: part 2; 100 BPM, 41 bars of 2.4 s, A minor -> C major lift. No samples; numpy only."""
import numpy as np, wave
from numpy.fft import rfft,irfft
SR=48000; BAR=2.4; N=41; L=int(SR*(N*BAR+1.5)); rng=np.random.default_rng(29)
mix=np.zeros((L,2)); wet=np.zeros((L,2))
f=lambda m:440*2**((m-69)/12)
def add(sig,t,pan=0,g=1,w=0.3):
    i=int(t*SR); s=sig[:max(0,L-i)]; 
    if i>=L: return
    st=np.stack([s*np.cos((pan+1)*np.pi/4),s*np.sin((pan+1)*np.pi/4)],1)*g*1.2; mix[i:i+len(s)]+=st; wet[i:i+len(s)]+=st*w
def lp(x,fc,order=2):
    X=rfft(x); fr=np.fft.rfftfreq(len(x),1/SR); return irfft(X/(1+(fr/fc)**(2*order))**.5,len(x))
def pad(m,d,bright):
    n=int(SR*(d+1.6)); t=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f(m)*(1+c)*t*k+p)/k**1.6 for c,p in((-.0022,0),(.0018,1.7),(.0004,3.1)) for k in range(1,9))
    env=np.clip(t/.9,0,1)**1.5*np.clip((d+1.6-t)/1.6,0,1)**1.3; return lp(x*env,bright)/4
def pluck(m,d=1.1,b=2600):
    n=int(SR*d); t=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f(m)*k*t)*np.exp(-t*(3.2+1.9*k))/k for k in range(1,8)); x*=np.clip(t/.004,0,1); return lp(x,b)
def bass(m,d):
    n=int(SR*d); t=np.arange(n)/SR; x=np.sin(2*np.pi*f(m)*t)+.45*np.sin(4*np.pi*f(m)*t)+.18*np.sin(6*np.pi*f(m)*t); return np.tanh(x*1.2)*np.clip(t/.01,0,1)*np.clip((d-t)/.12,0,1)*np.exp(-t*.9)
def kick():
    t=np.arange(int(SR*.32))/SR; return np.sin(2*np.pi*(48*t+ (110-48)/28*(1-np.exp(-28*t))))*np.exp(-t*11)*np.clip(t/.002,0,1)
def hat(d=.05): 
    x=rng.standard_normal(int(SR*.12)); X=rfft(x); fr=np.fft.rfftfreq(len(x),1/SR); X*=(fr>6500); t=np.arange(len(x))/SR; return irfft(X,len(x))*np.exp(-t/d*1.4)
def clap():
    x=rng.standard_normal(int(SR*.25)); X=rfft(x); fr=np.fft.rfftfreq(len(x),1/SR); X*=np.exp(-((fr-1700)/1100)**2); t=np.arange(len(x))/SR; return irfft(X,len(x))*np.exp(-t*20)*3
def wind(d,up=True):
    n=int(SR*d); x=rng.standard_normal(n); t=np.linspace(0,1,n); e=t**2.2 if up else (1-t)**2.2; a=lp(x,500); b=lp(x,2600); return (a*(1-t)+b*t if up else b*(1-t)+a*t)*e
CH=[(45,[60,64,67,71]),(53,[60,64,69,72]),(48,[59,64,67,72]),(43,[59,62,69,74])]  # Am9 F C G
lift=[(53,[64,67,69,72]),(43,[62,67,71,74]),(45,[64,67,71,72]),(48,[64,67,71,76])]
arp=[0,1,3,2,0,2,3,1]
for b in range(N):
    t0=b*BAR; r,ch=(CH if b<16 or 19<=b<27 else lift)[b%4]
    if b>=N-1: r,ch=48,[64,67,72,76]
    lvl=.10 if b<4 else .12
    for i,m in enumerate(ch): add(pad(m-12 if b<4 else m,BAR,700 if b<4 else 1500),t0,(-.6,-.2,.2,.6)[i],lvl,.6)
    full=(4<=b<16) or (19<=b<38)
    if b>=3 and b<N-2:
        for k in range(8):
            if b<4 and k<4: continue
            m=ch[arp[k]]+(12 if k in(3,6) else 0); add(pluck(m,b=1800 if b<7 else 3000),t0+k*.3,(-.45,.45)[k%2],.13 if full else .10,.55)
    if full:
        for k in (0,2): add(kick(),t0+k*.6,0,.42,.02)
        for k in (1,3): add(clap(),t0+k*.6,.1,.05 if b<15 else .07,.4)
        for k in range(8): add(hat(.03 if k%2 else .05),t0+k*.3,.25,.022,.1)
    if b>=4 and b<N-1:
        for k,d in ((0,.55),(1.5,.3),(2.5,.6)) if full else ((0,2.2),): add(bass(r-12 if r>48 else r,d),t0+k*.6,0,.17,.03)
    elif b<4: add(bass(33,2.4),t0,0,.11,.05)
# storm bed under the hook, risers into the title and the end card
add(wind(4.2,True),0,-.3,.20,.5); add(wind(4.2,True),0.3,.3,.16,.5); add(wind(3,False),4.2,0,.2,.5)
for b in (4,38): add(wind(2.4,True),(b)*BAR-2.4,0,.22,.4); add(kick(),b*BAR,0,.6,.6); add(lp(rng.standard_normal(int(SR*2.5))*np.exp(-np.arange(int(SR*2.5))/SR*2.6),5200),b*BAR,0,.09,.6)
ir=rng.standard_normal((int(SR*2.2),2))*np.exp(-np.arange(int(SR*2.2))/SR*2.9)[:,None]; ir/=np.sqrt((ir**2).sum(0))
n=1<<int(np.ceil(np.log2(L+len(ir)))); rev=np.stack([irfft(rfft(wet[:,c],n)*rfft(ir[:,c],n),n)[:L] for c in(0,1)],1)
y=mix+rev*.55; X=[lp(y[:,c],15000) for c in(0,1)]; y=np.stack(X,1); T=N*BAR; t=np.arange(L)/SR; y*=np.clip((T-t)/2.6,0,1)[:,None]; y=y[:int(T*SR)]
y=np.tanh(y/np.percentile(abs(y),99.7)*.85)*.8
w=wave.open('/tmp/film/public/music2.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes()); print(len(y)/SR)
