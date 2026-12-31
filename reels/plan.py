"""reels.py -> plans/<id>.json : runs of speech, shots, captions, events, banner, ending. fps 25."""
import json, os, re, sys, difflib
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from reels import R, ORDER
from texts import T as TXT
DIFF={}
try:
    import numpy as np; ENV=np.load(f"{HERE}/env.npy")
except Exception: ENV=None
FPS=25; W=[w for w in json.load(open(f"{HERE}/../scribe_1256.json"))["words"] if w["type"]=="word"]
CLK={1:(110.27131,2.32004e-05),2:(-5.49998,3.22614e-05)}; camt=lambda c,m:(m-CLK[c][0])/(1+CLK[c][1])
nz=lambda s:re.sub(r"[^а-яa-z0-9]","",s.lower().replace("ё","е")); ph=lambda s:[t for t in (nz(x) for x in s.replace("-- ","-- ").split()) if t]
def quiet(a,b,prefer,near):
    """a silent 10 ms step between a and b: the silent one closest to 'prefer', else the quietest, leaning to the word ('near')"""
    if b-a<.03: return min(max(prefer,a),b)
    i=range(int(a*100),max(int(b*100),int(a*100)+1)); v=lambda k:int(ENV[max(k-1,0):k+2].max()); s=[k for k in i if v(k)<56]
    # silence must touch the word side without speech in between
    if s: return min(s,key=lambda k:abs(k/100-prefer))/100
    return min(i,key=lambda k:v(k)+abs(k/100-near)*12)/100
def find(seq,p,start=0,prefix=False):
    p=ph(p)
    for i in range(start,len(seq)-len(p)+1):
        if all(seq[i+j]==p[j] or (prefix and seq[i+j].startswith(p[j])) for j in range(len(p))): return i,i+len(p)
    return None
STY=dict(kino=dict(cut=(6.5,11),chars=44,pause=1.3,z=[1.0,1.14,1.05]),zhurnal=dict(cut=(6,10),chars=46,pause=1.0,z=[1.0,1.1]),kinetika=dict(cut=(2.2,4.2),chars=18,pause=.6,z=[1.0,1.32,1.12,1.5]),
  tetrad=dict(cut=(5,9),chars=40,pause=.9,z=[1.0,1.1]),chat=dict(cut=(7,12),chars=52,pause=.9,z=[1.0,1.12]),kollazh=dict(cut=(3.5,6.5),chars=26,pause=.7,z=[1.0,1.16]),chertezh=dict(cut=(5,9),chars=40,pause=.8,z=[1.0,1.12]),chisto=dict(cut=(4.5,8.5),chars=17,pause=1.2,z=[1.17,1.0]),risunok=dict(cut=(4,7),chars=19,pause=.6,z=[1.0,1.14]))
YO={w.replace("ё","е"):w for w in "живём идёт ребёнок ребёнка ребёнку ещё её моё неё своё твоё вернёт вернёшь придёт начнёт начнётся ушёл пришёл подвёл подвёдет серьёзная серьёзно тяжёлое зовёт поймёт даём посмотрим надоест берёшь живёт живёшь тёплые идёшь войдёт бьёт твоём своём моём поймём сядем зажмём придёшь отберут вдохнём чём нём трём объём начнём войдём пойдёт включённая учёные решёт решётку придёт щёлкнет чётко проживёт устаём растёт".split()}
END=10.4; BAN=4.8; warn=[]
def build(r):
    S=STY[r["st"]]; segs=list(r["segs"]); rid=r["id"]
    idx=[]
    for si,(a,b) in enumerate(segs): idx+=[(si,i) for i,w in enumerate(W) if w["start"]>=a-.06 and w["end"]<=b+.06]
    seq=[nz(W[i]["text"]) for _,i in idx]; dead=set()
    for c in r.get("cut",[]):
        f=find(seq,c)
        if not f: warn.append(f"{rid}: cut not found: {c}"); continue
        dead|=set(range(*f)); 
        for e,(x,y) in dict(до=(f[0]-1,f[0]),после=(f[1]-1,f[1])).items():
            if 0<=x and y<len(idx):
                g=W[idx[y][1]]["start"]-W[idx[x][1]]["end"]
                if 0<=g<.07 and idx[y][1]-idx[x][1]==1: warn.append(f"{rid}: tight cut {e} '{c}' gap {g:.2f}")
    keep=[(si,i) for k,(si,i) in enumerate(idx) if k not in dead and not (W[i]["speaker_id"][-1]=="1" and nz(W[i]["text"]) in ("угу","да","ага"))]
    if not r.get("nocta"): ci=[(99,i) for i,w in enumerate(W) if w["start"]>=3982.4 and w["end"]<=3983.8]; keep+=ci
    # ---- runs of continuous sound
    groups=[[keep[0]]]
    for p,q in zip(keep,keep[1:]):
        if q[1]==p[1]+1 and (W[q[1]]["start"]-W[p[1]]["end"]<=S["pause"] or ENV[int(W[p[1]]["end"]*100)+3:int(W[q[1]]["start"]*100)-3].min()>=56): groups[-1].append(q)
        else: groups.append([q])
    runs=[]; o=0; words=[]
    for gi,g in enumerate(groups):
        i0,i1=g[0][1],g[-1][1]; a=W[i0]["start"]; b=W[i1]["end"]; pe=W[i0-1]["end"]; ns=W[i1+1]["start"]
        s=quiet(max(pe,a-.55),a,a-.12,a) if a>pe else a
        tail=.45 if g is groups[-1] else .20
        e=quiet(b,min(ns,b+.60),min(b+tail,ns-.02),b) if ns>b else b
        e=max(e,b); n=max(1,round((e-s)*FPS)); 
        while s+n/FPS>ns-.0 and n>1 and s+(n-1)/FPS>=b: n-=1
        runs.append(dict(o=o,n=n,m=round(s,4)))
        for si,i in g: words.append(dict(w=W[i]["text"],t0=round(o/FPS+W[i]["start"]-s,3),t1=round(o/FPS+W[i]["end"]-s,3),sp=W[i]["speaker_id"][-1],cta=bool(si==99 or (r.get("nocta") and W[i]["start"]>=3982.4)),g=gi,m=W[i]["start"]))
        o+=n
    talk=o
    # ---- captions
    toks=[]; 
    for t in TXT[rid].split():
        toks.append(t)
    if not r.get("nocta"): toks+="Приходите на *интенсив.*".split()
    on=0; cw=[]
    for t in toks:
        a=t.startswith("*") or t[1:2]=="*"; z=t.count("*"); k=1 if (on or z) else 0
        if z%2: on=1-on
        t=t.replace("*","")
        if nz(t): cw.append(dict(w=t,k=k))
        elif cw: cw[-1]["w"]+=" "+t
    A=[nz(w["w"]) for w in words]; B=[nz(w["w"]) for w in cw]; m=difflib.SequenceMatcher(None,A,B,autojunk=False); diff=[]
    for op,i,j,x,y in m.get_opcodes():
        if op!="equal": diff.append((" ".join(w["w"] for w in words[i:j]) or "-")+" => "+(" ".join(w["w"] for w in cw[x:y]) or "-"))
        for q in range(x,y):
            if op=="equal": w=words[i+q-x]; cw[q].update(t0=w["t0"],t1=w["t1"],cta=w["cta"])
            else:
                a0=words[i]["t0"] if i<j else words[i-1]["t1"] if i else 0; b0=words[j-1]["t1"] if i<j else words[min(i,len(words)-1)]["t0"]; t=a0+(b0-a0)*(q-x)/(y-x); cw[q].update(t0=round(t,3),t1=round(t+max(.1,(b0-a0)/(y-x)),3),cta=False)
    DIFF[rid]=diff
    SM=set("в и на с к что не а но у за от до из как то чтобы чтоб если когда ни мы ты он она я их её его по о со же вот это этот для где-то какой-то ещё есть при всё мне —".split())
    M=S["chars"]; n=len(cw); best=[1e9]*(n+1); prev=[0]*(n+1); best[0]=0
    for j in range(1,n+1):
        L=-1
        for i in range(j-1,-1,-1):
            L+=len(cw[i]["w"])+1
            if L>M and i<j-1: break
            if i<j-1 and ((r["st"]=="chisto" and cw[i]["w"][-1] in ",:") or cw[i]["w"].rstrip("»“")[-1] in ".?!" or cw[i]["cta"]!=cw[i+1]["cta"] or cw[i+1]["t0"]-cw[i]["t1"]>1.3): break
            e=cw[j-1]["w"].rstrip("»“"); hard=j==n or e[-1] in ".?!" or cw[j]["cta"]!=cw[j-1]["cta"]; d=cw[j-1]["t1"]-cw[i]["t0"]
            c=best[i]+(1-min(L/M,1))**2*(.4 if hard else 1)+(0 if hard else .12 if e[-1] in ",:…" else .7)+(1.4 if not hard and e.lower().strip("«„") in SM else 0)+(.8 if d<.5 else 0)+(1.2 if not hard and cw[j-1]["k"] and cw[j]["k"] else 0)+.12
            if c<best[j]: best[j]=c; prev[j]=i
    caps=[]; j=n
    while j>0:
        i=prev[j]; ws=cw[i:j]; caps.insert(0,dict(t=ws[0]["t0"],end=ws[-1]["t1"],p=[dict(x=w["w"],t=w["t0"],k=w["k"]) for w in ws],cta=ws[0]["cta"])); j=i
    for c,d in zip(caps,caps[1:]): c["end"]=round(min(d["t"]-.02,c["end"]+.9),3)
    caps[-1]["end"]=talk/FPS
    # ---- anchors
    sq=[nz(w["w"]) for w in words]
    def at(p):
        f=find(sq,p); 
        if not f: warn.append(f"{rid}: anchor not found: {p}"); return None
        return words[f[0]]["t0"]
    ev=[dict(t=t,k=k,v=v) for a,k,v in r["ev"] if (t:=at(a)) is not None]
    for x,y in zip(ev,ev[1:]):
        if y["t"]<x["t"]: warn.append(f"{rid}: events out of order {x} {y}")
    ctat=next((w["t0"] for w in words if w["cta"]),talk/FPS)-.12
    # ---- banner: on a sentence start, clear of full-screen events
    starts=[w["t0"] for i,w in enumerate(words) if i and (words[i-1]["w"][-1] in ".?!," or w["g"]!=words[i-1]["g"]) and not w["cta"]]
    want=at(r.get("ban","") or words[0]["w"]) or talk/FPS*.55; hard=[e["t"] for e in ev if e["k"] in("card","slab","word","say","chart","head","todo","list","check","strike","sc","ph")]
    full=r["st"] in("kino","kinetika","risunok")
    def bad(t): return sum(1 for h in hard if (t-(2.2 if full else 1.4)<h<t+BAN-.1))*3+(5 if t+BAN>ctat-.3 else 0)+(5 if t<6 else 0)+abs(t-want)*.12
    bt=min(starts+[want],key=bad)
    if r["st"]=="chisto": bt=talk/FPS
    elif bad(bt)>=3: warn.append(f"{rid}: banner conflict at {bt:.1f} (len {talk/FPS:.0f})")
    # ---- shots
    shots=[]; cam=1 if "pace" in r else 2; k=0; lo,hi=r.get("pace",S["cut"]); F=round
    bounds=[]
    for ri,q in enumerate(runs):
        ws=[w for w in words if w["g"]==ri]; t=q["o"]/FPS; end=(q["o"]+q["n"])/FPS; pts=[t]
        while end-pts[-1]>hi*1.15:
            t=pts[-1]; c=[(b["t0"]-min(.10,max(b["t0"]-a["t1"],0)/2),(b["t0"]-a["t1"])+(.5 if a["w"][-1] in ".?!" else .25 if a["w"][-1]=="," else 0)) for a,b in zip(ws,ws[1:]) if t+lo<=b["t0"]<=t+hi and end-b["t0"]>lo*.6]
            if not c: break
            pts.append(max(c,key=lambda z:z[1])[0])
        fr=[q["o"]]+[F(p*FPS) for p in pts[1:]]+[q["o"]+q["n"]]
        for a,b in zip(fr,fr[1:]):
            if b>a: bounds.append((a,b,q["m"]+(a-q["o"])/FPS,ri))
    last=None
    for a,b,m,ri in bounds:
        cam=3-cam; z=S["z"][k%len(S["z"])]; k+=1
        shots.append(dict(o=a,n=b-a,cam=cam,m=round(m,4),f=F(camt(cam,m)*FPS),z=z))
    # very short shots: keep the camera of the previous one only when the sound is continuous
    N=talk+F((7.0 if r["st"]=="chisto" else END)*FPS)
    seen=" ".join(p["x"] for c in caps for p in c["p"])
    return dict(id=rid,n=ORDER.index(rid)+1,file=f"{ORDER.index(rid)+1:02d}_{r['file']}",st=r["st"],title=r["title"],fps=FPS,frames=N,talk=talk,runs=runs,shots=shots,caps=caps,ev=ev,ban=[round(bt,3),BAN],cta=round(ctat,3),
        words=[dict(w=w["w"],t0=w["t0"],m=w["m"],sp=w["sp"]) for w in words],text=seen)
if __name__=="__main__":
    os.makedirs(f"{HERE}/plans",exist_ok=True); only=sys.argv[1:]
    for rid in ORDER:
        p=build(R[rid]); json.dump(p,open(f"{HERE}/plans/{rid}.json","w"),ensure_ascii=False,separators=(",",":"))
        if not only or rid in only: print(f"{p['n']:02d} {rid} [{p['st']}] {p['frames']/25:.1f}s talk {p['talk']/25:.1f} shots {len(p['shots'])} min {min(s['n'] for s in p['shots'])} ban {p['ban'][0]:.1f} runs {len(p['runs'])}\n   "+" / ".join(" ".join(("*"+q['x']+"*" if q['k'] else q['x']) for q in c['p']) for c in p["caps"]))
    print("\n".join(warn))
    if not only: print("\n".join(f"{k}: "+" ; ".join(v) for k,v in DIFF.items()))
