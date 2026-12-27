"""The whole edit as data: shots, overlays, chapters. Times m = microphone seconds, o = output frames (25 fps)."""
import json, os
FPS=25
W=[w for w in json.load(open("scribe_1256.json"))["words"] if w["type"]=="word"]
CLK={1:(110.27131,2.32004e-05),2:(-5.49998,3.22614e-05)}          # mic = cam*(1+b)+a
camt=lambda c,m:(m-CLK[c][0])/(1+CLK[c][1])
# ---- teaser: clip, camera, zoom, lines (text, mic time, accent)
TEASER=[
 (1979.25,1983.10,2,1.22,[("Когда мы живём умом,",1979.29,0),("мы не живём.",1980.49,0),("Мы существуем",1981.33,1)]),
 (2483.50,2497.45,1,1.12,[("У меня был такой период:",2483.57,0),("депрессняк",2486.01,1),("и панические атаки",2486.73,1),("Я бегала по шаманам,",2489.07,0),("думала, кто-то проклял",2492.39,0),("Помогите мне,",2495.53,0),("я встать не могу",2496.33,1)]),
 (1383.70,1395.52,2,1.12,[("Почему многие женщины,",1383.81,0),("когда муж опаздывает,",1385.03,0),("начинают накручивать:",1388.45,0),("а где он?",1391.77,1),("с кем он?",1393.11,1),("что он делает?",1394.33,1)]),
 (3714.28,3718.75,1,1.2,[("Я примерно посчитала:",3714.35,0),("больше 150 миллионов",3716.39,1),("ушло",3718.11,0)]),
 (3730.05,3734.85,2,1.24,[("Мне даже говорили:",3730.13,0),("«Сколько можно учиться!",3731.05,0),("Она как отлетевшая,",3732.35,0),("сумасшедшая»",3733.47,1)]),
 (3303.05,3305.95,1,1.24,[("Чтобы душа руководила,",3303.17,0),("ум нужно сломать",3304.55,1)]),
 (3585.85,3592.40,2,1.15,[("Нужно, чтобы душа управляла,",3586.62,0),("ум исполнял",3589.52,0),("и тело делало",3591.28,1)]),
]
BANNER=7.0; OUTRO=16.0
# ---- body: only three dead silences are tightened, no words are removed
BODY=[(145.36,859.55),(863.05,2528.60),(2530.95,3314.45),(3316.45,3987.30)]
Q=[ # question start, end, text, chapter title
 (155.70,159.70,"Почему ум всё время додумывает то, чего не было?","Почему ум додумывает то, чего не было"),
 (312.40,316.46,"Если ум нас защищает, почему от этой защиты так тяжело?","Почему от защиты ума так тяжело"),
 (471.04,474.54,"Как отличить интуицию от страха?","Как отличить интуицию от страха"),
 (853.00,858.95,"Как предпринимателям отличить интуицию от страха?","Интуиция и страх у предпринимателей"),
 (1107.10,1121.00,"Как предпринимателю выйти из страха в новое состояние?","Как выйти из страха в новое состояние"),
 (1265.40,1271.23,"Почему человек всё понимает, но возвращается к тому, что его разрушает?","Почему мы возвращаемся к тому, что разрушает"),
 (1369.60,1373.60,"Чем любовь отличается от эмоциональной зависимости?","Любовь или эмоциональная зависимость"),
 (1446.55,1452.47,"Почему желания не исполняются, хотя человек очень старается?","Почему желания не исполняются"),
 (1677.20,1682.71,"Как помочь ребёнку захотеть учиться?","Как помочь ребёнку захотеть учиться"),
 (1970.10,1978.59,"Как воспитывать ребёнка, если родители не умеют слышать?","Если родители не умеют слышать ребёнка"),
 (2153.20,2158.33,"Откуда у современной женщины столько раздражения и агрессии?","Откуда у женщины раздражение и агрессия"),
 (2523.00,2528.07,"Как мужчине и женщине учитывать свою природу и не ломать себя?","Мужчина и женщина: как не ломать себя"),
 (2699.80,2708.68,"Раньше терпели, сейчас сразу разводятся. Насколько это правильно?","Терпеть или разводиться"),
 (3011.00,3014.51,"Как понять, кто сейчас говорит: ум или душа?","Кто говорит: ум или душа"),
 (3169.00,3172.35,"Что значит выйти из ума, не теряя здравомыслия?","Что значит «выйти из ума»"),
 (3294.75,3300.39,"Как сделать так, чтобы душа руководила, ум исполнял, а тело двигалось?","Душа руководит, ум исполняет, тело делает"),
 (3664.50,3671.32,"Кому и чем поможет интенсив?","Кому поможет интенсив"),
]
INSERTS=[("senses",182.55,198.60),("cage",285.95,301.95),("voices",478.35,494.10),("road",1281.85,1309.00),("flow",3549.70,3573.95),("triad",3585.80,3610.20)]
SMALL=[("name",163.6,8.0),("subs",334.5,8.5),("subs",1822.0,8.5),("name",2009.0,8.0),("subs",2960.0,8.5),("whats",3674.0,10.0),("whats",3888.9,9.0),("whats",3972.2,15.1)]

f=lambda s:int(round(s*FPS))
shots=[]; ov=[]; o=0
def add(cam,m,n,z0,z1=None,lay="full",kind="body"):
    global o; shots.append(dict(o=o,n=n,cam=cam,m=round(m,4),f=round(camt(cam,m)*FPS),z0=z0,z1=z1 or z0,lay=lay,kind=kind)); o+=n
lines=[]
for a,b,c,z,L in TEASER:
    base=o; n=f(b-a); add(c,a,n,z,z*1.06,kind="teaser")
    for i,(t,m,acc) in enumerate(L): lines.append(dict(t=t,acc=acc,a=round(base/FPS+m-a,3),b=round((base+n)/FPS if i==len(L)-1 else base/FPS+L[i+1][1]-a,3),clip=base/FPS))
TE=o; ov.append(dict(id="teaser",comp="Teaser",o=0,n=TE))
BO=o; o+=f(BANNER); BS=o                                    # body starts here
def m2o(m):
    acc=BS
    for a,b in BODY:
        if m<b: return acc+f(max(m,a)-a)
        acc+=f(b-a)
    return acc
# ---- camera plan: cuts only between sentences, mostly on words that open a new thought
OPEN=("смотрите","но","поэтому","например","потом","один","вот","а","если","когда","почему","я","у","допустим","значит","опять","это","просто","знаете")
cand=[]
for p,q in zip(W,W[1:]):
    gap=q["start"]-p["end"]
    end=p["text"][-1] in ".?!"
    if (end and gap>=.08) or (p["text"][-1]=="," and gap>=.35):
        s=min(gap,1.2)-(0 if end and gap>=.2 else .8)+(.7 if q["text"].lower().strip('",.')in OPEN[:7] else .3 if q["text"].lower().strip('",.') in OPEN else 0)
        cand.append((q["start"]-min(.14,gap/2),s))
blocked=[(a,b) for _,a,b in INSERTS]
LEN=[15,10,19,12,24,9,17,13]; FR={2:[1.0,1.17,1.0,1.08],1:[1.12,1.0,1.18]}; k=0; cnt={1:0,2:0}; cam=1
for a,b in BODY:
    force=[(x,"q") for x in [q[0]-.12 for q in Q] if a+3<x<b]+[(i[1],"in") for i in INSERTS if a<i[1]<b]+[(i[2],"out") for i in INSERTS if a<i[2]<b]
    force=sorted(force); t=a; kind="start"; base=o
    while t<b-.01:
        lay="full"
        if kind=="in":
            cam=3-cam; e=next(i for i in INSERTS if abs(i[1]-t)<.01)[2]; z=1.0; lay=next(i[0] for i in INSERTS if abs(i[1]-t)<.01); nk="out"
        else:
            cam=3-cam
            z=FR[cam][cnt[cam]%len(FR[cam])]; cnt[cam]+=1
            T=LEN[k%len(LEN)]; k+=1
            q=next((q for q in Q if abs(q[0]-.12-t)<.01),None)
            lo=(q[1]+.1-t) if q else .62*T; hi=(q[1]+2.0-t) if q else 1.5*T
            nf,nk=next(((x,y) for x,y in force if x>t+.01),(b,"end"))
            opts=[c for c in cand if t+lo<=c[0]<=t+hi and c[0]<nf-(4 if nk!="end" else 3)]
            if not opts and nf-t>hi: opts=[c for c in cand if t+lo*.6<=c[0]<=t+hi*1.6 and c[0]<nf-3]
            if opts and nf-t>hi*.9: e,_=max(opts,key=lambda c:c[1]-(0 if q else abs(c[0]-t-T)/T)); nk="cut"
            elif opts and q: e=opts[0][0]; nk="cut"
            else: e=nf
        n=base+f(e-a)-o; add(cam,a+(o-base)/FPS,n,z,lay=lay); t=e; kind=nk
BE=o; o+=f(OUTRO); N=o
# a cut to the same camera with the same framing would look like a glitch
for x,y in zip(shots,shots[1:]):
    if x["kind"]==y["kind"]=="body" and x["cam"]==y["cam"] and x["lay"]==y["lay"]=="full" and abs(x["z0"]-y["z0"])<.1: y["z0"]=y["z1"]=1.18 if x["z0"]<1.08 else 1.0
ov.append(dict(id="banner",comp="Banner",o=BO,n=BS-BO))
for i,(a,b,t,_) in enumerate(Q):
    s=m2o(a)+2; nxt=[m2o(x[1]) for x in INSERTS if x[1]>a]; e=max(m2o(b)+f(1.6),s+f(6)); e=min([e]+[x-6 for x in nxt]); ov.append(dict(id=f"q{i+1:02d}",comp="Question",o=s,n=e-s,text=t))
for n_,a,b in INSERTS: ov.append(dict(id="in_"+n_,comp="Insert",o=m2o(a),n=m2o(b)-m2o(a),name=n_,m0=a))
for i,(n_,a,d) in enumerate(SMALL): ov.append(dict(id=f"{n_}{i}",comp={"name":"Name","subs":"Subs","whats":"Whats"}[n_],o=m2o(a),n=min(f(d),BE-m2o(a))))
ov.append(dict(id="outro",comp="Outro",o=BE,n=N-BE))
ov.sort(key=lambda x:x["o"])
for x,y in zip(ov,ov[1:]): assert x["o"]+x["n"]<=y["o"],(x,y)
assert sum(s["n"] for s in shots)+(BS-BO)+(N-BE)==N and all(s["n"]>12 for s in shots)
# ---- parallel jobs: boundaries on cuts that no overlay crosses
JOBS=int(os.environ.get("JOBS","16")); free=[s["o"] for s in shots if not any(v["o"]<s["o"]<v["o"]+v["n"] for v in ov)]+[BO,BE]
cuts=[0]+sorted({min(free,key=lambda x:abs(x-N*i/JOBS)) for i in range(1,JOBS)})+[N]; cuts=sorted(set(cuts)|{min(free,key=lambda x:abs(x-c)) for c in (88400,93100,95200)})   # small pieces near the end, so late changes stay cheap
chunks=[[a,b] for a,b in zip(cuts,cuts[1:])]
def stamp(o): s=o//FPS; return f"{s//3600}:{s//60%60:02d}:{s%60:02d}" if N/FPS>=3600 else f"{s//60:02d}:{s%60:02d}"
ch=[(0,"Самые сильные моменты"),(BS,"Ум, душа и тело: о чём подкаст")]+[(m2o(q[0]-.12),q[3]) for q in Q]+[(m2o(3869.40),"Приглашение на интенсив")]
open("chapters.txt","w").write("\n".join(f"{stamp(a)} {t}" for a,t in ch)+"\n")
os.makedirs("src",exist_ok=True)
json.dump(dict(fps=FPS,frames=N,banner=[BO,BS],body=[BS,BE],bodym=BODY,teaser=[[a,b] for a,b,*_ in TEASER],lines=lines,shots=shots,ov=ov,chunks=chunks),open("src/plan.json","w"),ensure_ascii=False,indent=0)
if __name__=="__main__":
    B=[s for s in shots if s["kind"]=="body"]; L=sorted(s["n"]/FPS for s in B)
    print("total",stamp(N),"teaser",TE/FPS,"body shots",len(B),"len min/med/max",L[0],L[len(L)//2],L[-1],"cam1 share",round(sum(s["n"] for s in B if s["cam"]==1)/sum(s["n"] for s in B),2))
    print("chunks",len(chunks),[b-a for a,b in chunks]); print("overlay frames",sum(v["n"] for v in ov)); print(open("chapters.txt").read())
    print([ (s["cam"],s["z0"],round(s["n"]/25,1),s["lay"][:2]) for s in B[:26]])
    same=sum(x["cam"]==y["cam"] for x,y in zip(B,B[1:])); print("same-camera neighbours",same)
