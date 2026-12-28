"""Podcast look for the white jacket: fabric keeps its folds, warm rosy skin, soft blacks, plum-teal background."""
import numpy as np, colorsys
def hsv(r):
    mx=r.max(-1); mn=r.min(-1); d=mx-mn+1e-9; R,G,B=r[...,0],r[...,1],r[...,2]
    h=np.where(mx==R,((G-B)/d)%6,np.where(mx==G,(B-R)/d+2,(R-G)/d+4))*60; return h,d/(mx+1e-9),mx
def bump(h,c,w): x=np.abs((h-c+180)%360-180)/w; return np.clip(1-x,0,1)**2*(3-2*np.clip(1-x,0,1))
def grade(r,cam=2):
    r=np.clip(r,0,1).astype(np.float64)
    if cam==1: r=r**.95*np.array([1.03,.995,.985])                     # the side camera is a touch darker
    h,s,v=hsv(r); Y=(r*[.2126,.7152,.0722]).sum(-1,keepdims=True); c=r-Y
    sat=1+.0*s; sat=sat-.30*bump(h,255,55)-.10*bump(h,357,22)*s-.18*bump(h,120,60)+.10*bump(h,42,20)*(s>.4)+.05*bump(h,22,20)*np.clip((.75-s)/.15,0,1)+.30*bump(h,356,20)*np.clip((s-.28)/.1,0,1)*np.clip((.66-s)/.12,0,1)
    c=c*sat[...,None]
    t=Y[...,0]; t=np.clip(t,0,1)**.92                                    # open the mid-tones
    t=t+.22*(t-.42)*4*t*(1-t)                                            # soft S curve
    t=t-.15*np.clip(t-.70,0,1)                                      # roll off highlights
    t=.014+t*.972
    out=t[...,None]+c*(.55+.45*np.clip(t/(Y[...,0]+.02),0,1.6))[...,None]
    sh=np.clip(1-t/.45,0,1)[...,None]**1.3; hi=np.clip((t-.45)/.5,0,1)[...,None]
    out=out+sh*np.array([.006,.004,.012])+hi*np.array([.004,.001,-.003])
    skin=(bump(h,18,22)*np.clip((s-.12)/.1,0,1)*np.clip((.72-s)/.15,0,1)*np.clip((v-.2)/.2,0,1))[...,None]
    out=out+skin*(np.array([.034,.006,.012]) if cam==1 else np.array([.012,.003,.002]))                              # rosy, slightly brighter skin
    wall=(bump(h,250,40)*np.clip(1-v/.6,0,1))[...,None]; out=out+wall*np.array([.030,.006,.004])
    return np.clip(out,0,1)
if __name__=="__main__":
    n=33; g=np.linspace(0,1,n); b,gg,r=np.meshgrid(g,g,g,indexing="ij"); x=np.stack([r,gg,b],-1)
    for cam in (1,2):
        y=grade(x,cam).reshape(-1,3)
        open(f"look{cam}.cube","w").write(f"LUT_3D_SIZE {n}\n"+"\n".join("%.5f %.5f %.5f"%tuple(p) for p in y)+"\n")
