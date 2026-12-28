"""Sales video about the intensive, as data. m = microphone seconds, o = output frames (25 fps). usage: plan.py ru|kk"""
import json, sys, re, difflib
FPS=25; L=sys.argv[1]; W=json.load(open(f"words_{L}.json"))
CLK={"ru":{1:(110.27131,2.32004e-05),2:(-5.49998,3.22614e-05)},"kk":{1:(-3.47358,2.49056e-05),2:(-13.92381,3.37098e-05)}}[L]
camt=lambda c,m:(m-CLK[c][0])/(1+CLK[c][1]); f=lambda s:int(round(s*FPS))
TITLE,END=4.6,16.0
# block: segments (from, to, camera, zoom), captions ("/" new line, *accent*), look, picture on the right
B={"ru":[
 dict(s=[(1979.17,1983.05,2,1.22)],t="Когда мы живём умом, / мы не живём. / Мы *существуем*",big=1),
 dict(card="title"),
 dict(s=[(3672.05,3679.10,2,1.0)]),
 dict(s=[(3679.42,3684.95,1,1.0),(3690.80,3691.12,1,1.0),(3691.48,3697.62,1,1.0)],pic="list",ev=[3681.16,3691.56,3695.72]),
 dict(s=[(3697.62,3700.30,2,1.17)]),
 dict(s=[(3705.42,3708.45,1,1.0),(3708.80,3711.72,1,1.0)],pic="mind",ev=[3705.50,3707.0,3709.67,3711.15]),
 dict(s=[(3711.72,3720.93,2,1.0)],pic="nums",ev=[3712.75,3716.39,3719.43]),
 dict(s=[(3753.50,3755.95,1,1.12),(3756.03,3759.45,2,1.17)]),
 dict(s=[(3907.00,3909.05,1,1.0),(3909.70,3911.35,1,1.0),(3917.90,3924.05,1,1.0)],pic="cage",ev=[3907.1,3909.8,3918.2,3918.9,3921.1]),
 dict(s=[(3926.72,3933.98,2,1.0)],pic="wave",ev=[3927.0,3929.87,3931.41]),
 dict(s=[(3937.75,3940.75,1,1.0),(3941.42,3947.05,1,1.0)],pic="triad",ev=[3938.7,3943.3,3945.5]),
 dict(s=[(3961.27,3964.12,2,1.17),(3964.14,3966.95,1,1.12)]),
 dict(s=[(3968.12,3971.80,2,1.0),(3972.08,3975.02,2,1.0),(3980.76,3982.25,2,1.0)],pic="road",ev=[3968.3,3970.6,3973.4,3980.99]),
 dict(s=[(3878.66,3882.80,1,1.12),(3887.20,3889.15,2,1.0)]),
 dict(s=[(3889.33,3890.85,2,1.24),(3982.38,3984.10,1,1.18)],t="Сделайте *шаг*. / Приходите на *интенсив*",big=1),
 dict(card="end")],
"kk":[
 dict(s=[(1033.87,1039.12,2,1.20)],t="Кейбір жағдайы бар, / мүмкіндігі бар адамдар / қанша ақшасы болса да, / *бақытты сезінбейді*",big=1),
 dict(card="title"),
 dict(s=[(1870.95,1872.72,2,1.0),(1874.09,1875.05,2,1.0)]),
 dict(s=[(1878.03,1885.85,1,1.0),(1885.92,1891.98,1,1.0)],pic="list",ev=[1879.07,1882.43,1886.51,1890.65]),
 dict(s=[(1896.47,1898.01,2,1.0),(1899.57,1901.85,2,1.0)],pic="trap",ev=[1896.6,1897.4,1900.73]),
 dict(s=[(1902.10,1907.30,1,1.0),(1907.45,1909.35,1,1.0)],pic="start",ev=[1903.25,1905.91,1907.83]),
 dict(s=[(1916.42,1919.80,2,1.0),(1920.90,1921.72,2,1.0),(1926.40,1929.40,2,1.0)],pic="mind",ev=[1916.45,1916.5,1917.9,1928.0]),
 dict(s=[(1945.97,1949.15,1,1.0),(1952.74,1954.05,1,1.0),(1954.53,1956.35,1,1.0)],pic="swing",ev=[1946.0,1947.91,1952.81,1955.2]),
 dict(s=[(1956.90,1959.15,2,1.17),(1967.00,1969.10,2,1.17)]),
 dict(s=[(2117.53,2119.35,1,1.0),(2120.53,2123.50,1,1.0)],pic="cage",ev=[2117.6,2118.2,2118.9,2120.7,2121.55]),
 dict(s=[(2412.45,2414.75,2,1.0),(2415.65,2417.60,2,1.0)]),
 dict(s=[(2417.90,2420.45,1,1.0),(2421.20,2422.88,1,1.0)],pic="date",ev=[2417.96,2419.34,2421.98]),
 dict(s=[(2422.90,2423.73,2,1.0),(2427.53,2436.95,2,1.0)],pic="knot",ev=[2427.9,2429.6,2430.94,2432.06,2433.98,2435.2]),
 dict(s=[(2456.90,2461.00,1,1.12),(2466.18,2467.10,1,1.12)]),
 dict(s=[(2467.22,2468.92,2,1.0),(2470.19,2474.84,2,1.0)],pic="areas",ev=[2467.94,2470.68,2473.7]),
 dict(s=[(2474.84,2479.18,1,1.0),(2479.42,2483.62,2,1.17)]),
 dict(s=[(2486.48,2487.72,1,1.18),(2487.72,2490.45,2,1.24)],t="Сіздерді *шақырамын*. / Шын жүректен осы білімді / беруге *дайынмын*",big=1),
 dict(card="end")]}[L]
nz=lambda s:re.sub(r"[^\w]","",s.lower().replace("ё","е"))
shots=[];caps=[];beats=[];cuts=[];o=0
for bi,b in enumerate(B):
    if "card" in b:
        n=f(TITLE if b["card"]=="title" else END); beats.append(dict(k=b["card"],a=o,b=o+n)); shots.append(dict(o=o,n=n,cam=0)); o+=n; continue
    o0=o; src=[]; segm=[]
    for a,e,cam,z in b["s"]:
        n=f(e-a); ws=[w for w in W if a-.04<=w["s"]<e-.05]; src+=[(nz(w["t"]),(o+(w["s"]-a)*FPS)/FPS) for w in ws]; segm.append((a,e,o))
        cont=shots and shots[-1].get("bi")==bi and shots[-1]["cam"]==cam and shots[-1]["z0"]==z
        zz=round(z*(1.03 if not b.get("pic") else 1),4)
        shots.append(dict(o=o,n=n,cam=cam,m=round(a,3),f=round(camt(cam,a)*FPS),z0=z,z1=zz,lay="right" if b.get("pic") else "full",bi=bi)); cuts.append(o); o+=n
    # push-in runs through the whole block for one camera, so a tightened pause does not look like a restart
    m2o=lambda m:next(oo+(m-a)*FPS for a,e,oo in segm if a-.05<=m<=e)
    if b.get("t"):
        lines=[x.strip().split() for x in b["t"].split(" / ")]; tok=[(li,w) for li,l in enumerate(lines) for w in l]
        A=[nz(w) for _,w in tok]; S=[x[0] for x in src]; T=[None]*len(A)
        for i,j,k in difflib.SequenceMatcher(None,A,S,autojunk=False).get_matching_blocks():
            for q in range(k): T[i+q]=src[j+q][1]
        miss=[A[i] for i in range(len(A)) if T[i] is None]
        kn=[i for i in range(len(A)) if T[i] is not None]
        for i in range(len(A)):
            if T[i] is None:
                p=max([k for k in kn if k<i],default=None); q=min([k for k in kn if k>i],default=None)
                T[i]=o0/FPS+.08+(T[q]-o0/FPS-.08)*i/q if p is None else T[p]+.3*(i-p) if q is None else T[p]+(T[q]-T[p])*(i-p)/(q-p)
        if miss: print("not matched:",miss)
        out=[[] for _ in lines]; acc=0
        for (li,w),t in zip(tok,T):
            st=w.startswith("*"); 
            if st: acc=1
            en="*" in w[1:]; out[li].append(dict(w=w.replace("*",""),t=round(t,3),c=acc)); 
            if en: acc=0
        for i,l in enumerate(out): caps.append(dict(a=round(max(l[0]["t"]-.06,o0/FPS),3),b=round(out[i+1][0]["t"]-.06 if i+1<len(out) else o/FPS,3),big=b.get("big",0),pic=1 if b.get("pic") else 0,w=l))
    if b.get("pic"): beats.append(dict(k=b["pic"],a=o0,b=o,ev=[round(m2o(m)/FPS,3) for m in b["ev"]]))
    if b.get("name"): beats.append(dict(k="name",a=o0+10,b=o0+10+f(5.6 if L=="ru" else 2.0)))
N=o
# same camera and framing back to back inside a block: alternate the framing a little (never while a picture is on)
for x,y in zip(shots,shots[1:]):
    if x["cam"] and y["cam"]==x["cam"] and x["lay"]==y["lay"]=="full" and abs(x["z1"]-y["z0"])<.09: y["z0"]=round(y["z0"]+(.13 if y["z0"]<1.15 else -.13),3); y["z1"]=round(y["z0"]*1.045,4)
free=[s["o"] for s in shots]; J=5; cs=sorted({0,N}|{min(free,key=lambda x:abs(x-N*i/J)) for i in range(1,J)})
json.dump(dict(lang=L,fps=FPS,frames=N,shots=shots,caps=caps,beats=beats,cuts=cuts,chunks=[[a,b] for a,b in zip(cs,cs[1:])]),open(f"src/plan_{L}.json","w"),ensure_ascii=False,indent=0)
if __name__=="__main__":
    print(L,"seconds",N/FPS,"chunks",[b-a for a,b in zip(cs,cs[1:])]); 
    for c in caps: print(f"{c['a']:7.2f}-{c['b']:7.2f} {c['b']-c['a']:.2f}", " ".join(w["w"] for w in c["w"]))
