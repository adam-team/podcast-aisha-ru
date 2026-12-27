"""Sync both cameras to the microphone at several points; still frames for every minute."""
import json, os, subprocess, sys, concurrent.futures as cf, numpy as np
from lib import href, NET
CAMS={"cam1":("/1/C0001.MP4",3908),"cam2":("/2/C0019.MP4",4026)}; SR=8000
def pcm(args): return np.frombuffer(subprocess.run(["ffmpeg","-v","error",*args,"-vn","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32)
mic=pcm(["-i","mic.wav"]); n=1<<int(np.ceil(np.log2(len(mic)+SR*60))); MF=np.fft.rfft(mic,n); f=np.fft.rfftfreq(n,1/SR); band=(f>150)&(f<3500)
def one(a):
    name,t=a; ref=pcm([*NET,"-ss",str(t),"-t","30","-i",href(CAMS[name][0])])
    c=MF*np.conj(np.fft.rfft(ref,n)); c=c/(np.abs(c)+1e-9)*band; cc=np.abs(np.fft.irfft(c,n)[:len(mic)]); k=int(cc.argmax()); p=cc[k]; cc[max(0,k-SR//5):k+SR//5]=0
    print(f"SYNC {name} cam {t} mic-cam {k/SR-t:+.4f} conf {p/cc.max():.1f}",flush=True)
jobs=[(c,t) for c,(p,d) in CAMS.items() for t in np.linspace(90,d-120,8).astype(int).tolist()]
with cf.ThreadPoolExecutor(3) as ex: list(ex.map(one,jobs))
os.makedirs("st",exist_ok=True)
def still(a):
    name,t=a; subprocess.run(["ffmpeg","-v","error","-y",*NET,"-ss",str(t),"-i",href(CAMS[name][0]),"-frames:v","1","-vf","scale=480:-1",f"st/{name}_{t:04d}.jpg"])
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(still,[(c,t) for c,(p,d) in CAMS.items() for t in range(5,d,130)]))
for c in CAMS: subprocess.run(f"ffmpeg -v error -y -pattern_type glob -i 'st/{c}_*.jpg' -vf tile=6x6 -frames:v 1 {c}.jpg",shell=True)
