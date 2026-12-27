"""Mastered voice on the microphone's own clock + a loudness curve (10 ms steps) used to place cuts in silence."""
import sys, numpy as np, wave
sys.path.insert(0,"."); import voice as V
x=V.master(); x=x*min(1,.95/np.abs(x).max()); w=wave.open("voice.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(V.SR); w.writeframes((x*32767).astype("<i2").tobytes()); w.close()
d=V.rd(f"{V.D}/dn.flac"); h=480; n=len(d)//h; e=20*np.log10(np.sqrt((d[:n*h].reshape(n,h)**2).mean(1))+1e-6); np.save("env.npy",np.clip(e+100,0,100).astype(np.uint8)); print(len(x)/V.SR,np.percentile(e,[5,20,50,80,95]))
