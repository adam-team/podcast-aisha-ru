"""mix.py <reel> <voice.flac> <out.wav>: mastered voice + a small synthesised score and accents, different for every style; -14 LUFS"""
import json, os, re, subprocess, sys, zlib, numpy as np
rid,VO,OUT=sys.argv[1:4]; P=json.load(open(f"reels/plans/{rid}.json")); SR=48000; D=P["frames"]/25; N=P["frames"]*1920; TK=P["talk"]/25; st=P["st"]; rng=np.random.default_rng(zlib.crc32(rid.encode())); key=int(rng.integers(-3,4)); db=lambda x:10**(x/20)
hz=lambda n:440*2**((n-69)/12); tt=lambda d:np.arange(int(d*SR))/SR
v=np.zeros(N); f=int(.010*SR)
for r in P["runs"]:
    n=r["n"]*1920; raw=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",f"{r['m']:.4f}","-i",VO,"-t",f"{n/SR+.05:.4f}","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32)[:n].copy(); raw[:f]*=np.linspace(0,1,f); raw[-f:]*=np.linspace(1,0,f); v[r["o"]*1920:r["o"]*1920+len(raw)]=raw
act=np.abs(v)>.01*np.abs(v).max(); v*=db(-20)/np.sqrt(np.mean(v[act]**2))
m=np.zeros((N+SR*4,2)); fx=np.zeros_like(m)
def add(b,x,t,g=1.,pan=0.):
    a=int(max(0,t)*SR); x=x[:max(0,len(b)-a)]; b[a:a+len(x),0]+=x*g*(1-pan*.6); b[a:a+len(x),1]+=x*g*(1+pan*.6)
def pad(ns,d,br=2.4):
    t=tt(d+1.4); en=np.minimum(1,t/1.0)*np.clip((d+1.4-t)/1.4,0,1); return en*sum(np.sin(2*np.pi*hz(n+c)*k*t+k+n+c*9)/k**br for n in ns for c in(-.05,.05) for k in(1,2,3,4))/len(ns)/2
def keys(n,d=1.8,b=1.): t=tt(d); return (np.sin(2*np.pi*hz(n)*t+1.2*b*np.exp(-t*5)*np.sin(2*np.pi*hz(n)*2*t)))*np.exp(-t*2.6)*np.minimum(1,t/.006)
def ks(n,d=1.6):                                            # plucked string
    L=int(SR/hz(n)); buf=rng.uniform(-1,1,L); buf=np.convolve(np.r_[buf,buf],np.ones(5)/5,"same")[:L]; o=[]; 
    for _ in range(int(d*SR/L)+1): o.append(buf); buf=.994*.5*(buf+np.roll(buf,1))
    x=np.concatenate(o)[:int(d*SR)]; return x*np.exp(-tt(d)[:len(x)]*1.6)
def mar(n,d=.7): t=tt(d); return np.sin(2*np.pi*hz(n)*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*hz(n)*3.9*t)*np.exp(-t*22)
def bass(n,d=.5): t=tt(d); return np.tanh(1.6*np.sin(2*np.pi*hz(n)*t)+.4*np.sin(4*np.pi*hz(n)*t))*np.exp(-t*3.4)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.03)
def nz_(d,lo,hi):
    n=int(d*SR); X=np.fft.rfft(rng.standard_normal(n)); q=np.fft.rfftfreq(n,1/SR); X*=np.exp(-((np.log(np.maximum(q,1))-np.log((lo*hi)**.5))/np.log(hi/lo)*1.6)**2); x=np.fft.irfft(X,n); return x/np.abs(x).max()
def kick(d=.35): t=tt(d); return np.sin(2*np.pi*(48*t+7*(1-np.exp(-t*30))))*np.exp(-t*10)
def hat(d=.06): return nz_(d,6000,12000)*np.exp(-tt(d)*60)
def clap(d=.18): return nz_(d,900,3200)*np.exp(-tt(d)*24)
def whoosh(d=.55): x=nz_(d,300,3400); k=np.linspace(0,1,len(x)); return x*np.sin(np.pi*k**1.4)**2
def pop_(n=84): t=tt(.12); return np.sin(2*np.pi*(hz(n)*t+60*t*t*8))*np.exp(-t*34)
PR={"chisto":[(45,57,60,64,67),(41,57,60,64,69),(48,55,60,64,67),(43,55,59,62,69)],"kino":[(45,57,60,64),(41,53,57,60),(48,55,60,64),(43,55,59,62)],"zhurnal":[(50,57,60,65,69),(43,53,59,62,65),(48,55,59,64,67),(45,55,60,64,67)],"kinetika":[(45,57,60,64),(45,57,60,64),(41,53,57,60),(43,55,59,62)],
"tetrad":[(48,60,64,67),(43,59,62,67),(45,57,60,64),(41,57,60,65)],"chat":[(41,57,60,64,67),(40,55,59,62,67),(45,55,60,64,67),(43,53,57,60,64)],"kollazh":[(43,55,59,62,65),(48,55,58,64),(43,55,59,62,65),(50,54,60,66)],"risunok":[(48,60,64,67),(45,57,60,64),(41,57,60,65),(43,59,62,67)],"chertezh":[(50,57,62,65),(46,58,62,65),(41,57,60,65),(48,55,60,64)]}[st]
BPM=dict(chisto=66,kino=60,zhurnal=92,kinetika=112,tetrad=104,chat=78,kollazh=106,chertezh=100,risunok=88)[st]+int(rng.integers(-3,4)); b=60/BPM; bar=4*b; t=0.; i=0
while t<D:
    ch=[n+key for n in PR[i%4]]; hi=ch[1:]
    if st=="chisto":
        add(m,pad(ch,bar,2.7),t,.42); [add(m,keys(hi[q%len(hi)]+(12 if q<4 else 0),3.4,.35),t+x*b,.15,.35*(-1)**j) for j,(x,q) in enumerate(((0,0),(1,2),(1.5,3),(2.5,1),(3,2)))]; add(m,keys(ch[0],4,.2),t,.16)
    elif st=="kino":
        add(m,pad(ch,bar),t,.5); [add(m,keys(hi[int(q)]+12,3.2,.3),t+x*b,.10,.5*(-1)**int(x)) for x,q in zip((0,1.5,3),rng.integers(0,len(hi),3))]
    elif st=="zhurnal":
        [add(m,keys(n,2.2,.8),t+x,.11,.3) for n in hi for x in(0,2.5*b)]; add(m,bass(ch[0]-12 if ch[0]>45 else ch[0],.9*b),t,.32); add(m,bass(ch[0]+7-12,.6*b),t+2*b,.24); [add(m,hat(),t+x*b,.05) for x in(1,1.66,3,3.66)]
    elif st=="kinetika":
        [add(m,kick(),t+x*b,.75) for x in range(4)]; [add(m,clap(),t+x*b,.26) for x in(1,3)]; [add(m,hat(),t+(x+.5)*b,.10,.3) for x in range(4)]; [add(m,bass(ch[0]-12+(12 if x%3==2 else 0),.22),t+x*b/2,.42) for x in range(8)]
    elif st=="tetrad":
        [add(m,ks(hi[q%len(hi)]+12,1.3),t+x*b/2,.34,.4*(-1)**x) for x,q in enumerate((0,1,2,1,0,2,1,2))]; add(m,ks(ch[0],1.8),t,.4); [add(m,clap(.1),t+x*b,.07) for x in(1,3)]
    elif st=="chat":
        [add(m,keys(n,2.6,.5),t+x,.12,.2) for n in hi for x in(0,1.5*b)]; add(m,kick(),t,.4); add(m,kick(),t+2.5*b,.3); [add(m,clap(.12),t+x*b,.08) for x in(1,3)]; [add(m,hat(.04),t+x*b/2,.03) for x in range(8)]
    elif st=="kollazh":
        [add(m,bass(ch[0]-12+o,.3),t+x*b,.42) for x,o in((0,0),(.75,0),(1.5,7),(2.5,10),(3.25,12))]; [add(m,mar(hi[(x*2)%len(hi)]+12),t+x*b*.75,.2,.4*(-1)**x) for x in range(5)]; add(m,kick(),t,.5); add(m,kick(),t+2*b,.5); [add(m,clap(),t+x*b,.18) for x in(1,3)]
    elif st=="risunok":
        add(m,pad(ch,bar,2.8),t,.2); [add(m,ks(hi[q%len(hi)]+12,1.5),t+x*b,.26,.4*(-1)**i_) for i_,(x,q) in enumerate(((0,0),(.75,1),(1.5,2),(2.5,1),(3.25,2)))]; [add(m,mar(hi[q]+24,.6),t+x*b,.07,-.3) for x,q in((1,0),(3,2))]; add(m,bass(ch[0]-12,.8*b),t,.26); add(m,kick(),t,.25); add(m,hat(),t+2*b,.05)
    else:
        [add(m,keys(hi[(x*2+x//4)%len(hi)]+12,.5,.2),t+x*b/4,.085,.5*(-1)**x) for x in range(16)]; add(m,pad(ch,bar,3),t,.22); add(m,kick(),t,.35); add(m,kick(),t+2*b,.35)
    t+=bar; i+=1
S=P["shots"]; cuts=[s["o"]/25 for s in S[1:]]
for c in cuts:
    if st in("kollazh","zhurnal","chertezh"): add(fx,whoosh(.4),c-.22,.045)
    if st=="kinetika": add(fx,kick(),c,.16)
    if st=="kino": add(fx,whoosh(.9),c-.45,.03)
for q in P["ev"]:
    k=q["k"]; T=q["t"]
    if k=="card": add(fx,np.sin(2*np.pi*46*tt(1.6))*np.exp(-tt(1.6)*2.6),T,.26)
    elif k=="slab": add(fx,kick(.5),T,.42); add(fx,clap(),T,.10)
    elif k in("todo","check","strike"): add(fx,nz_(.28,1800,5200)*np.sin(np.pi*np.linspace(0,1,int(.28*SR)))*(1+.6*np.sin(2*np.pi*17*tt(.28))),T,.035)
    elif k=="say": add(fx,pop_(79),T,.10); add(fx,pop_(86),T+.07,.08)
    elif k=="word": add(fx,mar(67+key),T,.13); add(fx,kick(),T,.2)
    elif k=="chart": [add(fx,keys(n+key,.8,.2),T+j*.07,.055) for j,n in enumerate((74,77,81))]
    elif k=="sc": add(fx,whoosh(.4),T-.15,.05); [add(fx,mar(n+key,.6),T+.08+j*.09,.07) for j,n in enumerate((72,76,79))]
    elif k=="ph": add(fx,pop_(76),T,.12); add(fx,mar(67+key),T+.05,.08)
    elif k in("head","list","art"): add(fx,whoosh(.4),T-.15,.05)
bt=P["ban"][0]+(999 if st=="chisto" else 0); add(fx,whoosh(),bt-.2,.06); [add(fx,keys(n+key,1.4,.3),bt+.1+j*.08,.05) for j,n in enumerate((72,76,79))]
for a in(() if st=="chisto" else (TK,TK+5.3)): add(fx,whoosh(),a-.3,.08); [add(fx,keys(n+key,2,.3),a+.1+j*.09,.07) for j,n in enumerate((67,72,76))]
if st=="kinetika": m=m; 
ir=rng.standard_normal((int(1.4*SR),2))*np.exp(-np.arange(int(1.4*SR))/SR*4.5)[:,None]; ir/=np.sqrt((ir**2).sum(0)); L=len(m)+len(ir); wet=dict(chisto=.55,kino=.5,kinetika=.08,kollazh=.12).get(st,.2)
hall=lambda x:(x+wet*np.fft.irfft(np.fft.rfft(x,L,axis=0)*np.fft.rfft(ir,L,axis=0),L,axis=0)[:len(x)])[:N]
m=hall(m); fx=hall(fx); m*=db(-20)/np.sqrt(np.mean(m**2)); T=np.arange(N)/SR
bed=dict(chisto=-21,kinetika=-22,kollazh=-22.5,kino=-23).get(st,-23.5); w=int(.35*SR); cs=np.cumsum(np.pad(v**2,(w//2+1,w-w//2-1+1))); lv=np.sqrt(np.maximum(cs[w:]-cs[:-w],0)[:N]/w); duck=1+.7*(1-np.clip(lv/.05,0,1))
g=db(bed)*duck
for q in P["ev"]:
    if q["k"]=="up": g=g*(1+(.35 if q["v"]==0 else .5)*np.clip((T-q["t"]+.5)/1.8,0,1))      # the music opens up on the turns of the thought
end=np.clip((T-TK+.25)/.7,0,1); g=g*(1-end)+db(-8 if st=="chisto" else -3.5)*end; g*=np.clip(T/.25,0,1)*np.clip((D-T)/1.4,0,1); mix=v[:,None]+m*g[:,None]+fx*.8
F=["ffmpeg","-hide_banner","-nostats","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-"]; lim="acompressor=threshold=-12dB:ratio=2.5:attack=5:release=110:knee=5,"; L2=",alimiter=limit=0.80:attack=4:release=60:level=false"
def lufs(af,x): return float(re.findall(r"I:\s+(-?[\d.]+) LUFS",subprocess.run(F+["-af",af+",ebur128","-f","null","-"],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode())[-1])
G=6.
for _ in range(3): G+=-14-lufs(f"{lim}volume={G:.2f}dB{L2}",mix)
subprocess.run(F+["-af",f"{lim}volume={G:.2f}dB{L2},aresample=48000","-c:a","pcm_s16le",OUT],input=mix.astype(np.float32).tobytes(),check=True,capture_output=True); print("MIX",rid,st,"gain",round(G,1))
