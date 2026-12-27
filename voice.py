"""Voice master: level both speakers, remove boxiness, add clarity, then cut to the edit and add music only where nobody explains anything."""
import json, os, subprocess, sys, numpy as np
SR=48000; D=os.environ.get("WORK","../work")
def rd(p,ss=None,t=None,af="anull"):
    a=["ffmpeg","-v","error"]+(["-ss",str(ss),"-t",str(t)] if ss is not None else [])+["-i",p,"-af",af,"-f","f32le","-ac","1","-ar",str(SR),"-"]
    return np.frombuffer(subprocess.run(a,capture_output=True,check=True).stdout,np.float32).copy()
def turns():
    out=[]
    for w in json.load(open("scribe_1256.json"))["words"]:
        if w["type"]!="word": continue
        if out and out[-1][2]==w["speaker_id"] and w["start"]-out[-1][1]<2.5 and w["end"]-out[-1][0]<12: out[-1][1]=w["end"]
        else: out.append([w["start"],w["end"],w["speaker_id"]])
    return out
def gains(x):
    """one gain point per ~12 s phrase and speaker, eased between phrases"""
    h=SR//100; n=len(x)//h; r=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-12); T=[];Gn=[];info={}
    for a,b,s in turns():
        q=r[int(a*100):int(b*100)+1]
        if len(q)<20: continue
        q=q[q>np.percentile(q,90)*.12]; lv=20*np.log10(np.sqrt((q**2).mean())); g=float(np.clip(-21-lv,-8,14)); info.setdefault(s,[]).append(lv)
        T+=[a-.05,b+.05]; Gn+=[g,g]
    T=np.array(T); o=np.argsort(T); g=np.interp(np.arange(n)/100,T[o],np.array(Gn)[o]); k=np.hanning(21); g=np.convolve(np.pad(g,10,mode="edge"),k/k.sum(),"valid")
    for s,v in info.items(): print("LEVEL",s,"phrases",len(v),"median dB",round(float(np.median(v)),1),"spread",round(float(np.percentile(v,90)-np.percentile(v,10)),1))
    return np.repeat(10**(g/20),h)
CHAIN=("highpass=f=75,equalizer=f=230:t=q:w=1.0:g=-3.5,equalizer=f=420:t=q:w=1.1:g=-2.5,equalizer=f=2700:t=q:w=0.8:g=3.5,treble=g=-1.5:f=7500,"
       "deesser=i=0.45:m=0.5:f=0.5,acompressor=threshold=-24dB:ratio=2.6:attack=12:release=160:knee=6:makeup=1.6,alimiter=limit=0.8:level=false")
def filt(x,af):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af",af,"-f","f32le","-"],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).copy()
def master():
    dn=rd(f"{D}/dn.flac"); raw=rd(f"{D}/raw.flac"); n=min(len(dn),len(raw)); x=dn[:n]*.93+raw[:n]*.07      # a little of the real room keeps the voice natural
    g=gains(dn[:n]); m=min(n,len(g)); return filt(x[:m]*g[:m],CHAIN)
# ---- music and small sounds, synthesised here
def note(m): return 440*2**((m-69)/12)
rng=np.random.default_rng(7)
def lp(x,fc): return filt(x,f"lowpass=f={fc},lowpass=f={fc}")
def pad(ch,d,b=1.):
    t=np.arange(int(d*SR))/SR; L=np.zeros((len(t),2))
    for i,m in enumerate(ch):
        for det,p in ((-.06,0),(.05,1),(0,.5)):
            f=note(m+det); w=sum(np.sin(2*np.pi*f*k*t+rng.random()*6)/k**1.9 for k in range(1,6)); L[:,0]+=w*(1-p); L[:,1]+=w*p
    e=np.minimum(1,t/1.2)*np.minimum(1,(d-t)/1.4).clip(0); return L*e[:,None]*b/len(ch)
def pluck(m,d=1.6):
    t=np.arange(int(d*SR))/SR; f=note(m); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(2.6+k*1.7))/k for k in (1,2,3,5))*np.minimum(1,t/.004)
def kick(): t=np.arange(int(.5*SR))/SR; return np.sin(2*np.pi*(46*t+9*(1-np.exp(-t*26))))*np.exp(-t*8)
def whoosh(d=.9):
    n=int(d*SR); x=rng.standard_normal(n); t=np.linspace(0,1,n); return (lp(x,2600)-lp(x,300))*np.sin(np.pi*t**1.7)**2
CH=[[45,57,60,64,71],[41,53,57,60,67],[48,55,60,64,67],[43,55,59,62,69]]           # Am9 Fmaj C G
def put(b,x,t,g=1.):
    i=int(t*SR); x=x if x.ndim==2 else np.stack([x,x],1); e=min(len(b),i+len(x)); 
    if e>i>=0: b[i:e]+=x[:e-i]*g
def music(d,pulse=True,every=4.):
    b=np.zeros((int(d*SR)+SR,2)); k=0; t=0.
    while t<d:
        c=CH[k%4]; put(b,pad(c,min(every+1.2,d-t+1)),t,.5)
        if pulse:
            for j in range(8):
                if t+j*every/8<d: put(b,pluck(c[1+(j*2)%4]+12),t+j*every/8,.10 if j%2 else .16)
            for j in (0,4):
                if t+j*every/8<d: put(b,kick(),t+j*every/8,.55)
        t+=every; k+=1
    w=np.zeros_like(b); L=int(.031*SR)
    for i,g in ((1,.35),(2,.22),(4,.14),(7,.09)): w[i*L:]+=b[:-i*L][:, ::-1]*g
    return (b+w)[:int(d*SR)]
def fade(x,a,b):
    n=len(x); e=np.ones(n); i=int(a*SR); j=int(b*SR); e[:i]=np.linspace(0,1,i)**1.5; e[n-j:]=np.linspace(1,0,j)**1.5; return x*e[:,None]
def build(vo):
    P=json.load(open("src/plan.json")); F=SR//25; N=P["frames"]*F; b=np.zeros((N,2),np.float32); k=int(.012*SR); ramp=np.sin(np.linspace(0,np.pi/2,k))
    sh=P["shots"]; i=0
    while i<len(sh):                                                       # join shots that continue each other, so no cut touches the voice
        j=i; 
        while j+1<len(sh) and sh[j+1]["o"]==sh[j]["o"]+sh[j]["n"] and abs(sh[j]["m"]+sh[j]["n"]/25-sh[j+1]["m"])<.03: j+=1
        a=sh[i]["o"]*F; n=sum(s["n"] for s in sh[i:j+1])*F; s=int(round(sh[i]["m"]*SR)); x=vo[s:s+n].copy(); x[:k]*=ramp; x[-k:]*=ramp[::-1]; b[a:a+len(x)]+=x[:,None]; i=j+1
    BO,BS=P["banner"]; BE=P["body"][1]; te=BO/25; bs=BS/25; be=BE/25; end=P["frames"]/25
    put(b,fade(music(te+.2),.6,.4),0,.030)                                 # barely there under the teaser
    put(b,fade(music(bs-te+1.6),.05,2.2),te,.26); put(b,kick(),te,.5); put(b,whoosh(),te-.45,.22)
    for c in sorted({l["clip"] for l in P["lines"]})[1:]: put(b,whoosh(.6),c-.3,.07)
    for v in P["ov"]:
        if v["comp"]=="Question": put(b,pluck(76,.9),v["o"]/25+.1,.030); put(b,pluck(83,.9),v["o"]/25+.2,.022)
        if v["comp"]=="Subs": [put(b,pluck(m,.7),v["o"]/25+t,.030) for m,t in ((79,1.5),(84,3.0),(88,4.5))]
    put(b,fade(music(end-be+1.2),1.4,2.5),be-1.2,.22)
    return b
if __name__=="__main__":
    vo=master(); 
    if len(sys.argv)>1:
        for s in sys.argv[1:]:
            a,d=map(float,s.split("+")); y=vo[int(a*SR):int((a+d)*SR)]; subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-",f"{D}/v_{int(a)}.wav"],input=y.tobytes(),check=True)
            for nm in("raw","dn"): subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a),"-t",str(d),"-i",f"{D}/{nm}.flac",f"{D}/{nm}_{int(a)}.wav"],check=True)
    b=build(vo).astype(np.float32); del vo; import re
    F=["ffmpeg","-hide_banner","-nostats","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-"]; pre="volume=8dB,acompressor=threshold=-10dB:ratio=3:attack=3:release=90:knee=4:detection=peak,"
    lim="alimiter=limit=0.75:attack=4:release=70:level=false"
    I=float(re.findall(r"I:\s+(-?[\d.]+) LUFS",subprocess.run(F+["-af",pre+lim+",ebur128","-f","null","-"],input=b.tobytes(),capture_output=True).stderr.decode())[-1]); print("before trim",I)
    subprocess.run(F+["-af",f"{pre}volume={-14-I:.2f}dB,{lim}","-c:a","flac","-sample_fmt","s32",f"{D}/master.flac"],input=b.tobytes(),capture_output=True,check=True)
