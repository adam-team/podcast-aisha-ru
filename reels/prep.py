"""prep.py <reel>: both cameras -> matte skin, grade, one square plate 1620x1620 around the speaker (plate.mp4 / plate.mov with alpha) + faces.json"""
import json, os, subprocess, sys, time, numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor
sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.getcwd()]
import face2 as FR
from lib import href, NET, CAM1, CAM2
rid=sys.argv[1]; OUT=sys.argv[2]; P=json.load(open(f"reels/plans/{rid}.json")); CUT=P["st"]=="kollazh"; W,H=1920,1080; SZ=W*H*3; S=1.5; CLEAN=P["st"]=="chisto"; PX=1920 if CLEAN else 1620; cv2.setNumThreads(1)
X0={1:276,2:308}; PH=990 if CUT else 1620; URL={}
def url(c):
    for k in range(5):
        try: return URL.setdefault(c,href(CAM1 if c==1 else CAM2))
        except Exception as e: print("href retry",e,flush=True); time.sleep(4*(k+1))
    raise SystemExit("source not reachable")
def fetch(s):
    for k in range(6):
        q=subprocess.run(["ffmpeg","-v","error",*NET,"-ss",f"{max(s['f']/25-.02,0):.3f}","-i",url(s["cam"]),"-an","-frames:v",str(s["n"]),"-vf",f"crop=1080:1080:{X0[s['cam']]}:0,scale=in_color_matrix=bt709:in_range=auto","-pix_fmt","rgb24","-c:v","ffv1","-y",f"s{s['o']}.mkv"])
        n=subprocess.run(["ffprobe","-v","error","-count_packets","-show_entries","stream=nb_read_packets","-of","csv=p=0",f"s{s['o']}.mkv"],capture_output=True,text=True).stdout.strip().strip(",")
        if q.returncode==0 and n==str(s["n"]): return
        print("fetch retry",s["o"],n,flush=True); URL.pop(s["cam"],None); time.sleep(4)
    raise SystemExit("fetch failed")
if CUT:
    import onnxruntime as ort; model=ort.InferenceSession("rvm.onnx",providers=["CPUExecutionProvider"])
def up(img):
    if CLEAN: a=cv2.resize(img,(1920,1920),interpolation=cv2.INTER_LANCZOS4); return cv2.addWeighted(a,1.32,cv2.GaussianBlur(a,(0,0),1.9),-.32,0)
    a=cv2.resize(img[:int(PH/S)],None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4); return cv2.addWeighted(a,1.38,cv2.GaussianBlur(a,(0,0),2.0),-.38,0)
def finish(img,p,k,tone,alpha):
    if p is not None: img=FR.retouch(img,p,shine=.55 if CLEAN else .70,lines=.38 if CLEAN else .62,k=k,tone=[tone] if tone is not None else None)
    a=up(img)
    if alpha is None: return a.tobytes()
    m=cv2.resize(alpha[:int(PH/S)],(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC); m=np.clip((m-.12)/.76,0,1)
    m[m<.02]=0; b=(m>.5).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(b)                 # only the person, no loose specks
    if n>1: big=1+int(np.argmax(st[1:,4])); keep=cv2.dilate((l==big).astype(np.uint8),np.ones((25,25))); m=m*keep
    o=cv2.GaussianBlur(cv2.dilate((m>.5).astype(np.uint8)*255,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(29,29))),(0,0),2.2).astype(np.float32)/255
    c=a.astype(np.float32)*m[...,None]+np.float32([252,250,245])*(1-m[...,None]); out=np.dstack([c,np.maximum(o,m)*255]); return np.clip(out+.5,0,255).astype(np.uint8).tobytes()
ex=ThreadPoolExecutor(3); got=[ex.submit(fetch,s) for s in P["shots"]]; pool=ThreadPoolExecutor(os.cpu_count() or 2); faces=[]; parts=[]; t0=time.time(); done=0; nof=0
for i,s in enumerate(P["shots"]):
    got[i].result(); raw=subprocess.Popen(["ffmpeg","-v","error","-i",f"s{s['o']}.mkv","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE,bufsize=1<<24)
    F=[np.frombuffer(raw.stdout.read(1080*1080*3),np.uint8).reshape(1080,1080,3) for _ in range(s["n"])]; raw.wait(); os.remove(f"s{s['o']}.mkv")
    det=FR.tracker(); pts=[]; last=None; miss=0
    for j,f in enumerate(F):
        p=FR.landmarks(det,f[:760],j*40)
        if p is None: nof+=1; miss+=1; p=last if miss<=6 else None
        else: miss=0; last=p
        pts.append(p)
    det.close(); ok=[p for p in pts if p is not None]
    if ok:
        A=np.array([[p[:,0].min(),p[:,1].min(),p[:,0].max(),p[:,1].max()] for p in ok])*S; med=np.median(A,0); lo=np.percentile(A,3,0); hi=np.percentile(A,97,0)
        faces.append(dict(cx=float((med[0]+med[2])/2),cy=float((med[1]+med[3])/2),w=float(med[2]-med[0]),h=float(med[3]-med[1]),x0=float(lo[0]),y0=float(lo[1]),x1=float(hi[2]),y1=float(hi[3])))
        k=float(np.median([np.ptp(p[:,0]) for p in ok]))/480
        tones=[]; [FR.retouch(F[j],pts[j],k=k,tone=tones) for j in range(0,len(F),max(1,len(F)//8)) if pts[j] is not None]; tone=tones[0] if tones else None
    else: faces.append(faces[-1] if faces else dict(cx=810,cy=450,w=300,h=380,x0=650,y0=260,x1=970,y1=640)); k=.5; tone=None
    al=[None]*len(F)
    if CUT:
        rec=[np.zeros((1,1,1,1),np.float32)]*4; first=True
        for j,f in enumerate(F):
            src=f.transpose(2,0,1)[None].astype(np.float32)/255
            for _ in range(5 if first else 1): _,a,*rec=model.run(None,dict(src=src,r1i=rec[0],r2i=rec[1],r3i=rec[2],r4i=rec[3],downsample_ratio=np.array([.35],np.float32)))
            first=False; al[j]=a[0,0]
    part=f"q{s['o']:06d}."+("mov" if CUT else "mp4"); parts.append(part)
    enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgba" if CUT else "rgb24","-s",f"{PX}x{PX if CLEAN else PH}","-r","25","-i","-","-vf",f"format={'gbrap' if CUT else 'gbrp'},lut3d=look{s['cam']}.cube"+("" if CUT else ",scale=out_color_matrix=bt709:out_range=tv,format=yuv420p")]
        +(["-c:v","prores_ks","-profile:v","4444","-pix_fmt","yuva444p10le","-qscale:v","9","-vendor","apl0"] if CUT else ["-c:v","libx264","-preset","veryfast","-crf","10" if CLEAN else "13","-g","12"])+["-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",part],stdin=subprocess.PIPE)
    Q=[]
    for j,f in enumerate(F):
        Q.append(pool.submit(finish,f,pts[j],k,tone,al[j]))
        while len(Q)>5: enc.stdin.write(Q.pop(0).result())
    for q in Q: enc.stdin.write(q.result())
    enc.stdin.close(); assert enc.wait()==0; done+=len(F); print(f"{done}/{P['talk']} {done/(time.time()-t0):.1f} fps no face {nof}",flush=True)
open("l.txt","w").write("".join(f"file '{p}'\n" for p in parts)); ext="mov" if CUT else "mp4"
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i","l.txt","-c","copy",f"{OUT}/plate.{ext}"],check=True); [os.remove(p) for p in parts]
c=subprocess.run(["ffprobe","-v","error","-count_packets","-show_entries","stream=nb_read_packets","-of","csv=p=0",f"{OUT}/plate.{ext}"],capture_output=True,text=True).stdout.strip().strip(","); assert int(c)==P["talk"],(c,P["talk"])
json.dump(faces,open(f"{OUT}/faces.json","w")); print("PREP",rid,c,"no face",nof)
rng=np.random.default_rng(1); g=np.clip(rng.normal(128,46,(540,540)),0,255).astype(np.uint8); cv2.imwrite(f"{OUT}/noise.png",g)
