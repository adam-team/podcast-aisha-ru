"""One piece of the podcast: read both cameras from the disk, retouch the face, frame, grade, lay graphics on top, encode once."""
import json, subprocess, sys, os, time, numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor
import face_retouch as FR
from lib import href, NET, CAM1, CAM2
A,B=map(int,sys.argv[1].split("-")); OUT=sys.argv[2]; P=json.load(open("src/plan.json")); W,H=1920,1080; SZ=W*H*3
SHINE,LINES=float(os.environ.get("SHINE",".78")),float(os.environ.get("LINES",".72")); cv2.setNumThreads(1)
X264=["-preset",os.environ.get("PRESET","medium"),"-profile:v","high","-b:v","12M","-maxrate","18M","-bufsize","24M","-g","50","-bf","2","-pix_fmt","yuv420p"]
HEAD={1:(816,300),2:(848,285)}
def matrix(cam,z,lay):
    fx,fy=HEAD[cam]
    if lay!="full": return np.float32([[1,0,480-fx],[0,1,0]])                       # she moves left, the picture explains on the right
    x=np.clip(fx-(.455*W)/z,0,W-W/z); y=np.clip(fy-(fy/H+.03*(z-1)*4)*H/z,0,H-H/z); return np.float32([[z,0,-x*z],[0,z,-y*z]])
def opendec(cam,f,n):
    for k in range(4):
        try:
            u=href(CAM1 if cam==1 else CAM2)
            return subprocess.Popen(["ffmpeg","-v","error",*NET,"-ss",f"{max(f/25-.02,0):.3f}","-i",u,"-an","-frames:v",str(n),"-vf","scale=in_color_matrix=bt709:in_range=auto","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE,bufsize=SZ*2)
        except Exception as e: print("retry",e,flush=True); time.sleep(5*(k+1))
    raise SystemExit("source not reachable")
def frames(s,a,n):
    """n frames of a shot; if the connection drops, reopen exactly where it stopped"""
    got=0; tries=0; p=opendec(s["cam"],s["f"]+a,n)
    while got<n:
        buf=p.stdout.read(SZ)
        if len(buf)<SZ:
            p.kill(); tries+=1; assert tries<8,"source broke"; print("reopen",s["o"],got,flush=True); time.sleep(3); p=opendec(s["cam"],s["f"]+a+got,n-got); continue
        got+=1; yield np.frombuffer(buf,np.uint8).reshape(H,W,3)
    p.stdout.close(); p.wait()
def finish(img,pts,M):
    if pts is not None: img=FR.retouch(img,pts,shine=SHINE,lines=LINES)
    if not (M[0,0]==1 and M[0,2]==0 and M[1,2]==0): img=cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_CUBIC if M[0,0]!=1 else cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)
    return img.tobytes()
def encoder(cam,n,part,o):
    ovs=[v for v in P["ov"] if v["o"]<o+n and v["o"]+v["n"]>o]; inp=[]; g=f"[0:v]format=gbrp,lut3d=look{cam}.cube,split[a][b];[b]scale=480:-2,gblur=sigma=9,scale=1920:1080:flags=bilinear[g];[a][g]blend=all_mode=screen:all_opacity=0.11,vignette=PI/6.5[v0]"
    logo=[] if o<P["body"][0] else [dict(id="logo",o=P["body"][0],n=P["body"][1]-P["body"][0])]
    k=1; last="v0"
    for v in ovs+logo:
        if v["id"]=="logo": inp+=["-i","ov/logo.png"]; g+=f";[{last}][{k}:v]overlay=format=rgb[v{k}]"
        else:
            off=o-v["o"]
            inp+=(["-ss",f"{off/25:.3f}"] if off>0 else [])+["-i",f"ov/{v['id']}.mov"]
            g+=f";[{k}:v]setpts=PTS-STARTPTS+{max(-off,0)/25:.3f}/TB[o{k}];[{last}][o{k}]overlay=format=rgb:eof_action=pass[v{k}]"
        last=f"v{k}"; k+=1
    g+=f";[{last}]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[out]"
    return subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r","25","-i","-",*inp,"-filter_complex",g,"-map","[out]","-frames:v",str(n),
        "-c:v","libx264",*X264,"-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",part],stdin=subprocess.PIPE)
def full(v,a,n,part):                                                                 # banner and outro are complete pictures
    subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{a/25:.3f}","-i",f"ov/{v['id']}.mov","-frames:v",str(n),"-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","libx264",*X264,"-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-r","25",part],check=True)
items=[("shot",s,s["o"],s["n"]) for s in P["shots"]]+[("full",v,v["o"],v["n"]) for v in P["ov"] if v["comp"] in("Banner","Outro")]
items=sorted([(k,x,max(o,A),min(o+n,B)) for k,x,o,n in items if o<B and o+n>A],key=lambda i:i[2]); assert items[0][2]==A and items[-1][3]==B
parts=[]; t0=time.time(); done=0; nof=0; pool=ThreadPoolExecutor(3); os.makedirs("p",exist_ok=True)
for i,(k,x,a,b) in enumerate(items):
    n=b-a; part=f"p/{a:06d}.mp4"; parts.append(part)
    if k=="full": full(x,a-x["o"],n,part); done+=n; continue
    det=FR.tracker(); enc=encoder(x["cam"],n,part,a); last=None; miss=0; Q=[]; d=a-x["o"]
    for j,img in enumerate(frames(x,d,n)):
        fx,fy=HEAD[x["cam"]]; X0,Y0=max(fx-420,0),0; c=img[Y0:Y0+760,X0:X0+840]
        p=FR.landmarks(det,c,j*40)
        if p is None: nof+=1; miss+=1; p=last if miss<=8 else None
        else: p=p+np.float32([X0,Y0]); miss=0; last=p
        z=x["z0"]+(x["z1"]-x["z0"])*((j+d)/max(x["n"]-1,1)); Q.append(pool.submit(finish,img,p,matrix(x["cam"],z,x["lay"])))
        while len(Q)>6 or (Q and Q[0].done()): enc.stdin.write(Q.pop(0).result())
    for q in Q: enc.stdin.write(q.result())
    enc.stdin.close(); assert enc.wait()==0,part; done+=n; det.close()
    print(f"{done}/{B-A} frames, {done/(time.time()-t0):.1f} fps, no face {nof}",flush=True)
open("l.txt","w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i","l.txt","-c","copy",OUT],check=True)
c=int(subprocess.run(["ffprobe","-v","error","-count_packets","-show_entries","stream=nb_read_packets","-of","csv=p=0",OUT],capture_output=True,text=True).stdout.strip().strip(",")); print("FRAMES",c,"expected",B-A,"no face",nof); assert c==B-A
