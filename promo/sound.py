"""Voice + music for the sales video. usage: sound.py ru|kk <folder with dn.flac raw.flac>"""
import sys, os, json, re, subprocess, numpy as np
L,D=sys.argv[1],sys.argv[2]; os.environ["WORK"]=D; sys.path.insert(0,".."); import voice as V
SR=V.SR; P=json.load(open(f"src/plan_{L}.json")); F=SR//25; N=P["frames"]*F
b=np.zeros((N,2)); k=int(.014*SR); ramp=np.sin(np.linspace(0,np.pi/2,k)); act=np.zeros(P["frames"]+1)
sh=[s for s in P["shots"] if s["cam"]]; i=0; lv=[]; PAD=1.0
while i<len(sh):
    j=i
    while j+1<len(sh) and sh[j+1]["o"]==sh[j]["o"]+sh[j]["n"] and abs(sh[j]["m"]+sh[j]["n"]/25-sh[j+1]["m"])<.03: j+=1
    n=sum(s["n"] for s in sh[i:j+1])*F; m=sh[i]["m"]
    dn=V.rd(f"{D}/dn.flac",m-PAD,n/SR+2*PAD); raw=V.rd(f"{D}/raw.flac",m-PAD,n/SR+2*PAD); q=min(len(dn),len(raw)); x=dn[:q]*.93+raw[:q]*.07
    s=dn[int(PAD*SR):int(PAD*SR)+n]; h=s[:len(s)//480*480].reshape(-1,480); r=np.sqrt((h**2).mean(1)+1e-12); r=r[r>np.percentile(r,90)*.12]; g=float(np.clip(-21-20*np.log10(np.sqrt((r**2).mean())),-8,14)); g=float(np.clip(g,-5.5,-1.5)); lv.append(round(g,1))
    x=V.filt(x*10**(g/20),V.CHAIN)[int(PAD*SR):int(PAD*SR)+n].astype(float); x[:k]*=ramp; x[-k:]*=ramp[::-1]
    a=sh[i]["o"]*F; b[a:a+len(x)]+=x[:,None]; act[sh[i]["o"]:sh[i]["o"]+n//F]=1; i=j+1
print("gains",lv)
T=P["frames"]/25; mu=V.music(T+.5)[:N]; bt=[x for x in P["beats"] if x["k"] in("title","end")]
g=np.where(act[:-1]>0,.036,.24); w=np.hanning(23); g=np.convolve(np.pad(g,11,mode="edge"),w/w.sum(),"valid"); g=np.interp(np.arange(N)/F,np.arange(len(g))+.5,g)
mu=V.fade(mu,.8,2.6); b+=mu*g[:,None]
t=bt[0]; V.put(b,V.kick(),t["a"]/25,.5); V.put(b,V.whoosh(),t["a"]/25-.45,.2); V.put(b,V.whoosh(.8),bt[1]["a"]/25-.4,.16)
for x in P["beats"]:
    if x["k"] not in("title","end"):
        V.put(b,V.whoosh(.6),x["a"]/25-.2,.05)
        for j,e in enumerate(x["ev"]): V.put(b,V.pluck((76,79,83,88,91)[j%5],.8),e-.05,.020)
b=b.astype(np.float32); C=["ffmpeg","-hide_banner","-nostats","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-"]; pre="volume=8dB,acompressor=threshold=-10dB:ratio=3:attack=3:release=90:knee=4:detection=peak,"; lim="alimiter=limit=0.75:attack=4:release=70:level=false"
I=float(re.findall(r"I:\s+(-?[\d.]+) LUFS",subprocess.run(C+["-af",pre+lim+",ebur128","-f","null","-"],input=b.tobytes(),capture_output=True).stderr.decode())[-1])
subprocess.run(C+["-af",f"{pre}volume={-14-I:.2f}dB,{lim}","-c:a","flac","-sample_fmt","s16",f"sound_{L}.flac"],input=b.tobytes(),capture_output=True,check=True); print(L,"before trim",I)
