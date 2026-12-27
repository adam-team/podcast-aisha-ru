"""verify.py <reel> <file.mp4>: words, lips against the camera's own sound, loudness, black and frozen frames, contact sheet"""
import sys,json,re,subprocess,difflib,os,numpy as np
sys.path[:0]=[os.getcwd()]
from lib import href,NET,CAM1,CAM2
rid,F=sys.argv[1:3]; P=json.load(open(f"reels/plans/{rid}.json")); SR=16000; n=lambda s:re.sub(r"[^а-яёa-z0-9]","",s.lower()).replace("ё","е"); TK=P["talk"]/25
def pcm(a): return np.frombuffer(subprocess.run(["ffmpeg","-v","error",*a,"-vn","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32)
def err(a): return subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",F,*a,"-f","null","-"],capture_output=True,text=True).stderr
R=dict(id=rid); t=err(["-map","0:a","-af","ebur128=peak=true"]); R["lufs"]=float(re.findall(r"I:\s+(-?[\d.]+) LUFS",t)[-1]); R["peak"]=float(re.findall(r"Peak:\s+(-?[\d.]+)",t)[-1])
i=json.loads(subprocess.run(["ffprobe","-v","error","-count_packets","-show_entries","stream=codec_type,width,height,nb_read_packets,duration","-of","json",F],capture_output=True,text=True).stdout)["streams"]; R["video"]=[(s.get("width"),s.get("height"),s["nb_read_packets"],s["duration"]) for s in i]
t=err(["-map","0:v","-vf","blackdetect=d=0.12:pic_th=0.98:pix_th=0.06,scale=270:-2,freezedetect=n=0.0005:d=0.6"]); R["black"]=re.findall(r"black_start:([\d.]+)",t); R["freeze"]=[x for x in re.findall(r"freeze_start: ([\d.]+)",t) if float(x)<TK-.6]
x=pcm(["-i",F]); from faster_whisper import WhisperModel
H=[(n(w.word),w.start) for s in WhisperModel("small",device="cpu",compute_type="int8").transcribe(x[:int((TK+.1)*SR)],language="ru",word_timestamps=True,condition_on_previous_text=False)[0] for w in s.words if n(w.word)]; X=[(n(w["w"]),w["t0"]) for w in P["words"] if n(w["w"])]
m=difflib.SequenceMatcher(None,[a[0] for a in X],[h[0] for h in H],autojunk=False); dt=[];diff=[]
for o,a,b,k,l in m.get_opcodes():
    if o=="equal": dt+=[H[k+z][1]-X[a+z][1] for z in range(b-a)]
    else: diff.append(" ".join(q[0] for q in X[a:b])+">"+" ".join(h[0] for h in H[k:l]))
R["words"]=round(m.ratio(),2); R["dt"]=[round(float(np.median(dt)),2),round(float(np.percentile(np.abs(dt),90)),2)]; R["diff"]=diff
lag=[]
for s in sorted(P["shots"],key=lambda s:-s["n"])[:5]:
    c=pcm([*NET,"-ss",f"{s['f']/25:.3f}","-t",f"{s['n']/25:.3f}","-i",href(CAM1 if s["cam"]==1 else CAM2)]); a=x[int(s["o"]/25*SR):][:len(c)]; c=c[:len(a)]; L=2*len(c)
    C=np.fft.rfft(a,L)*np.conj(np.fft.rfft(c,L)); q=np.fft.rfftfreq(L,1/SR); C=C/(np.abs(C)+1e-9)*((q>150)&(q<3500)); g=np.fft.irfft(C,L); g=np.concatenate([g[-SR//2:],g[:SR//2]]); lag.append((s["cam"],round((int(np.abs(g).argmax())-SR//2)/SR*1000),round(float(np.abs(g).max()/np.median(np.abs(g))))))
R["lag_ms"]=lag; print("CHECK",json.dumps(R,ensure_ascii=False)); json.dump(R,open(f"{rid}.json","w"),ensure_ascii=False)
