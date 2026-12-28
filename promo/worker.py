"""One piece of the sales video: camera frames from the disk, retouch, framing, colour, graphics on top. usage: worker.py ru a b out.mp4 [step]"""
import json, subprocess, sys, os, time, urllib.request, urllib.parse as up, numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor
import face_retouch as FR
L=sys.argv[1]; A,B=int(sys.argv[2]),int(sys.argv[3]); OUT=sys.argv[4]; P=json.load(open(f"src/plan_{L}.json")); W,H=1920,1080; SZ=W*H*3
sys.path.insert(0,".."); from lib import KEY; CAM={"ru":{1:"/1/C0001.MP4",2:"/2/C0019.MP4"},"kk":{1:"/1/C0002.MP4",2:"/2/C0020.MP4"}}[L]
SHINE,LINES=(.70,.70) if L=="ru" else (.58,.52); BLOOM=.11 if L=="ru" else .05; HEAD={"ru":{1:(816,300),2:(848,285)},"kk":{1:(890,350),2:(950,310)}}[L]; cv2.setNumThreads(1)
NET=["-reconnect","1","-reconnect_streamed","1","-reconnect_on_network_error","1","-reconnect_delay_max","20"]
X264=["-preset","medium","-profile:v","high","-crf","16","-maxrate","20M","-bufsize","30M","-g","50","-bf","2","-pix_fmt","yuv420p"]; COL=["-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709"]
def href(p): return json.load(urllib.request.urlopen("https://cloud-api.yandex.net/v1/disk/public/resources/download?"+up.urlencode({"public_key":KEY,"path":p}),timeout=60))["href"]
def matrix(cam,z,lay):
    fx,fy=HEAD[cam]
    if lay!="full": return np.float32([[1,0,480-fx],[0,1,0]])
    x=np.clip(fx-(.47*W)/z,0,W-W/z); y=np.clip(fy-(fy/H+.03*(z-1)*4)*H/z,0,H-H/z); return np.float32([[z,0,-x*z],[0,z,-y*z]])
def opendec(cam,f,n):
    for k in range(5):
        try: return subprocess.Popen(["ffmpeg","-v","error",*NET,"-ss",f"{max(f/25-.02,0):.3f}","-i",href(CAM[cam]),"-an","-frames:v",str(n),"-vf","scale=in_color_matrix=bt709:in_range=auto","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE,bufsize=SZ*2)
        except Exception as e: print("retry",type(e).__name__,flush=True); time.sleep(5*(k+1))
    raise SystemExit("source not reachable")
def frames(s,a,n):
    got=0; tries=0; p=opendec(s["cam"],s["f"]+a,n)
    while got<n:
        buf=p.stdout.read(SZ)
        if len(buf)<SZ:
            p.kill(); tries+=1; assert tries<8,"source broke"; time.sleep(3); p=opendec(s["cam"],s["f"]+a+got,n-got); continue
        got+=1; yield np.frombuffer(buf,np.uint8).reshape(H,W,3)
    p.stdout.close(); p.wait()
def finish(img,pts,M):
    if pts is not None: img=FR.retouch(img,pts,shine=SHINE,lines=LINES)
    if not (M[0,0]==1 and M[0,2]==0 and M[1,2]==0): img=cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_CUBIC if M[0,0]!=1 else cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)
    return img.tobytes()
def encoder(cam,n,part,o):
    base=(f"[0:v]format=gbrp,lut3d=look{cam}.cube,split[a][b];[b]scale=480:-2,gblur=sigma=9,scale=1920:1080:flags=bilinear[g];[a][g]blend=all_mode=screen:all_opacity={BLOOM},vignette=PI/6.5[v0]" if cam else "[0:v]format=gbrp[v0]")
    g=base+";[1:v]setpts=PTS-STARTPTS[o];[v0][o]overlay=format=rgb:eof_action=repeat,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[out]"
    return subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r","25","-i","-","-ss",f"{(o-A)/25:.3f}","-i","ov.mov","-filter_complex",g,"-map","[out]","-frames:v",str(n),"-c:v","libx264",*X264,*COL,part],stdin=subprocess.PIPE)
parts=[]; t0=time.time(); done=nof=0; pool=ThreadPoolExecutor(3); os.makedirs("p",exist_ok=True)
for x in P["shots"]:
    a,b=max(x["o"],A),min(x["o"]+x["n"],B)
    if a>=b: continue
    n=b-a; d=a-x["o"]; part=f"p/{a:06d}.mp4"; parts.append(part); enc=encoder(x["cam"],n,part,a)
    if not x["cam"]:
        z=bytes(SZ)
        for _ in range(n): enc.stdin.write(z)
    else:
        det=FR.tracker(); last=None; miss=0; Q=[]
        for j,img in enumerate(frames(x,d,n)):
            fx,fy=HEAD[x["cam"]]; X0=max(fx-420,0); p=FR.landmarks(det,img[0:760,X0:X0+840],j*40)
            if p is None: nof+=1; miss+=1; p=last if miss<=8 else None
            else: p=p+np.float32([X0,0]); miss=0; last=p
            z=x["z0"]+(x["z1"]-x["z0"])*((j+d)/max(x["n"]-1,1)); Q.append(pool.submit(finish,img,p,matrix(x["cam"],z,x["lay"])))
            while len(Q)>6 or (Q and Q[0].done()): enc.stdin.write(Q.pop(0).result())
        for q in Q: enc.stdin.write(q.result())
        det.close()
    enc.stdin.close(); assert enc.wait()==0,part; done+=n; print(f"{done}/{B-A} frames, {done/(time.time()-t0):.1f} fps, no face {nof}",flush=True)
open("l.txt","w").write("".join(f"file '{p}'\n" for p in parts)); subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i","l.txt","-c","copy",OUT],check=True)
c=int(subprocess.run(["ffprobe","-v","error","-count_packets","-show_entries","stream=nb_read_packets","-of","csv=p=0",OUT],capture_output=True,text=True).stdout.strip().strip(",")); print("FRAMES",c,"expected",B-A); assert c==B-A
